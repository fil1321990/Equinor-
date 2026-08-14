const fs = require('fs');
let code = fs.readFileSync('src/store.tsx', 'utf8');

const target = `    interval = setInterval(fetch, 30000); // reduced frequency, rely on realtime

    const channel = supabase.channel('schema-db-changes')
      .on('postgres_changes', { event: '*', schema: 'public' }, (payload) => {
        // Debounce the fetch slightly to allow batch updates
        if ((window as any).dbFetchTimeout) clearTimeout((window as any).dbFetchTimeout);
        (window as any).dbFetchTimeout = setTimeout(fetch, 100);
      })
      .subscribe();`;

const replacement = `    interval = setInterval(fetch, 60000); // reduced frequency, rely on realtime
    const channel = supabase.channel('schema-db-changes')
      .on('postgres_changes', { event: '*', schema: 'public' }, (payload) => {
         const table = payload.table;
         const event = payload.eventType;
         const newRec = payload.new;
         const oldRec = payload.old;
         
         const applyDelta = (setFn, isUser = false) => {
             setFn(prev => {
                 if (event === 'INSERT') {
                     if (prev.some(item => item.id === newRec.id)) return prev;
                     return [...prev, isUser ? { ...newRec, disabled: newRec.disabled || newRec.role === 'disabled' } : newRec];
                 } else if (event === 'UPDATE') {
                     return prev.map(item => item.id === newRec.id ? (isUser ? { ...newRec, disabled: newRec.disabled || newRec.role === 'disabled' } : newRec) : item);
                 } else if (event === 'DELETE') {
                     return prev.filter(item => item.id !== oldRec.id);
                 }
                 return prev;
             });
         };
         
         if (table === 'users') {
             applyDelta(setUsers, true);
             if (event === 'UPDATE' && newRec.id) {
                setCurrentUser(prevUser => {
                   if (!prevUser || prevUser.id !== newRec.id) return prevUser;
                   return { ...newRec, disabled: newRec.disabled || newRec.role === 'disabled' };
                });
             }
         } else if (table === 'transactions') applyDelta(setTransactions);
         else if (table === 'investments') applyDelta(setInvestments);
         else if (table === 'products') applyDelta(setProducts);
         else if (table === 'commissions') applyDelta(setCommissions);
         else if (table === 'incomeRecords') applyDelta(setIncomeRecords);
         else if (table === 'system_deposit_accounts') applyDelta(setSystemDepositAccounts);
         else if (table === 'chat_messages') {
             setChatMessages(prev => {
                let next = prev;
                if (event === 'INSERT') {
                   if (prev.some(item => item.id === newRec.id)) return prev;
                   next = [...prev, newRec];
                }
                else if (event === 'UPDATE') next = prev.map(item => item.id === newRec.id ? newRec : item);
                else if (event === 'DELETE') next = prev.filter(item => item.id !== oldRec.id);
                localStorage.setItem("chatMessages", JSON.stringify(next));
                return next;
             });
         } else if (table === 'app_settings') {
             if (event === 'UPDATE' || event === 'INSERT') {
                const settingsData = newRec;
                setGlobalWithdrawalLimit(settingsData.globalWithdrawalLimit ?? 5000000);
                setManagerLink(settingsData.managerLink || "https://t.me/manager");
                let csConfig = { whatsapp: true, inApp: true };
                if (settingsData.adminWhatsApp) {
                  try {
                    if (settingsData.adminWhatsApp === "false" || settingsData.adminWhatsApp === "true") {
                       csConfig.whatsapp = settingsData.adminWhatsApp === "true";
                    } else {
                       csConfig = JSON.parse(settingsData.adminWhatsApp);
                    }
                  } catch(e) {}
                }
                setShowCSIcon(csConfig.whatsapp);
                setShowInAppCS(csConfig.inApp);
                setGroupLink(settingsData.groupLink || "https://t.me/group");
                _setAnnouncement(settingsData.announcement || null);
                _setAdminUsdtAddress(settingsData.adminUsdtAddress || null);
                _setPromoImage(settingsData.promoImage || null);
                _setProductPromoCountdown(settingsData.productPromoCountdown || null);
                _setAboutUsImage(settingsData.aboutUsImage || "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ed/Equinor_logo.svg/1024px-Equinor_logo.svg.png");
                if (settingsData.carouselImages) _setCarouselImages(settingsData.carouselImages);
             }
         }
      })
      .subscribe();`;

if (code.includes(target)) {
    fs.writeFileSync('src/store.tsx', code.replace(target, replacement));
    console.log("Replaced successfully!");
} else {
    console.log("Target not found!");
}
