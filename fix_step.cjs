const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const search = `const [depositCheckoutStep, setDepositCheckoutStep] = useState<1|2|3>(1);`;
const replacement = `const [depositCheckoutStepState, setDepositCheckoutStepState] = useState<1|2|3>(() => {
    try { 
      const saved = sessionStorage.getItem('depositCheckoutStep');
      return saved ? parseInt(saved) as 1|2|3 : 1;
    } catch(e) { return 1; }
  });
  const depositCheckoutStep = depositCheckoutStepState;
  const setDepositCheckoutStep = (v: any) => {
    setDepositCheckoutStepState(prev => {
      const newVal = typeof v === 'function' ? v(prev) : v;
      try { sessionStorage.setItem('depositCheckoutStep', newVal.toString()); } catch(e) {}
      return newVal;
    });
  };`;

if (code.includes(search)) {
  code = code.replace(search, replacement);
  fs.writeFileSync('src/App.tsx', code);
  console.log('Replaced depositCheckoutStep state hook');
} else {
  console.log('Search string not found');
}
