/* Дані дерева консолей. Щоб додати консоль — допишіть об'єкт у CONSOLES,
   потім зв'язки у SUCC / ORIG / COMP і (за потреби) рамку у FRAMES. */

const MAKERS = {
  nintendo:  { name: 'Nintendo',   color: '#ef4444' },
  sony:      { name: 'Sony',       color: '#6366f1' },
  microsoft: { name: 'Microsoft',  color: '#22c55e' },
  sega:      { name: 'Sega',       color: '#06b6d4' },
  atari:     { name: 'Atari',      color: '#f59e0b' },
  pc:        { name: 'Valve / ПК', color: '#94a3b8' },
  other:     { name: 'Інші',       color: '#d4d4d8' }
};

// Порядок = порядок колонок зліва направо
const LANES = [
  { id: 'other', name: 'Інші виробники',       maker: 'other' },
  { id: 'atari', name: 'Atari',                maker: 'atari' },
  { id: 'sega',  name: 'Sega',                 maker: 'sega' },
  { id: 'nin',   name: 'Nintendo · домашні',   maker: 'nintendo' },
  { id: 'ninh',  name: 'Nintendo · портативні', maker: 'nintendo' },
  { id: 'sony',  name: 'Sony · домашні',       maker: 'sony' },
  { id: 'sonyh', name: 'Sony · портативні',    maker: 'sony' },
  { id: 'ms',    name: 'Microsoft',            maker: 'microsoft' },
  { id: 'pc',    name: 'Valve / ПК',           maker: 'pc' }
];

const TYPES = { home: 'Домашня', handheld: 'Портативна', hybrid: 'Гібрид' };

