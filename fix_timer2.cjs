const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const search = `const [depositCheckoutTimer, setDepositCheckoutTimer] = useState(1800);`;
const replacement = `const [depositCheckoutTimerState, setDepositCheckoutTimerState] = useState<number>(() => {
    try { 
      const saved = sessionStorage.getItem('depositCheckoutTimer');
      return saved ? parseInt(saved) : 1800;
    } catch(e) { return 1800; }
  });
  const depositCheckoutTimer = depositCheckoutTimerState;
  const setDepositCheckoutTimer = (v: any) => {
    setDepositCheckoutTimerState(prev => {
      const newVal = typeof v === 'function' ? v(prev) : v;
      try { sessionStorage.setItem('depositCheckoutTimer', newVal.toString()); } catch(e) {}
      return newVal;
    });
  };`;

if (code.includes(search)) {
  code = code.replace(search, replacement);
  fs.writeFileSync('src/App.tsx', code);
  console.log('Replaced depositCheckoutTimer state hook');
} else {
  console.log('Search string not found');
}
