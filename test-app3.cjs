const fs = require('fs');
const content = fs.readFileSync('src/locales/en.json', 'utf8');
const appStart = content.indexOf('"app": {');
let braceCount = 0;
let inString = false;
let escape = false;
let appEnd = -1;

for (let i = appStart; i < content.length; i++) {
  const c = content[i];
  if (c === '\\') { escape = true; continue; }
  if (c === '"' && !escape) { inString = !inString; continue; }
  if (escape) { escape = false; continue; }
  if (!inString) {
    if (c === '{') braceCount++;
    if (c === '}') {
      braceCount--;
      if (braceCount === 0) {
        appEnd = i;
        break;
      }
    }
  }
}

const appSection = content.substring(appStart, appEnd + 1);
console.log('App section length:', appSection.length);

try {
  JSON.parse('{' + content.substring(appStart, appEnd + 1) + '}');
  console.log('App section is valid JSON');
} catch (e) {
  console.log('App section error:', e.message);
}