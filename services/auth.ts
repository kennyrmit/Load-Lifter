import { SupabaseClient } from "@supabase/supabase-js";

export async function getOrCreateSession(supabase: SupabaseClient) {
  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError) throw sessionError;

  if (session) return session;

  const { data, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;

  if (!data.session) {
    throw new Error("Unable to create a test session.");
  }

  return data.session;
}
