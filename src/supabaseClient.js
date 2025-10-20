import { createClient } from '@supabase/supabase-js';

// Check for required environment variables
const SUPABASE_URL = process.env.REACT_APP_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.REACT_APP_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error(
        'Missing required Supabase environment variables. Please check your .env file and ensure both ' +
        'REACT_APP_SUPABASE_URL and REACT_APP_SUPABASE_ANON_KEY are set. ' +
        'You can find these values in your Supabase project settings under Project Settings > API.'
    );
}

// Create Supabase client
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true
    }
});

// Log successful initialization
console.log('✅ Supabase client initialized for web app');