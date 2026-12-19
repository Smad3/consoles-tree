// Генерує icons.js з пакета simple-icons (https://simpleicons.org, ліцензія CC0).
// Використання:  npm install simple-icons   (будь-де, наприклад у /tmp/si)
//                node tools/build-icons.js /tmp/si/node_modules
// Скрипт сам збирає slug-и з полів `icon` у data.js (консолі та MAKERS).
const fs = require('fs'), vm = require('vm'), path = require('path');
const nm = process.argv[2];
const si = require(nm ? path.join(nm, 'simple-icons') : 'simple-icons');
const all = Object.values(si).filter(x => x && x.slug && x.path);

const src = fs.readFileSync(path.join(__dirname, '..', 'data.js'), 'utf8');
const D = vm.runInNewContext(src + ';({CONSOLES,MAKERS})');
const slugs = new Set();
D.CONSOLES.forEach(c => c.icon && slugs.add(c.icon));
Object.values(D.MAKERS).forEach(m => m.icon && slugs.add(m.icon));

const out = {};
let missing = 0;
Array.from(slugs).sort().forEach(s => {
  const i = all.find(x => x.slug === s);
  if (!i) { console.log('НЕМАЄ в simple-icons:', s); missing++; return; }
  out[s] = { title: i.title, path: i.path };
});
const body = '/* Згенеровано tools/build-icons.js з simple-icons (CC0). Не редагуйте вручну.\n' +
  '   Логотипи — торгові марки їхніх власників; див. https://github.com/simple-icons/simple-icons/blob/develop/DISCLAIMER.md */\n' +
  'const ICONS = ' + JSON.stringify(out, null, 1) + ';\n';
fs.writeFileSync(path.join(__dirname, '..', 'icons.js'), body);
console.log('icons.js:', Object.keys(out).length, 'іконок', missing ? `(не знайдено: ${missing})` : '');
process.exit(missing ? 1 : 0);
