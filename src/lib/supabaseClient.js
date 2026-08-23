import { createClient } from "@supabase/supabase-js";

// هتحط القيم دي في ملف .env.local بعد ما تعمل حساب على Supabase
// خد الروابط من: Project Settings -> API
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
