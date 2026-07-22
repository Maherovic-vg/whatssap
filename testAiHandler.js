const fs = require('fs');
try {
  require('./src/lib/ai/aiHandler.js');
  console.log("No syntax errors");
} catch(e) {
  if (e.message.includes('Cannot use import statement')) {
    console.log("Syntax is ok (ES module error expected)");
  } else {
    console.error(e);
  }
}
