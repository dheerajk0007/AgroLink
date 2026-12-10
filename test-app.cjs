const fs = require('fs');
const content = fs.readFileSync('src/locales/en.json', 'utf8');
// Extract just the app object
const appStart = content.indexOf('"app": {');
const appEnd = content.indexOf('\n    },', appStart) + 5; // Find the closing of app
const appSection = content.substring(appStart, appEnd);
console.log('App section length:', appSection.length);
try {
  JSON.parse('{' + appSection + '}');
  console.log('App section is valid JSON');
} catch (e) {
  console.log('App section error:', e.message);
}