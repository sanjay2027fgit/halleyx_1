const fs = require('fs');
const path = require('path');
const dirs = ['./src/pages', './src/components'];

dirs.forEach(dir => {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.jsx'));
  files.forEach(file => {
    const p = path.join(dir, file);
    let content = fs.readFileSync(p, 'utf8');
    
    // Completely obliterate any blue classes/shadows to primary (red) equivalents
    content = content.replace(/bg-blue-50/g, 'bg-primary-900/30 border border-primary-500/30 shadow-[0_0_10px_rgba(255,0,0,0.3)]');
    content = content.replace(/bg-blue-[0-9]{2,3}(\/[0-9]+)?/g, 'bg-primary-500'); // General catch
    content = content.replace(/text-blue-[0-9]{2,3}/g, 'text-primary-400 drop-shadow-[0_0_5px_rgba(255,0,0,0.8)]');
    content = content.replace(/border-blue-[0-9]{2,3}(\/[0-9]+)?/g, 'border-primary-500/30');
    content = content.replace(/rgba\(59,130,246/g, 'rgba(255,0,0'); // Tailwind default blue RGBA
    
    // Same for old cyan hex/rgba if any are hardcoded somewhere else
    content = content.replace(/#00f3ff/g, '#ff0000');
    
    fs.writeFileSync(p, content);
  });
});
console.log('Blue effectively purged!');
