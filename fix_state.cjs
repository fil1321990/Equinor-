const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const search = `const [activeModal, setActiveModal] = useState<null | "deposit" | "withdraw" | "acceptJoy" | "bankDetails" | "about" | "convidar" | "levelUp" | "setup" | "setupPhone" | "setupPassword" | "setupAlertThreshold" | "addProduct" | "editProduct" | "fundingDetails" | "commissionRecord" | "incomeRecord" | "redemptionCode" | "redemptionReward" | "purchaseSuccess" | "contact" | "equinorConfirm" | "buyProduct" | "sysAnnouncement" | "download" | "addDepositAccount" | "depositCheckout" | "successAnimated" | "visualNotification" | "privacy" | "prizeDraw" | "setupLanguage" | "withdrawRules">(
    null,
  );`;

const replacement = `const [activeModalState, setActiveModalState] = useState<any>(() => {
    try {
      const saved = sessionStorage.getItem('activeModal');
      return saved ? saved : null;
    } catch(e) { return null; }
  });
  const activeModal = activeModalState;
  const setActiveModal = (v: any) => {
    setActiveModalState(v);
    try {
      if (v) sessionStorage.setItem('activeModal', v);
      else sessionStorage.removeItem('activeModal');
    } catch(e) {}
  };`;

if (code.includes(search)) {
  code = code.replace(search, replacement);
  fs.writeFileSync('src/App.tsx', code);
  console.log('Replaced activeModal state hook');
} else {
  console.log('Search string not found');
}
