import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://vacpndyyddotnkcjegci.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg'
const supabase = createClient(supabaseUrl, supabaseKey)

async function run() {
  const { data: users, error } = await supabase.from('users').select('*').eq('referralCode', '344651')
  if (error || !users || users.length === 0) {
    console.log(`User 344651 not found!`)
    return
  }
  const user = users[0];
  console.log(`Found user: ${user.name} (${user.id})`);
  
  const { error: updateError } = await supabase.from('users').update({ disabled: true }).eq('id', user.id);
  if (updateError) {
    console.error('Failed to disable user:', updateError);
  } else {
    console.log('User successfully disabled.');
  }
}
run()
