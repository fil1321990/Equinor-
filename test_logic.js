let identifier = "7038662863";
let q1 = 'phone: ' + identifier;
let q2 = identifier.length === 10 ? 'phone: 0' + identifier : null;
let q3 = identifier.length === 11 && identifier.startsWith('0') ? 'phone: ' + identifier.substring(1) : null;
console.log(q1, q2, q3);
