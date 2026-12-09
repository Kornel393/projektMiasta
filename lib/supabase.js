import { createClient } from '@supabase/supabase-js';

// Używamy tego pliku tylko w app/api (serwer). Klucz nie ma przedrostka NEXT_PUBLIC_,
// więc Next.js nie wysyła go do przeglądarki.
export const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
