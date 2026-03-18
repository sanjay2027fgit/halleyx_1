const fs = require('fs');
const path = require('path');

const dirs = ['./src/pages', './src/components'];

const replacements = {
  'bg-white': 'bg-slate-900 border border-slate-800 shadow-neon',
  'text-slate-900': 'text-white drop-shadow-[0_0_8px_rgba(0,243,255,0.6)]',
  'text-slate-800': 'text-slate-100',
  'text-slate-700': 'text-slate-300',
  'text-slate-600': 'text-slate-400',
  'text-slate-500': 'text-slate-400',
  'bg-slate-50': 'bg-slate-800/40',
  'bg-slate-100': 'bg-slate-800/60',
  'border-slate-200': 'border-slate-700/50',
  'border-slate-100': 'border-slate-700/30',
  'border-slate-300': 'border-slate-600',
  'shadow-sm': '', 
  'text-primary-600': 'text-primary-400 drop-shadow-[0_0_5px_rgba(0,243,255,0.8)]',
  'hover:text-primary-800': 'hover:text-primary-300',
  'text-primary-700': 'text-primary-300',
  'bg-primary-50': 'bg-primary-900/30 border border-primary-500/30',
  'bg-primary-600': 'bg-primary-500 shadow-[0_0_15px_rgba(0,243,255,0.5)] text-slate-900',
  'hover:bg-primary-700': 'hover:bg-primary-400 hover:shadow-[0_0_20px_rgba(0,243,255,0.8)]',
  'bg-slate-900': 'bg-black border border-slate-800 shadow-neon',
  'bg-blue-50': 'bg-blue-900/30 border border-blue-500/30 shadow-[0_0_10px_rgba(59,130,246,0.3)]',
  'text-blue-600': 'text-blue-400 drop-shadow-[0_0_5px_rgba(59,130,246,0.8)]',
  'bg-emerald-50': 'bg-emerald-900/30 border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.3)]',
  'text-emerald-500': 'text-emerald-400 drop-shadow-[0_0_5px_rgba(16,185,129,0.8)]',
  'bg-red-50': 'bg-red-900/30 border border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.3)]',
  'text-red-500': 'text-red-400 drop-shadow-[0_0_5px_rgba(239,68,68,0.8)]',
  'text-amber-500': 'text-amber-400 drop-shadow-[0_0_5px_rgba(245,158,11,0.8)]',
  'bg-amber-50': 'bg-amber-900/30 border border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.3)]',
  'text-amber-800': 'text-amber-400',
  'text-amber-700': 'text-amber-300',
  'text-amber-900': 'text-amber-200',
  'bg-amber-600': 'bg-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.5)] text-slate-900',
  'hover:bg-amber-700': 'hover:bg-amber-400 hover:shadow-[0_0_20px_rgba(245,158,11,0.8)]',
  'border-amber-200': 'border-amber-500/30'
};

// Safe string replacement without Regex edge-cases
dirs.forEach(dir => {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.jsx'));
  files.forEach(file => {
    const p = path.join(dir, file);
    let content = fs.readFileSync(p, 'utf8');
    
    // Sort keys by length descending to prevent partial replacements
    const keys = Object.keys(replacements).sort((a, b) => b.length - a.length);
    for (let key of keys) {
      if (key === 'shadow-sm') continue; // special case handled via regex below if needed
      content = content.split(key).join(replacements[key]);
    }
    content = content.split('shadow-sm').join('');
    
    fs.writeFileSync(p, content);
  });
});

console.log('Neon theme completely applied!');
