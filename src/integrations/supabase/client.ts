import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://awiutkekubaigyatbvef.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF3aXV0a2VrdWJhaWd5YXRidmVmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg4MDg1NzUsImV4cCI6MjA3NDM4NDU3NX0.3aiJNLQ93d2Mbd4VrRDzRkqMnuBCm7GcghhjSGa94';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);