// DEPRECATED: This file is no longer used.
// The application now uses a custom Node.js backend instead of Supabase.
// This stub is kept to prevent import errors during migration.
// TODO: Remove all imports of this file and delete it.

const supabaseStub = {
  auth: {
    signIn: () => { throw new Error('Supabase is deprecated. Use AuthContext instead.'); },
    signUp: () => { throw new Error('Supabase is deprecated. Use AuthContext instead.'); },
    signOut: () => { throw new Error('Supabase is deprecated. Use AuthContext instead.'); },
    getSession: () => Promise.resolve({ data: { session: null }, error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
  },
  from: () => ({
    select: () => { throw new Error('Supabase is deprecated. Use API services instead.'); },
    insert: () => { throw new Error('Supabase is deprecated. Use API services instead.'); },
    update: () => { throw new Error('Supabase is deprecated. Use API services instead.'); },
    delete: () => { throw new Error('Supabase is deprecated. Use API services instead.'); },
  }),
};

export const supabase = supabaseStub as any;
export type { Database } from './types';