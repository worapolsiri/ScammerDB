import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { createMockClient } from './mock-db';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let _admin: any | null = null;
let _anon: SupabaseClient | null = null;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function supabaseAdmin(): any {
  if (_admin) return _admin;
  if (process.env.USE_MOCK_DB === 'true' || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    _admin = createMockClient();
    return _admin;
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  }
  _admin = createClient(url, key, { auth: { persistSession: false } });
  return _admin;
}

export function supabaseAnon(): SupabaseClient {
  if (_anon) return _anon;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY');
  }
  _anon = createClient(url, key, { auth: { persistSession: false } });
  return _anon;
}
