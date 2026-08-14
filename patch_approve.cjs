const fs = require('fs');
let store = fs.readFileSync('src/store.tsx', 'utf8');

const targetApprove = `  const approveTransaction = async (id: string) => {
    try {
      console.log("Approving transaction with ID:", id);`;

const replaceApprove = `  const approveTransaction = async (id: string) => {
    try {
      console.log("Approving transaction with ID:", id);
      // Optimistic Update
      setTransactions(prev => prev.map(t => t.id === id ? { ...t, status: 'approved' } : t));`;


const targetReject = `  const rejectTransaction = async (id: string) => {
    try {
      console.log("Rejecting transaction:", id);`;

const replaceReject = `  const rejectTransaction = async (id: string) => {
    try {
      console.log("Rejecting transaction:", id);
      // Optimistic Update
      setTransactions(prev => prev.map(t => t.id === id ? { ...t, status: 'rejected' } : t));`;


if (store.includes(targetApprove) && store.includes(targetReject)) {
    store = store.replace(targetApprove, replaceApprove);
    store = store.replace(targetReject, replaceReject);
    
    // Also remove the slow globalMutate and alerts
    store = store.replace(`      globalMutate('appData');
      alert("Transaction approved successfully!");
    } catch (err: any) {
      console.error(err);
      alert("Approval failed: " + err.message);`, `      // We don't need a blocking globalMutate or alert for success
      // globalMutate('appData');
    } catch (err: any) {
      console.error(err);
      setTransactions(prev => prev.map(t => t.id === id ? { ...t, status: 'pending' } : t)); // Rollback
      alert("Approval failed: " + err.message);`);
      
    store = store.replace(`      globalMutate('appData');
      alert("Transaction rejected successfully!");
    } catch (err: any) {
      console.error(err);
      alert("Rejection failed: " + err.message);`, `      // We don't need a blocking globalMutate or alert for success
      // globalMutate('appData');
    } catch (err: any) {
      console.error(err);
      setTransactions(prev => prev.map(t => t.id === id ? { ...t, status: 'pending' } : t)); // Rollback
      alert("Rejection failed: " + err.message);`);
      
    fs.writeFileSync('src/store.tsx', store);
    console.log("Patched optimistic updates");
} else {
    console.log("Targets not found");
}
