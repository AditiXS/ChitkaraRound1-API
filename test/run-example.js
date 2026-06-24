const testData = [
  'A->B', 'A->C', 'B->D', 'C->E', 'E->F',
  'X->Y', 'Y->Z', 'Z->X',
  'P->Q', 'Q->R',
  'G->H', 'G->H', 'G->I',
  'hello', '1->2', 'A->',
];

const { processBfhl } = require('./src/bfhl');
const config = require('./src/config');

const result = processBfhl(testData);

console.log(JSON.stringify({
  user_id: config.user_id,
  email_id: config.email_id,
  college_roll_number: config.college_roll_number,
  ...result,
}, null, 2));
