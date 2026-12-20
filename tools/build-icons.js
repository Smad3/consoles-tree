// Генерує icons.js із двох пакетів:
//  • simple-icons (https://simpleicons.org, CC0)         — slug як є, наприклад "playstation"
//  • @mdi/js (Material Design Icons, Apache-2.0)          — slug із префіксом "mdi-", наприклад "mdi-nintendo-switch"
// Використання:  npm install simple-icons @mdi/js   (будь-де, наприклад у /tmp/ic)
//                node tools/build-icons.js /tmp/ic/node_modules [ще_одна_папка_node_modules …]
// Скрипт сам збирає slug-и з полів `icon` у data.js (консолі та MAKERS).
const fs = require('fs'), vm = require('vm'), path = require('path');
const dirs = process.argv.slice(2);
function req(name) {
  for (const d of dirs) { try { return require(path.join(d, name)); } catch (e) { /* далі */ } }
  return require(name);
}
const si = req('simple-icons');
const all = Object.values(si).filter(x => x && x.slug && x.path);
let mdi = null;
try { mdi = req('@mdi/js'); } catch (e) { /* без MDI */ }

const src = fs.readFileSync(path.join(__dirname, '..', 'data.js'), 'utf8');
const D = vm.runInNewContext(src + ';({CONSOLES,MAKERS})');
const slugs = new Set();
D.CONSOLES.forEach(c => c.icon && slugs.add(c.icon));
Object.values(D.MAKERS).forEach(m => m.icon && slugs.add(m.icon));

const TITLES = { 'mdi-nintendo-wiiu': 'Wii U', 'mdi-nintendo-wii': 'Wii', 'mdi-nintendo-switch': 'Nintendo Switch', 'mdi-nintendo-game-boy': 'Game Boy', 'mdi-microsoft-xbox': 'Xbox', 'mdi-microsoft': 'Microsoft' };
const camel = s => s.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join('');
const out = {};
let missing = 0;
Array.from(slugs).sort().forEach(s => {
  if (s.startsWith('mdi-')) {
    const p = mdi && mdi['mdi' + camel(s.slice(4))];
    if (!p) { console.log('НЕМАЄ в @mdi/js:', s); missing++; return; }
    out[s] = { title: TITLES[s] || s.slice(4).replace(/-/g, ' '), path: p };
    return;
  }
  const i = all.find(x => x.slug === s);
  if (!i) { console.log('НЕМАЄ в simple-icons:', s); missing++; return; }
  out[s] = { title: i.title, path: i.path };
});
const body = '/* Згенеровано tools/build-icons.js. Не редагуйте вручну.\n' +
  '   Джерела: simple-icons (CC0) і Material Design Icons / @mdi/js (Apache-2.0, slug-и з префіксом mdi-).\n' +
  '   Логотипи — торгові марки їхніх власників; див. https://github.com/simple-icons/simple-icons/blob/develop/DISCLAIMER.md */\n' +
  'const ICONS = ' + JSON.stringify(out, null, 1) + ';\n';
fs.writeFileSync(path.join(__dirname, '..', 'icons.js'), body);
console.log('icons.js:', Object.keys(out).length, 'іконок', missing ? `(не знайдено: ${missing})` : '');
process.exit(missing ? 1 : 0);
