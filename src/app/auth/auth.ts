import { rememberShare, validLink } from '../programs/share-destination';
import { pushOwnerKey, revokeRestPush } from '../workouts/rest-push-client';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import type { Database } from './database.types';

const sessionKey = 'gymroutine-auth';
const ownerKey = 'gymroutine-last-account';
@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly router = inject(Router);
  private readonly identity = signal<User | null>(null);
  readonly user = this.identity.asReadonly();
  private readonly offlineOwner = signal<string | null>(null);
  readonly ownerId = computed(() => this.user()?.id ?? this.offlineOwner());
  private connection?: Promise<SupabaseClient<Database>>;
  private config?: { url: string; key: string };

  constructor() {
    window.addEventListener('storage', event => {
      const owner = this.ownerId();
      const closed = event.key === sessionKey && !event.newValue;
      const changedOwner = event.key === ownerKey && event.newValue !== owner;
      if (owner && (closed || changedOwner)) {
        this.identity.set(null);
        this.offlineOwner.set(null);
        void this.router.navigateByUrl('/acceso', { replaceUrl: true });
      }
    });
    window.addEventListener('online', () => {
      if (this.offlineOwner()) void this.client().then(async client => {
        const { data, error } = await client.auth.getSession();
        if (!error && !data.session && navigator.onLine) {
          this.offlineOwner.set(null);
          await this.router.navigateByUrl('/acceso', { replaceUrl: true });
        }
      }).catch(() => { /* Se mantiene el trabajo local mientras falla el transporte. */ });
    });
  }

  async restorePreparedAccount(): Promise<boolean> {
    if (navigator.onLine) return false;
    const owner = localStorage.getItem(ownerKey);
    if (!owner || !localStorage.getItem(sessionKey)) return false;
    const { AccountDatabase } = await import('../workouts/account-database');
    const db = new AccountDatabase(owner);
    try {
      await db.open();
      if (!await db.meta.get('ready-v1') || localStorage.getItem(ownerKey) !== owner) return false;
      this.offlineOwner.set(owner);
      return true;
    } finally { db.close(); }
  }

  client(): Promise<SupabaseClient<Database>> {
    return this.connection ??= this.connect().catch(error => {
      this.connection = undefined;
      throw error;
    });
  }

  private async connect() {
    const response = await fetch('/local-config.json');
    if (!response.ok) throw new Error('Configuración de acceso pendiente.');
    const config: { url: string; key: string } = await response.json();
    const client = createClient<Database>(config.url, config.key, {
      auth: { storageKey: sessionKey, detectSessionInUrl: false },
    });
    this.config = config;
    client.auth.onAuthStateChange((_event, session) => {
      const previous = this.identity();
      if (session) {
        localStorage.setItem(ownerKey, session.user.id);
        this.offlineOwner.set(null);
      } else if (_event === 'SIGNED_OUT') {
        localStorage.removeItem(ownerKey);
        this.offlineOwner.set(null);
      }
      this.identity.set(session?.user ?? null);
      if (previous && previous.id !== session?.user.id) {
        queueMicrotask(() => void this.router.navigateByUrl(session ? '/inicio' : '/acceso', { replaceUrl: true }));
      }
    });
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    this.identity.set(data.session?.user ?? null);
    return client;
  }

  async signIn(email: string, password: string) {
    const client = await this.client();
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }

  async signOut() {
    if(localStorage.getItem(pushOwnerKey)) {
      const client = navigator.onLine ? await this.client().catch(() => undefined) : undefined;
      await revokeRestPush(client);
    }
    localStorage.removeItem(ownerKey);
    this.offlineOwner.set(null);
    if (!navigator.onLine) {
      localStorage.removeItem(sessionKey);
      this.identity.set(null);
      location.replace('/acceso');
      return;
    }
    const client = await this.client();
    const { error } = await client.auth.signOut({ scope: 'local' });
    if (error) {
      // El servidor puede estar inaccesible. Eliminar la credencial local y
      // reiniciar el SDK impide recuperar la vista anterior al pulsar Atrás.
      localStorage.removeItem(sessionKey);
      this.identity.set(null);
      location.replace('/acceso');
    }
  }

  async requestCode(email: string) {
    const client = await this.client();
    const { error } = await client.auth.resetPasswordForEmail(email);
    if (error) throw error;
  }

  async resetPassword(email: string, token: string, password: string) {
    await this.setVerifiedPassword({ email, token, type: 'recovery' }, password);
  }

  async acceptInvitation(tokenHash: string, password: string) {
    await this.setVerifiedPassword({ token_hash: tokenHash, type: 'invite' }, password);
  }

  private async setVerifiedPassword(
    verification: { email: string; token: string; type: 'recovery' } | { token_hash: string; type: 'invite' },
    password: string,
  ) {
    await this.client();
    const config = this.config!;
    const recovery = createClient(config.url, config.key, {
      auth: { storageKey: 'gymroutine-recovery', persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const verified = await recovery.auth.verifyOtp(verification);
    if (verified.error) throw verified.error;
    try {
      const updated = await recovery.auth.updateUser({ password });
      if (updated.error) throw updated.error;
    } finally {
      await recovery.auth.signOut({ scope: 'local' });
    }
  }
}

export const requireAccount: CanActivateFn = async (route) => {
  const auth = inject(Auth);
  const router = inject(Router);
  if (route.routeConfig?.path === 'r' && !validLink(route.fragment)) return true;
  try {
    if (await auth.restorePreparedAccount()) return true;
    await auth.client();
    if (auth.user()) return true;
  } catch { /* La pantalla de acceso permite reintentar la conexión. */ }
  if (route.routeConfig?.path === 'r') rememberShare(route.fragment);
  return router.parseUrl('/acceso');
};