const CONSOLES = [
  { id: 'odyssey', name: 'Magnavox Odyssey', company: 'Magnavox', lane: 'other', year: 1972, month: 9, type: 'home', gen: 1,
    desc: 'Перша комерційна домашня ігрова консоль. Працювала без процесора, а змінні картки перемикали її схеми.' },
  { id: 'fairchild', name: 'Fairchild Channel F', company: 'Fairchild', lane: 'other', year: 1976, month: 11, type: 'home', gen: 2,
    desc: 'Перша консоль зі змінними картриджами на основі мікропроцесора.' },
  { id: 'a2600', name: 'Atari 2600', company: 'Atari', lane: 'atari', year: 1977, month: 9, type: 'home', gen: 2,
    desc: 'Зробила картриджні консолі масовими. Ринок домашніх консолей у США обвалився у 1983 році.' },
  { id: 'intv', name: 'Intellivision', company: 'Mattel', lane: 'other', year: 1980, month: 1, type: 'home', gen: 2,
    desc: 'Головний конкурент Atari 2600: краща графіка та контролери з диском.' },
  { id: 'gw', name: 'Game & Watch', company: 'Nintendo', lane: 'ninh', year: 1980, month: 4, type: 'handheld', gen: 2,
    desc: 'Серія кишенькових LCD-ігор Ґумпея Йокої. Тут з\'явилася хрестовина (D-pad), яка стала стандартом.' },
  { id: 'colecovision', name: 'ColecoVision', company: 'Coleco', lane: 'other', year: 1982, month: 8, type: 'home', gen: 2,
    desc: 'Портувала аркадні хіти ближче до оригіналу. Через модуль розширення запускала картриджі Atari 2600.' },
  { id: 'a5200', name: 'Atari 5200', company: 'Atari', lane: 'atari', year: 1982, month: 11, type: 'home', gen: 2,
    desc: 'Наступник 2600 на архітектурі комп\'ютерів Atari. З адаптером запускала ігри 2600.' },
  { id: 'famicom', name: 'Famicom / NES', company: 'Nintendo', lane: 'nin', year: 1983, month: 7, type: 'home', gen: 3,
    desc: 'Відновила ринок після краху 1983 року й запровадила ліцензування сторонніх розробників.' },
  { id: 'sg1000', name: 'Sega SG-1000', company: 'Sega', lane: 'sega', year: 1983, month: 7, type: 'home', gen: 3,
    desc: 'Перша консоль Sega. Вийшла в Японії в той самий день, що й Famicom.' },
  { id: 'sms', name: 'Master System / Mark III', company: 'Sega', lane: 'sega', year: 1985, month: 10, type: 'home', gen: 3,
    desc: 'Конкурент NES. Особливо успішна в Європі та Бразилії.' },
  { id: 'a7800', name: 'Atari 7800', company: 'Atari', lane: 'atari', year: 1986, month: 5, type: 'home', gen: 3,
    desc: 'Сумісна з 2600 без адаптерів. Вийшла пізно й не змогла наздогнати NES.' },
  { id: 'tg16', name: 'TurboGrafx-16 / PC Engine', company: 'NEC / Hudson', lane: 'other', year: 1987, month: 10, type: 'home', gen: 4,
    desc: 'Перша консоль з CD-ROM-приставкою (1988). В Японії була серйозним конкурентом Famicom.' },
  { id: 'genesis', name: 'Mega Drive / Genesis', company: 'Sega', lane: 'sega', year: 1988, month: 10, type: 'home', gen: 4,
    desc: 'Перша масова 16-бітна консоль. Агресивний маркетинг проти SNES у США.' },
  { id: 'gb', name: 'Game Boy', company: 'Nintendo', lane: 'ninh', year: 1989, month: 4, type: 'handheld', gen: 4,
    desc: 'Монохромний екран, але тривала робота від батарей. У США продавалася разом із Tetris.' },
  { id: 'lynx', name: 'Atari Lynx', company: 'Atari', lane: 'atari', year: 1989, month: 9, type: 'handheld', gen: 4,
    desc: 'Перша портативна консоль із кольоровим екраном і підсвічуванням.' },
  { id: 'neogeo', name: 'Neo Geo AES', company: 'SNK', lane: 'other', year: 1990, month: 4, type: 'home', gen: 4,
    desc: 'Домашня версія аркадної плати MVS. Дуже дорога, але з аркадною якістю графіки.' },
  { id: 'gg', name: 'Game Gear', company: 'Sega', lane: 'sega', year: 1990, month: 10, type: 'handheld', gen: 4,
    desc: 'Кольоровий екран, але висока витрата батарей. Побудована на архітектурі Master System.' },
  { id: 'snes', name: 'Super Famicom / SNES', company: 'Nintendo', lane: 'nin', year: 1990, month: 11, type: 'home', gen: 4,
    desc: 'Режим 7 і потужна бібліотека ігор. Спочатку розроблялася разом із Sony з CD-приставкою.' },
  { id: '3do', name: '3DO Interactive Multiplayer', company: '3DO Company', lane: 'other', year: 1993, month: 10, type: 'home', gen: 5,
    desc: 'Ліцензована платформа: різні виробники випускали власні версії. Висока ціна (близько $700).' },
  { id: 'jaguar', name: 'Atari Jaguar', company: 'Atari', lane: 'atari', year: 1993, month: 11, type: 'home', gen: 5,
    desc: 'Остання консоль Atari. Рекламувалася як 64-бітна.' },
  { id: 'saturn', name: 'Sega Saturn', company: 'Sega', lane: 'sega', year: 1994, month: 11, type: 'home', gen: 5,
    desc: 'Багатопроцесорна архітектура ускладнювала розробку. Сильна в Японії.' },
  { id: 'ps1', name: 'PlayStation', company: 'Sony', lane: 'sony', year: 1994, month: 12, type: 'home', gen: 5,
    desc: 'Перехід на CD-диски в масовому сегменті. Зробила Sony лідером ринку.' },
  { id: 'vb', name: 'Virtual Boy', company: 'Nintendo', lane: 'nin', year: 1995, month: 7, type: 'home', gen: 5,
    desc: 'Стереоскопічна консоль із червоним дисплеєм. Комерційний провал, знята з продажу за рік.' },
  { id: 'n64', name: 'Nintendo 64', company: 'Nintendo', lane: 'nin', year: 1996, month: 6, type: 'home', gen: 5,
    desc: 'Картриджі в епоху CD, чотири порти для геймпадів та аналоговий стік.' },
  { id: 'gbc', name: 'Game Boy Color', company: 'Nintendo', lane: 'ninh', year: 1998, month: 10, type: 'handheld', gen: 5,
    desc: 'Кольорова версія Game Boy зі зворотною сумісністю.' },
  { id: 'dc', name: 'Dreamcast', company: 'Sega', lane: 'sega', year: 1998, month: 11, type: 'home', gen: 6,
    desc: 'Остання консоль Sega. Перша з вбудованим модемом для онлайн-ігор.' },
  { id: 'ps2', name: 'PlayStation 2', company: 'Sony', lane: 'sony', year: 2000, month: 3, type: 'home', gen: 6,
    desc: 'Найпродаваніша консоль в історії (понад 150 млн). Відтворювала DVD.' },
  { id: 'gba', name: 'Game Boy Advance', company: 'Nintendo', lane: 'ninh', year: 2001, month: 3, type: 'handheld', gen: 6,
    desc: '32-бітна портативна консоль, сумісна з Game Boy і Game Boy Color.' },
  { id: 'gc', name: 'GameCube', company: 'Nintendo', lane: 'nin', year: 2001, month: 9, type: 'home', gen: 6,
    desc: 'Компактна консоль на міні-дисках з акцентом на ігри Nintendo.' },
  { id: 'xbox', name: 'Xbox', company: 'Microsoft', lane: 'ms', year: 2001, month: 11, type: 'home', gen: 6,
    desc: 'Перша консоль Microsoft: жорсткий диск і Xbox Live (з 2002 року).' },
  { id: 'ds', name: 'Nintendo DS', company: 'Nintendo', lane: 'ninh', year: 2004, month: 11, type: 'handheld', gen: 7,
    desc: 'Два екрани й сенсорний екран. Одна з найуспішніших портативних консолей.' },
  { id: 'psp', name: 'PlayStation Portable', company: 'Sony', lane: 'sonyh', year: 2004, month: 12, type: 'handheld', gen: 7,
    desc: 'Мультимедійна портативна консоль на дисках UMD.' },
  { id: 'x360', name: 'Xbox 360', company: 'Microsoft', lane: 'ms', year: 2005, month: 11, type: 'home', gen: 7,
    desc: 'Початок епохи HD-консолей і Xbox Live Arcade.' },
  { id: 'ps3', name: 'PlayStation 3', company: 'Sony', lane: 'sony', year: 2006, month: 11, type: 'home', gen: 7,
    desc: 'Blu-ray і процесор Cell. Дорога на старті й складна для розробки.' },
  { id: 'wii', name: 'Wii', company: 'Nintendo', lane: 'nin', year: 2006, month: 11, type: 'home', gen: 7,
    desc: 'Рухове керування Wii Remote відкрило ринок казуальним гравцям.' },
  { id: '3ds', name: 'Nintendo 3DS', company: 'Nintendo', lane: 'ninh', year: 2011, month: 2, type: 'handheld', gen: 8,
    desc: 'Стереоскопічне 3D без окулярів і зворотна сумісність із DS.' },
  { id: 'vita', name: 'PlayStation Vita', company: 'Sony', lane: 'sonyh', year: 2011, month: 12, type: 'handheld', gen: 8,
    desc: 'Потужна портативна консоль із OLED-екраном (перша модель) і сенсорною панеллю ззаду.' },
  { id: 'wiiu', name: 'Wii U', company: 'Nintendo', lane: 'nin', year: 2012, month: 11, type: 'home', gen: 8,
    desc: 'Планшетний контролер GamePad. Запускала ігри Wii.' },
  { id: 'ps4', name: 'PlayStation 4', company: 'Sony', lane: 'sony', year: 2013, month: 11, type: 'home', gen: 8,
    desc: 'Консоль на архітектурі x86, лідер свого покоління.' },
  { id: 'xone', name: 'Xbox One', company: 'Microsoft', lane: 'ms', year: 2013, month: 11, type: 'home', gen: 8,
    desc: 'Вийшла разом із Kinect. Пізніше акцент змістився на Game Pass і зворотну сумісність.' },
  { id: 'steammachine', name: 'Steam Machines', company: 'Valve', lane: 'pc', year: 2015, month: 11, type: 'home', gen: 8,
    desc: 'Лінійка ПК-консолей від різних виробників на SteamOS. Комерційно не вдалася, але підготувала ґрунт для Steam Deck.' },
  { id: 'switch', name: 'Nintendo Switch', company: 'Nintendo', lane: 'nin', year: 2017, month: 3, type: 'hybrid', gen: 8,
    desc: 'Гібрид: домашня і портативна консоль в одному корпусі.' },
  { id: 'xsx', name: 'Xbox Series X|S', company: 'Microsoft', lane: 'ms', year: 2020, month: 11, type: 'home', gen: 9,
    desc: 'Потужна «X» і дешевша «S». Широка зворотна сумісність із попередніми Xbox.' },
  { id: 'ps5', name: 'PlayStation 5', company: 'Sony', lane: 'sony', year: 2020, month: 11, type: 'home', gen: 9,
    desc: 'SSD, швидке завантаження та контролер DualSense.' },
  { id: 'steamdeck', name: 'Steam Deck', company: 'Valve', lane: 'pc', year: 2022, month: 2, type: 'handheld', gen: 9,
    desc: 'Портативний ПК від Valve на SteamOS із доступом до бібліотеки Steam.' },
  { id: 'rog', name: 'ASUS ROG Ally', company: 'ASUS', lane: 'pc', year: 2023, month: 6, type: 'handheld', gen: 9,
    desc: 'Портативний ПК на Windows із процесором AMD Ryzen Z1.' },
  { id: 'switch2', name: 'Nintendo Switch 2', company: 'Nintendo', lane: 'nin', year: 2025, month: 6, type: 'hybrid', gen: 9,
    desc: 'Наступник Switch із більшим екраном. Підтримує ігри першої Switch.' }
];

