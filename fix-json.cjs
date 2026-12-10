const fs = require('fs');
const content = fs.readFileSync('src/locales/en.json', 'utf8');

// Fix the specific problematic section
// The issue is around lines 1011-1013
// Current:
//       },
//       },
//     "notFound": {
// Should be:
//       },
//     },
//   "notFound": {

let fixed = content;

// Fix the double closing braces and notFound indentation
fixed = fixed.replace(
  /        },\r?\n        },\r?\n      "notFound": {/g,
  '        },\n      },\n  "notFound": {'
);

// Also handle the case without \r
fixed = fixed.replace(
  /        },\n        },\n      "notFound": {/g,
  '        },\n      },\n  "notFound": {'
);

fs.writeFileSync('src/locales/en.json', fixed);
console.log('Fixed en.json');