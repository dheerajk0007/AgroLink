const fs = require('fs');
const content = fs.readFileSync('src/locales/en.json', 'utf8');
const lines = content.split('\n');
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('"admin":') && lines[i].trim().startsWith('"admin"')) {
    console.log('Admin start:', i+1, JSON.stringify(lines[i]));
  }
  if (lines[i].trim() === '},' && i > 800 && i < 1000) {
    console.log('Close at', i+1, JSON.stringify(lines[i]));
  }
}