// supabaseClient.js
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://setddysjxyxtymcjcnhp.supabase.co'; // Replace with your Supabase URL
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNldGRkeXNqeHl4dHltY2pjbmhwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDEyNTEwNywiZXhwIjoyMDc5NzAxMTA3fQ.edVkQNnF3GMK4UWLo8WBXDal18v2e33RQ1un4RVwmFU'; // Replace with your anon key

export const supabase = createClient(supabaseUrl, supabaseAnonKey);