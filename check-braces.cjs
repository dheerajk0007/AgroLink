const fs = require('fs');
const content = fs.readFileSync('src/locales/en.json', 'utf8');

// Find app section
const appStart = content.indexOf('"app": {');
if (appStart === -1) {
  console.log('app not found');
  process.exit(1);
}

const appSection = content.substring(appStart);
let braceCount = 0;
let inString = false;
let escape = false;

for (let i = 0; i < appSection.length; i++) {
  const c = appSection[i];
  if (escape) { escape = false; continue; }
  if (c === '\\') { escape = true; continue; }
  if (c === '"' && !escape) { inString = !inString; continue; }
  if (!inString) {
    if (c === '{') braceCount++;
    if (c === '}') {
      braceCount--;
      if (braceCount === 0) {
        console.log('App section ends at relative index:', i);
        console.log('Absolute index:', appStart + i);
        console.log('Context after:', JSON.stringify(appSection.substring(i, i+100)));
        break;
      }
    }
  }
}
console.log('Final brace count:', braceCount);