// Прямий наступник: [старіша, новіша]
const SUCC = [
  ['famicom', 'snes'], ['snes', 'n64'], ['n64', 'gc'], ['gc', 'wii'], ['wii', 'wiiu'], ['wiiu', 'switch'], ['switch', 'switch2'],
  ['gb', 'gbc'], ['gbc', 'gba'], ['gba', 'ds'], ['ds', '3ds'],
  ['ps1', 'ps2'], ['ps2', 'ps3'], ['ps3', 'ps4'], ['ps4', 'ps5'], ['psp', 'vita'],
  ['xbox', 'x360'], ['x360', 'xone'], ['xone', 'xsx'],
  ['sg1000', 'sms'], ['sms', 'genesis'], ['genesis', 'saturn'], ['saturn', 'dc'],
  ['a2600', 'a5200'], ['a5200', 'a7800'], ['a7800', 'jaguar']
];

// Спільне походження: [старіша, новіша, пояснення]
const ORIG = [
  ['gw', 'gb', 'Той самий дизайнер, Ґумпей Йокої, і та сама ідея кишенькових ігор.'],
  ['snes', 'ps1', 'PlayStation починалася як спільний проєкт Nintendo і Sony: CD-приставка до SNES.'],
  ['sms', 'gg', 'Game Gear побудована на архітектурі Master System.'],
  ['wiiu', 'switch', 'Switch об\'єднала домашню та портативну лінії Nintendo.'],
  ['3ds', 'switch', 'Switch об\'єднала домашню та портативну лінії Nintendo.'],
  ['ps2', 'psp', 'PSP позиціонувалася як «PS2 у кишені».'],
  ['steammachine', 'steamdeck', 'Steam Deck продовжив спробу Valve принести ПК-ігри у вітальню.']
];

