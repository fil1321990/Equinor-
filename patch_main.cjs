const fs = require('fs');
let code = fs.readFileSync('src/main.tsx', 'utf8');

const replacement = `
  ALTER TABLE investments ADD COLUMN IF NOT EXISTS quantity integer DEFAULT 1;
  ALTER TABLE investments ADD COLUMN IF NOT EXISTS "tPlusDays" integer DEFAULT 1;
  ALTER TABLE chat_messages DISABLE ROW LEVEL SECURITY;
`;

code = code.replace('ALTER TABLE chat_messages DISABLE ROW LEVEL SECURITY;', replacement);
fs.writeFileSync('src/main.tsx', code);
