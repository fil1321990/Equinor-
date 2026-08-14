const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Replace the duplicate setTimeout timer
const oldCode = `  const [depositCheckoutTimer, setDepositCheckoutTimer] = useState(1800);
  useEffect(() => {
    if (depositCheckoutTimer > 0 && activeModal === "depositCheckout") {
      const timer = setTimeout(() => setDepositCheckoutTimer(t => t - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [depositCheckoutTimer, activeModal]);`;

const newCode = `  const [depositCheckoutTimer, setDepositCheckoutTimer] = useState(1800);`;

if (code.includes(oldCode)) {
  code = code.replace(oldCode, newCode);
  fs.writeFileSync('src/App.tsx', code);
  console.log('Fixed timer');
} else {
  console.log('Timer code not found');
}
