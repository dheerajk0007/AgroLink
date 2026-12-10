const fs = require('fs');
const content = fs.readFileSync('src/locales/en.json', 'utf8');
const appStart = content.indexOf('"app": {');
const appSection = content.substring(appStart, appStart + 32549);

// Find the error at position 31082
const pos = 31082;
console.log('Context around error:');
console.log(JSON.stringify(appSection.substring(pos-50, pos+50)));

// Also show line number
const beforeError = appSection.substring(0, pos);
const lines = beforeError.split('\n');
console.log('Line number:', lines.length);
console.log('Line content:', lines[lines.length - 1]);