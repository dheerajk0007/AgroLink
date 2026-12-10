const fs = require('fs');
const content = fs.readFileSync('src/locales/en.json', 'utf8');
const lines = content.split('\n');
for (let i = 975; i < 1020; i++) {
  console.log(i+1, ':', JSON.stringify(lines[i]));
}