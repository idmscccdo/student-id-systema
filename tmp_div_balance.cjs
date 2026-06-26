const fs = require('fs');
const src = fs.readFileSync('resources/js/pages/TemplateConfiguration.jsx', 'utf8');
const lines = src.split(/\r?\n/);
let balance = 0;
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  const opens = (line.match(/<div[\s>]/g) || []).length;
  const closes = (line.match(/<\/div>/g) || []).length;
  if (opens || closes) {
    balance += opens - closes;
    console.log(`${i+1}: open=${opens} close=${closes} balance=${balance} ${line.trim()}`);
  }
}
console.log('final balance', balance);
