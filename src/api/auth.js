import { supabase } from '../config/supabase.js';

function redirectUrl() {
  return `${window.location.origin}${window.location.pathname}`;
}

export async function signUpWithEmail(email, password) {
  return supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: redirectUrl(),
    },
  });
}

export async function signInWithEmail(email, password) {
  return supabase.auth.signInWithPassword({
    email,
    password,
  });
}

export async function signOutUser() {
  return supabase.auth.signOut();
}

export async function getCurrentSession() {
  return supabase.auth.getSession();
}

export function onAuthStateChange(callback) {
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });

  return () => {
    data.subscription.unsubscribe();
  };
}