import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://vacpndyyddotnkcjegci.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZhY3BuZHl5ZGRvdG5rY2plZ2NpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxNTYzOTgsImV4cCI6MjA5NTczMjM5OH0.fkj0PaNMehLauvACWjlP3y_vm4bGg2Z4_DDKvrY4Kyg';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function updateMissingProductOrder() {
  const userId = 'd3e436b3-3d78-40d4-8ba5-c5282b8f7358'; // User 08023653867

  const { data: user, error: uErr } = await supabase.from('users').select('*').eq('id', userId).single();
  if (uErr || !user) {
    console.error('User not found:', uErr);
    return;
  }

  console.log('User before update:', {
    id: user.id,
    phone: user.phone,
    referralCode: user.referralCode,
    referredBy: user.referredBy,
    balance: user.balance
  });

  const now = new Date();
  const endDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days later

  // 1. Create Approved Deposit Transaction
  console.log('1. Creating approved 16k deposit transaction...');
  const depositTx = {
    userId: user.id,
    type: 'deposit',
    amount: 16000,
    status: 'approved',
    date: now.toISOString(),
    bankDetails: { reference: 'User 637071 16k Deposit & Product Order' }
  };
  const { data: createdTx, error: txErr } = await supabase.from('transactions').insert(depositTx).select().single();
  if (txErr) console.error('Deposit tx creation error:', txErr);
  else console.log('Created deposit tx:', createdTx.id);

  // 2. Create Active 16k Product Order Investment (Dogger bank)
  console.log('2. Creating active 16k investment (Dogger bank)...');
  const newInvestment = {
    userId: user.id,
    planName: 'Dogger bank',
    amount: 16000,
    expectedRoi: 12.5,
    fixedDailyReturn: 600,
    startDate: now.toISOString(),
    endDate: endDate.toISOString(),
    lastCollectedDate: null,
    status: 'active',
    expiryNotified: false,
    tPlusDays: 1,
    quantity: 1
  };
  const { data: createdInv, error: invErr } = await supabase.from('investments').insert(newInvestment).select().single();
  if (invErr) console.error('Investment creation error:', invErr);
  else console.log('Created investment:', createdInv.id);

  // 3. Insert Income Record
  console.log('3. Inserting income record...');
  await supabase.from('incomeRecords').insert({
    userId: user.id,
    amount: 16000,
    planName: 'Deposit Approved',
    date: now.toISOString()
  });

  // 4. Process Referral Commissions if applicable
  if (user.referredBy) {
    console.log('4. Processing referral commissions for upliner:', user.referredBy);
    const rates = [0.10, 0.01, 0.01];
    let currentBuyer = user;

    for (let level = 0; level < 3; level++) {
      if (!currentBuyer.referredBy) break;
      const { data: refUsers } = await supabase.from('users').select('*').eq('referralCode', currentBuyer.referredBy);
      const referrerLoc = refUsers?.[0];
      if (!referrerLoc) break;

      const commissionAmount = 16000 * rates[level];
      const newRefBalance = Number(referrerLoc.balance || 0) + commissionAmount;
      const newRefEarnings = Number(referrerLoc.referralEarnings || 0) + commissionAmount;

      console.log('Level ' + (level + 1) + ' Referrer ' + referrerLoc.referralCode + ' gets commission ' + commissionAmount + ', new balance: ' + newRefBalance);

      await supabase.from('users').update({
        balance: newRefBalance,
        referralEarnings: newRefEarnings
      }).eq('id', referrerLoc.id);

      const comm = {
        userId: referrerLoc.id,
        fromUserId: user.id,
        amount: commissionAmount,
        date: now.toISOString(),
        level: level + 1,
        type: 'deposit'
      };
      await supabase.from('commissions').insert(comm);
      currentBuyer = referrerLoc;
    }
  }

  // 5. Verify final status for user 08023653867
  const { data: finalUser } = await supabase.from('users').select('*').eq('id', user.id).single();
  const { data: finalInvs } = await supabase.from('investments').select('*').eq('userId', user.id);
  const { data: finalTxs } = await supabase.from('transactions').select('*').eq('userId', user.id);

  console.log('================ FINAL SUMMARY ================');
  console.log('User Phone:', finalUser.phone);
  console.log('User Referral Code:', finalUser.referralCode);
  console.log('User Balance:', finalUser.balance);
  console.log('Active Investments:', finalInvs);
  console.log('Transactions:', finalTxs);
  console.log('================================================');
}

updateMissingProductOrder().catch(err => console.error(err));
