import { createBrowserClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Using @supabase/ssr for better session persistence on mobile
// Cookies are more reliable than localStorage on iOS Safari
export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey);
