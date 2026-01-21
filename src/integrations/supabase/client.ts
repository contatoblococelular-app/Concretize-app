import { createClient } from '@supabase/supabase-js';

    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://awxybawvldkepdkoelgm.supabase.co';
    const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_ZRnZN8MIZWAuxo6qZHyk7g_Z5c7MiI1';

    export const supabase = createClient(supabaseUrl, supabaseAnonKey);