const fs = require('fs');
const path = require('path');
const dirs = ['./src/pages', './src/components'];
dirs.forEach(dir => {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.jsx'));
  files.forEach(file => {
    const p = path.join(dir, file);
    let content = fs.readFileSync(p, 'utf8');
    // Swap neon red for neon blue in all inline Tailwind styling
    content = content.replace(/rgba\(255,0,0/g, 'rgba(0,153,255');
    // Just in case any hex references survived
    content = content.replace(/#ff0000/g, '#0099ff');
    fs.writeFileSync(p, content);
  });
});
console.log('Neon Blue successfully applied inline!');
