import { Injectable, inject } from '@angular/core';
import { Auth } from '../auth/auth';
import type { Target } from './program';

export interface ShareLink {
  token: string;
  revision: number;
  with_week: boolean;
  created_at: string;
  revoked_at: string | null;
}
type Entry = Pick<Target, 'min_sets'|'max_sets'|'min_rest'|'max_rest'|'min_seconds'|'max_seconds'|
  'min_reps'|'max_reps'|'per_side'|'rir_min'|'rir_max'|'dropCount'> & { label: string; personal?: number };
export interface Preview {
  own: boolean;
  existing: string | null;
  snapshot: {
    name: string;
    description: string;
    days: {name: string; description: string; entries: Entry[]}[];
    week: {weekday: number; activity: string; day: number | null}[];
    custom: {name:string; technique:string; equipment:string; group:string; secondary:string[]; weight_convention:string}[];
  };
}

@Injectable({providedIn:'root'})
export class RoutineSharing {
  private readonly auth = inject(Auth);
  async list(id: string) {
    const client = await this.auth.client();
    const {data} = await client.rpc('list_routine_shares',{routine_id:id}).throwOnError();
    return data;
  }
  async create(id: string, version: number, week: boolean) {
    const client = await this.auth.client();
    const {data} = await client.rpc('create_routine_share',{routine_id:id,expected:version,include_week:week}).throwOnError();
    return data;
  }
  async revoke(token: string) {
    const client = await this.auth.client();
    await client.rpc('revoke_routine_share',{link:token}).throwOnError();
  }
  async preview(token: string) {
    const client = await this.auth.client();
    const {data} = await client.rpc('preview_routine_share',{link:token}).throwOnError();
    return data as unknown as Preview | null;
  }
  async import(token: string, request: string, week: boolean, another: boolean) {
    const client = await this.auth.client();
    const {data} = await client.rpc('import_routine_share',{link:token,request_id:request,include_week:week,another}).throwOnError();
    return data;
  }
  async send(token: string, native: boolean) {
    const url = new URL('/r#' + token, location.origin).href;
    if (native && navigator.share) {
      await navigator.share({title:'Rutina de GymRoutine',url});
      return 'Enlace compartido.';
    }
    await navigator.clipboard.writeText(url);
    return 'Enlace copiado.';
  }
}
