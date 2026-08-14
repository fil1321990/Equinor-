const fs = require('fs');
const content = `import { createClient } from '@supabase/supabase-js';

const rawSupabaseUrl = 'https://vacpndyyddotnkcjegci.supabase.co';
const supabaseUrl = rawSupabaseUrl.replace(/\\/rest\\/v1\\/?$/, '').replace(/\\/$/, '');
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase credentials are not set. The Supabase client will not work.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  global: {
    fetch: (...args) => {
      const [url, options] = args;
      return fetch(url, { ...options, cache: 'no-store' });
    },
  },
});
`;
fs.writeFileSync('src/supabase.ts', content);
