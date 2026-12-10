const fs = require('fs');
const content = fs.readFileSync('src/locales/en.json', 'utf8');
// Extract just the app object by counting braces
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
        console.log('App ends at index:', i);
        break;
      }
    }
  }
}

// Extract from "app": { to the closing }
const appSection = content.substring(content.indexOf('"app": {'), content.indexOf('"app": {') + i + 1);
console.log('App section length:', appSection.length);

try {
  JSON.parse('{' + content.substring(appStart, i + 1) + '}');
  console.log('App section is valid JSON');
} catch (e) {
  console.log('App section error:', e.message);
  console.log('Position:', e.message.match(/position (\d+)/)?.[1]);
}