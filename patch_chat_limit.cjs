const fs = require('fs');
let code = fs.readFileSync('src/store.tsx', 'utf8');

const target = 'supabase.from("chat_messages").select("*").order("timestamp", { ascending: true })';
const replacement = 'supabase.from("chat_messages").select("*").order("timestamp", { ascending: false }).limit(1000).then(res => ({ ...res, data: res.data ? res.data.reverse() : [] }))';

code = code.replace(target, replacement);
fs.writeFileSync('src/store.tsx', code);
