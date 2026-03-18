const fs = require('fs');
const path = require('path');
const dirs = ['./src/pages', './src/components'];
dirs.forEach(dir => {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.jsx'));
  files.forEach(file => {
    const p = path.join(dir, file);
    let content = fs.readFileSync(p, 'utf8');
    // Swap neon cyan for neon red in all inline Tailwind shadows / drop-shadows
    content = content.replace(/rgba\(0,243,255,/g, 'rgba(255,0,0,');
    fs.writeFileSync(p, content);
  });
});
console.log('Neon Red completely applied inline!');
