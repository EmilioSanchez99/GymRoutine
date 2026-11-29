import { Injectable, inject, signal } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import type { Database } from './database.types';

const sessionKey = 'gymroutine-auth';
@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly router = inject(Router);
  private readonly identity = signal<User | null>(null);
  readonly user = this.identity.asReadonly();
  private connection?: Promise<SupabaseClient<Database>>;
  private config?: { url: string; key: string };

  constructor() {
    window.addEventListener('storage', event => {
      if (event.key === sessionKey && !event.newValue && this.user()) {
        this.identity.set(null);
        void this.router.navigateByUrl('/acceso', { replaceUrl: true });
      }
    });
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
    await this.client();
    const config = this.config!;
    const recovery = createClient(config.url, config.key, {
      auth: { storageKey: 'gymroutine-recovery', persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const verified = await recovery.auth.verifyOtp({ email, token, type: 'recovery' });
    if (verified.error) throw verified.error;
    try {
      const updated = await recovery.auth.updateUser({ password });
      if (updated.error) throw updated.error;
    } finally {
      await recovery.auth.signOut({ scope: 'local' });
    }
  }
}

export const requireAccount: CanActivateFn = async () => {
  const auth = inject(Auth);
  const router = inject(Router);
  try {
    await auth.client();
    if (auth.user()) return true;
  } catch { /* La pantalla de acceso permite reintentar la conexión. */ }
  return router.parseUrl('/acceso');
};
