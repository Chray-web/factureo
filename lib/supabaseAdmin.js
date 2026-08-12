import { createClient } from "@supabase/supabase-js";

// ATTENTION : ce client utilise la clé "service_role" qui contourne la RLS.
// Il ne doit JAMAIS être importé dans un composant client, uniquement
// dans des fichiers pages/api/*.js (code serveur).
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});
