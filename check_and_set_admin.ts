import { supabase } from './src/supabase.js';

async function verifyAdmin() {
  const { data: users, error } = await supabase.from('users').select('*').or('email.eq.doriangray@gmail.com,role.eq.admin');
  
  console.log("=== CHECKING ADMIN USERS ===");
  if (error) {
    console.error("Supabase query error:", error);
    return;
  }
  
  console.log("Found users matching email or admin role:", users);

  const adminEmail = "doriangray@gmail.com";
  const adminPass = "882036";

  const existing = users?.find(u => u.email?.toLowerCase() === adminEmail.toLowerCase());

  if (existing) {
    console.log(`User ${adminEmail} found. Updating password to ${adminPass} and ensuring role is admin...`);
    const { data: updated, error: updateErr } = await supabase.from('users').update({
      password: adminPass,
      role: 'admin',
      disabled: false
    }).eq('id', existing.id).select().single();

    if (updateErr) {
      console.error("Failed to update admin user:", updateErr);
    } else {
      console.log("SUCCESS: Admin user updated successfully:", updated);
    }
  } else {
    console.log(`User ${adminEmail} not found. Creating new admin user account...`);
    const { data: created, error: createErr } = await supabase.from('users').insert({
      email: adminEmail,
      phone: "08000000000",
      password: adminPass,
      role: 'admin',
      name: 'Dorian Gray Admin',
      balance: 5000000,
      referralCode: 'DORIAN_ADMIN',
      disabled: false
    }).select().single();

    if (createErr) {
      console.error("Failed to create admin user:", createErr);
    } else {
      console.log("SUCCESS: Admin user created successfully:", created);
    }
  }
}

verifyAdmin();
