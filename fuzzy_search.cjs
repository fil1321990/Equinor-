const { createClient } = require('@supabase/supabase-js');
const s = createClient('https://vacpndyyddotnkcjegci.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg');

async function run() {
  const { data: users } = await s.from('users').select('*');
  const term = "348909";
  
  // Find any user where ref or phone has edit distance <= 2 from term
  function levenshtein(a, b) {
    if(a.length === 0) return b.length;
    if(b.length === 0) return a.length;
    var matrix = [];
    for(var i = 0; i <= b.length; i++){ matrix[i] = [i]; }
    for(var j = 0; j <= a.length; j++){ matrix[0][j] = j; }
    for(var i = 1; i <= b.length; i++){
      for(var j = 1; j <= a.length; j++){
        if(b.charAt(i-1) == a.charAt(j-1)){
          matrix[i][j] = matrix[i-1][j-1];
        } else {
          matrix[i][j] = Math.min(matrix[i-1][j-1] + 1, Math.min(matrix[i][j-1] + 1, matrix[i-1][j] + 1));
        }
      }
    }
    return matrix[b.length][a.length];
  }
  
  for(let u of users) {
    if (u.referralCode && levenshtein(u.referralCode, term) <= 2) {
      console.log(`Ref Match: ${u.referralCode} for phone ${u.phone} (dist: ${levenshtein(u.referralCode, term)})`);
    }
  }
}
run();
