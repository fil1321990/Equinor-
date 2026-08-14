const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const search = `const [depositAmount, setDepositAmount] = useState<string>("");`;
const replacement = `const [depositAmountState, setDepositAmountState] = useState<string>(() => {
    try { return sessionStorage.getItem('depositAmount') || ""; } catch(e) { return ""; }
  });
  const depositAmount = depositAmountState;
  const setDepositAmount = (v: string) => {
    setDepositAmountState(v);
    try {
      if (v) sessionStorage.setItem('depositAmount', v);
      else sessionStorage.removeItem('depositAmount');
    } catch(e) {}
  };`;

if (code.includes(search)) {
  code = code.replace(search, replacement);
  fs.writeFileSync('src/App.tsx', code);
  console.log('Replaced depositAmount state hook');
} else {
  console.log('Search string not found');
}
