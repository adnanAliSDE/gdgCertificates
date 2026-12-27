export const config = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL as string | undefined,
  supabasePublishableKey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined,
  appBaseUrl: (import.meta.env.VITE_APP_BASE_URL as string | undefined) || window.location.origin,
};

export const isSupabaseConfigured = Boolean(config.supabaseUrl && config.supabasePublishableKey);