// Конкуренти свого покоління
const COMP = [
  ['a2600', 'intv'], ['a2600', 'colecovision'], ['intv', 'colecovision'], ['a5200', 'colecovision'],
  ['famicom', 'sms'], ['famicom', 'a7800'], ['sms', 'a7800'],
  ['snes', 'genesis'], ['genesis', 'tg16'], ['snes', 'tg16'],
  ['gb', 'lynx'], ['gb', 'gg'], ['lynx', 'gg'],
  ['n64', 'ps1'], ['ps1', 'saturn'], ['saturn', 'n64'], ['jaguar', 'saturn'], ['3do', 'ps1'],
  ['dc', 'ps2'], ['ps2', 'gc'], ['gc', 'xbox'], ['ps2', 'xbox'],
  ['x360', 'ps3'], ['ps3', 'wii'], ['wii', 'x360'], ['ds', 'psp'],
  ['ps4', 'xone'], ['xone', 'wiiu'], ['wiiu', 'ps4'], ['3ds', 'vita'],
  ['ps5', 'xsx'], ['switch', 'steamdeck'], ['steamdeck', 'rog']
];

/* Рамки зворотної сумісності.
   members[0] — «джерело»: консоль, чиї ігри запускають решта учасників.
   Рамка — прямокутник, тому в межах колонок між учасниками не повинно бути чужих консолей
   (це перевіряє test.js). */
