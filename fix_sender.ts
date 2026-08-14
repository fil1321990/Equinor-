import { readFileSync, writeFileSync } from 'fs';

let content = readFileSync('src/store.tsx', 'utf8');

content = content.replace(
  /const sendChatMessage = async \(text: string, toUserId\?: string\) => \{[\s\S]*?\/\/ Fallback if crypto\.randomUUID/,
  `const sendChatMessage = async (text: string, toUserId?: string) => {
    if (!currentUser) return;
    
    // Ensure currentUser is saved to users table if not already present
    try {
      await supabase.from("users").upsert({
        id: currentUser.id,
        name: currentUser.name || "User",
        email: currentUser.email || null,
        phone: currentUser.phone || null,
        role: currentUser.role || "user"
      }, { onConflict: 'id' });
    } catch (e) {
      console.error("user sync error", e);
    }

    if (toUserId) {
      try {
        await supabase.from("users").upsert({
          id: toUserId,
          name: "Unknown User",
          role: "user"
        }, { onConflict: 'id' });
      } catch (e) {}
    }

    // Fallback if crypto.randomUUID`
);

writeFileSync('src/store.tsx', content, 'utf8');