const FRAMES = [
  { id: 'ps1', label: 'Ігри PS1', color: '#818cf8', pad: 16, members: ['ps1', 'ps2', 'ps3', 'psp', 'vita'],
    notes: { psp: 'цифрові версії з PS Store', vita: 'цифрові версії з PS Store' } },
  { id: 'ps2', label: 'Ігри PS2', color: '#c084fc', pad: 9, members: ['ps2', 'ps3'],
    notes: { ps3: 'лише ранні моделі' } },
  { id: 'psp', label: 'Ігри PSP', color: '#f472b6', pad: 6, members: ['psp', 'vita'],
    notes: { vita: 'лише цифрові ігри' } },
  { id: 'ps4', label: 'Ігри PS4', color: '#60a5fa', pad: 8, members: ['ps4', 'ps5'],
    notes: { ps5: 'майже всі ігри' } },
  { id: 'xbox', label: 'Ігри Xbox', color: '#4ade80', pad: 14, members: ['xbox', 'x360', 'xone', 'xsx'],
    notes: { x360: 'вибрані ігри', xone: 'вибрані ігри', xsx: 'вибрані ігри' } },
  { id: 'x360', label: 'Ігри Xbox 360', color: '#a3e635', pad: 9, members: ['x360', 'xone', 'xsx'],
    notes: { xone: 'вибрані ігри', xsx: 'вибрані ігри' } },
  { id: 'xone', label: 'Ігри Xbox One', color: '#2dd4bf', pad: 4, members: ['xone', 'xsx'], notes: {} },
  { id: 'gb', label: 'Ігри Game Boy', color: '#fbbf24', pad: 14, members: ['gb', 'gbc', 'gba'], notes: {} },
  { id: 'gbc', label: 'Ігри GBC', color: '#fb923c', pad: 8, members: ['gbc', 'gba'], notes: {} },
  { id: 'gba', label: 'Ігри GBA', color: '#f87171', pad: 11, members: ['gba', 'ds'],
    notes: { ds: 'лише DS і DS Lite (через слот для картриджів GBA)' } },
  { id: 'ds', label: 'Ігри DS', color: '#e879f9', pad: 5, members: ['ds', '3ds'], notes: {} },
  { id: 'gc', label: 'Ігри GameCube', color: '#a78bfa', pad: 12, members: ['gc', 'wii'],
    notes: { wii: 'лише ранні моделі з портами GameCube' } },
  { id: 'wii', label: 'Ігри Wii', color: '#38bdf8', pad: 6, members: ['wii', 'wiiu'],
    notes: { wiiu: 'через режим Wii' } },
  { id: 'switch', label: 'Ігри Switch', color: '#fb7185', pad: 8, members: ['switch', 'switch2'], notes: {} },
  { id: 'atari', label: 'Ігри Atari 2600', color: '#f59e0b', pad: 10, members: ['a2600', 'a5200', 'a7800'],
    notes: { a5200: 'через адаптер' } },
  { id: 'sms', label: 'Ігри Master System', color: '#22d3ee', pad: 12, members: ['sms', 'genesis', 'gg'],
    notes: { genesis: 'через Power Base Converter', gg: 'через Master Gear Converter' } },
  { id: 'sg', label: 'Ігри SG-1000', color: '#94a3b8', pad: 6, members: ['sg1000', 'sms'],
    notes: { sms: 'лише японська Mark III' } }
];
