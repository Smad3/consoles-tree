/* Дані дерева консолей.
   Додати консоль: допишіть об'єкт у CONSOLES, потім зв'язки в SUCC / ORIG / COMP
   і (за потреби) рамку в FRAMES. Перевірка: node test.js
   Ціни й варіації вказано орієнтовно, зі спогадів автора — перевіряйте перед публікацією. */

const MAKERS = {
  nintendo:  { name: 'Nintendo',    color: '#ef4444' },
  sony:      { name: 'Sony',        color: '#6366f1', icon: 'sony' },
  microsoft: { name: 'Microsoft',   color: '#22c55e', icon: 'mdi-microsoft' },
  sega:      { name: 'Sega',        color: '#06b6d4', icon: 'sega' },
  atari:     { name: 'Atari',       color: '#f59e0b', icon: 'atari' },
  valve:     { name: 'Valve',       color: '#38bdf8', icon: 'valve' },
  pc:        { name: 'Інші ПК',     color: '#94a3b8' },
  other:     { name: 'Інші',        color: '#d4d4d8' }
  /* icon — slug із simple-icons (їх генерує icons.js: node tools/build-icons.js).
     Для власного логотипу-картинки додайте logo: 'img/logos/назва.svg' */
};

// Групи = заголовки брендів. Якщо в групи кілька колонок (домашні + портативні),
// вони стоять під одним ширшим заголовком.
const GROUPS = [
  { id: 'other',     name: 'Інші виробники', maker: 'other' },
  { id: 'atari',     name: 'Atari',          maker: 'atari' },
  { id: 'sega',      name: 'Sega',           maker: 'sega' },
  { id: 'nintendo',  name: 'Nintendo',       maker: 'nintendo' },
  { id: 'sony',      name: 'Sony',           maker: 'sony' },
  { id: 'microsoft', name: 'Microsoft',      maker: 'microsoft' },
  { id: 'valve',     name: 'Valve',          maker: 'valve' },
  { id: 'pc',        name: 'Інші ПК-консолі', maker: 'pc' }
];

// Порядок = порядок колонок зліва направо
const LANES = [
  { id: 'other',  group: 'other',     name: 'Усі' },
  { id: 'atari',  group: 'atari',     name: 'Усі' },
  { id: 'sega',   group: 'sega',      name: 'Усі' },
  { id: 'nin',    group: 'nintendo',  name: 'Домашні' },
  { id: 'ninh',   group: 'nintendo',  name: 'Портативні' },
  { id: 'sony',   group: 'sony',      name: 'Домашні' },
  { id: 'sonyh',  group: 'sony',      name: 'Портативні' },
  { id: 'sonya',  group: 'sony',      name: 'Аксесуари' },
  { id: 'ms',     group: 'microsoft', name: 'Консолі' },
  { id: 'msa',    group: 'microsoft', name: 'Аксесуари' },
  { id: 'valve',  group: 'valve',     name: 'Консолі' },
  { id: 'valvea', group: 'valve',     name: 'Аксесуари' },
  { id: 'pc',     group: 'pc',        name: 'Усі' }
];

const TYPES = { home: 'Домашня', handheld: 'Портативна', hybrid: 'Гібрид', accessory: 'Аксесуар' };

/* Назви носіїв для легенди (ключі = FRAMES[].media) */
const MEDIA_NAMES = {
  cd: 'CD-ROM', dvd: 'DVD', bluray: 'Blu-ray', umd: 'UMD (диск PSP)', minidisc: 'Міні-диск (GameCube)',
  cart: 'Картридж', gbcart: 'Картридж Game Boy', card: 'Ігрова картка (DS, Switch)'
};

/* Власні фото консолей: покладіть файл у папку img/ і додайте рядок, наприклад
   ps2: 'img/ps2.webp'. Без фото показується умовний силует за типом консолі. */
/* Допоміжна функція: фото з Wikimedia Commons за назвою файлу (посилання Special:FilePath).
   Автор і ліцензія вказані на сторінці файлу, на яку веде підпис у панелі. */
const wm = file => ({
  src: 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(file) + '?width=240',
  credit: 'Wikimedia Commons',
  url: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(file)
});
/* Фото напряму з upload.wikimedia.org (мініатюра 250 px; сервер дозволяє CORS, тому браузер може прибрати фон).
   Другий аргумент — перші два символи md5 від назви файлу із підкресленнями (папка на сервері). */
const wp = (file, h) => {
  const f = encodeURIComponent(file.replace(/ /g, '_'));
  return { src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/' + h[0] + '/' + h + '/' + f + '/250px-' + f,
    credit: 'Wikimedia Commons', url: 'https://commons.wikimedia.org/wiki/File:' + f };
};
const IMAGES = {
  famicom: wp('Nintendo-Entertainment-System-NES-Console-FL.jpg', '82'),
  snes: wp('SNES-Mod1-Console-Set.jpg', '31'),
  n64: wp('Nintendo-64-Console-FL.jpg', '88'),
  gc: wp('Nintendo-GameCube-Console-FL.jpg', '8a'),
  wii: wp('Wii-console.jpg', '14'),
  gb: wp('DMG-01.jpg', 'dc'),
  ps2: wp('PS2-Fat-Console-Set.jpg', '02'),
  genesis: wp('Sega-Genesis-Mod1-Bare.jpg', 'c2'),
  dc: wp('Sega-Dreamcast-Console-FL.jpg', '1a'),
  x360: wp('Microsoft-Xbox-360-Pro-Console-FL.jpg', '18'),
  'a2600': wp('Atari-2600-Console.jpg', 'de'),
  'a5200': wp('Atari-5200-Console-Set.png', '5f'),
  jaguar: wp('Atari-Jaguar-Bare-HL.png', 'bb'),
  colecovision: wp('ColecoVision-Console-FL.jpg', '23'),
  intv: wp('Intellivision-Console-Set.png', 'fc'),
  odyssey: wp('Magnavox-Odyssey2-Console-FL.jpg', 'a9'),
  fairchild: wp('Fairchild-Channel-F.png', '34'),
  sms: wp('Sega-Master-System-Set.png', '0b'),
  'tg16': wp('TurboGrafx16-Console-Set.png', 'a1'),
  vb: wp('Virtual-Boy-Set.jpg', '44'),
  neogeo: wp('Neo-Geo-AES-Console-Set.png', '8e'),
  saturn: wp('Sega-Saturn-JP-Mk1-Console-Set.png', 'db'),
  'ps1': wp('PlayStation-SCPH-1000-with-Controller.jpg', '60'),
  'ps3': wp('Ps3-fat-console.png', '91'),
  'ps4': wp('PS4-Console-wDS4.png', '8c'),
  psp: wp('Sony-PSP-1000-Body.png', '5d'),
  vita: wp('PlayStation-Vita-1101-FL.png', 'e0'),
  xbox: wp('Xbox-console.jpg', '43'),
  xone: wp('Xbox-One-Console-FL.jpg', '85'),
  gbc: wp('Nintendo-Game-Boy-Color-FL.png', '35'),
  gba: wp('Nintendo-Game-Boy-Advance-Purple-FL.png', '0b'),
  ds: wp('Nintendo-DS-Fat-Blue.png', 'a3'),
  '3ds': wp('Nintendo-3DS-AquaOpen.png', '0a'),
  wiiu: wp('Nintendo-Wii-U-Console-FL.jpg', 'dd'),
  switch: wp('Nintendo-Switch-wJoyCons-BlRd-Standing-FL.jpg', '88'),
  steamdeck: wp('Steam Deck (front).png', '5d'),
  'switch2': wp('Nintendo Switch 2 console in handheld mode.png', '89'),
  xsx: wp('Xbox Series X.png', '3d'),
  psmove: wp('Sony-PlayStation-Move-Controller.png', '91'),
  steamcontroller: wp('Steam-controllers.jpg', '6a'),
  gw: wp('Game&watch-donkey-kong-2.jpg', '95'),
  'ds|Nintendo DS': wp('Nintendo-DS-Fat-Blue.png', 'a3'),
  'ds|DS Lite': wp('Nintendo-DS-Lite-Black-Open.png', '56'),
  'famicom|Famicom Disk System': wp('Nintendo-Famicom-Disk-System.png', 'f4'),
  'famicom|Zapper': wp('Nintendo-Entertainment-System-NES-Zapper-Gray-R.jpg', '04'),
  'famicom|Power Glove': wp('NES-Power-Glove.jpg', 'd3'),
  'sms|Light Phaser': wp('SMS-Light-Phaser.jpg', '2b'),
  'genesis|32X': wp('Sega-Genesis-32X-01.jpg', 'f2'),
  'genesis|Sega CD / Mega-CD': wp('Sega-CD-Model1-Set.jpg', '1f'),
  'genesis|Power Base Converter': wp('Sega-Genesis-Power-Base-Converter.jpg', '87'),
  'gb|Super Game Boy': wp('Nintendo-Super-Game-Boy.jpg', '3e'),
  'gb|Game Boy Camera': wp('Game-Boy-Camera.jpg', '5a'),
  'snes|Super Scope': wp('Nintendo-SNES-Super-Scope-L.jpg', 'ad'),
  'snes|SNES Mouse': wp('SNES-Mouse-and-Pad.jpg', '3f'),
  'snes|Super Game Boy': wp('Nintendo-Super-Game-Boy.jpg', '3e'),
  'snes|Satellaview': wp('Satellaview.jpg', '0e'),
  'jaguar|Jaguar CD': wp('Atari-Jaguar-CD-wController.jpg', '2a'),
  'saturn|3D Control Pad': wp('Sega-Saturn-3D-Controller.jpg', 'b8'),
  'ps1|Memory Card': wp('PSX-Memory-Card.png', 'ee'),
  'ps1|PocketStation': wp('Sony-PocketStation.jpg', 'cc'),
  'n64|Controller Pak': wp('Nintendo-64-Controller-Pak.jpg', '9c'),
  'n64|Rumble Pak': wp('Nintendo-64-Rumble-Pak.jpg', '07'),
  'n64|Expansion Pak': wp('Nintendo-64-Memory-Expansion-Pak.jpg', '47'),
  'n64|64DD': wp('64DD-Bare.jpg', '51'),
  'dc|VMU': wp('Sega-Dreamcast-VMU.png', '98'),
  'dc|Jump Pack': wp('Dreamcast-Jump-Pack.jpg', 'f6'),
  'ps2|DualShock 2': wp('DualShock 2.jpg', '7f'),
  'ps2|Network Adaptor': wp('Sony-PlayStation-2-Network-Adaptor-Front.jpg', 'c2'),
  'ps2|EyeToy': wp('PS2-Eyetoy.jpg', '8e'),
  'gba|Wireless Adapter': wp('Game-Boy-Advance-Wireless-Adapter.jpg', '16'),
  'gc|WaveBird': wp('Nintendo-GameCube-Wavebird-Silver.jpg', '91'),
  'gc|Game Boy Player': wp('GameCube-Game-Boy-Player.jpg', '50'),
  'wii|MotionPlus': wp('Wiimote-with-Motionplus-Attach.jpg', '5c'),
  'xbox|Controller S': wp('Xbox-Controller-S-BR.jpg', '66'),
  'x360|Wireless Controller': wp('Xbox-360-Controller-Black.png', '60'),
  'x360|HD DVD Drive': wp('Microsoft-Xbox-360-HD-DVD-Drive-Front.jpg', 'ed'),
  'switch|Pro Controller': wp('Nintendo-Switch-Pro-Controller-FL.jpg', 'd5'),
  'switch|Joy-Con': wp('Nintendo-Switch-JoyCon-Grip-FL.jpg', '9c'),
  'wiiu|Wii U Pro Controller': wp('Nintendo-Wii-U-Pro-Controller-Black.jpg', '74'),
  'ps2|PS2 Slim (SCPH-90000)': wp('PS2-slim-console.png', '29'),
  'ps3|Slim': wp('PS3-slim-console.png', '40'),
  'ps3|Super Slim': wp('Sony-PlayStation-PS3-SuperSlim-Console-FL.jpg', '9d'),
  'ps4|Pro': wp('Sony-PlayStation4-Pro-Console-FL.png', '86'),
  'xone|Xbox One X': wp('Microsoft-Xbox-One-X-Console-01.jpg', '49'),
  '3ds|3DS XL': wp('Nintendo-3DS-XL-angled.png', 'f0'),
  '3ds|2DS': wp('Nintendo-2DS-angle.jpg', '14'),
  'gba|Game Boy Advance SP': wp('Gameboy-Advance-SP-Mk2.jpg', '2d'),
  'psp|PSP Go': wp('PSP-Go-FL-Open.png', '14'),
  'vita|PlayStation TV': wp('PlayStation-TV-FL.jpg', 'c7'),
  'vita|PCH-2000': wp('PlayStation-Vita-2001-FL.jpg', 'c1'),
  'ps1|PS one': wp('Sony-PSone-Console-FL.png', '2b'),
  'ps1|SCPH-1000': wp('PlayStation-SCPH-1000-with-Controller.jpg', '60'),
  'a5200|4-port': wp('Atari-5200-4-Port-Console-FL.jpg', '06'),
  'a2600|Atari 2600 Jr.': wp('Atari-2600-Jr-Console-01.jpg', 'a8'),
  'a2600|Darth Vader': wp('Atari-2600-Vader-FL.jpg', '0f'),
  'a2600|Чотири перемикачі': wp('Atari-2600-Four-Switch-Black-Console-01.jpg', '74'),
  'a2600|«Heavy Sixer»': wp('Atari-2600-Six-Switch-Console-01.jpg', 'a6'),
  'intv|Intellivision II': wp('Intellivision-II-Console-Set.jpg', '34')
  // власне фото: ps1: 'img/ps1.webp' або { src: 'img/ps1.webp', credit: 'Автор / ліцензія', url: 'https://…' }
};

/* Поля консолі:
   short — коротка назва для вузла, aka — інші назви для пошуку, hybrid — гібрид (ширший блок),
   price — орієнтовна ціна на старті, variants — [назва, рік, примітка], ebay — запит для eBay. */
const CONSOLES = [
  { id: 'odyssey', name: 'Magnavox Odyssey', short: 'Odyssey', company: 'Magnavox', lane: 'other', year: 1972, month: 9, type: 'home', gen: 1,
    aka: ['Одіссей'], price: '$99,95 (США)',
    desc: 'Перша комерційна домашня ігрова консоль. Працювала без процесора, а змінні картки перемикали її схеми.',
    variants: [['Odyssey 100', '1975', 'спрощена, лише ігри типу Pong'], ['Odyssey 200', '1975', 'два гравці та рахунок на екрані']] },
  { id: 'fairchild', name: 'Fairchild Channel F', short: 'Channel F', company: 'Fairchild', lane: 'other', year: 1976, month: 11, type: 'home', gen: 2,
    price: '$169,95 (США)',
    desc: 'Перша консоль зі змінними картриджами на основі мікропроцесора.' },
  { id: 'a2600', name: 'Atari 2600', company: 'Atari', lane: 'atari', year: 1977, month: 9, type: 'home', gen: 2,
    aka: ['VCS', 'Атарі'], price: '$199 (США)',
    desc: 'Зробила картриджні консолі масовими. Ринок домашніх консолей у США обвалився у 1983 році.',
    variants: [['«Heavy Sixer»', '1977', 'шість перемикачів, дерев’яна накладка'], ['Чотири перемикачі', '1980', 'спрощена версія'], ['Darth Vader', '1982', 'повністю чорний корпус'], ['Atari 2600 Jr.', '1986', 'компактна, чорна']] },
  { id: 'intv', name: 'Intellivision', company: 'Mattel', lane: 'other', year: 1980, month: 1, type: 'home', gen: 2,
    price: '$299 (США)',
    desc: 'Головний конкурент Atari 2600: краща графіка та контролери з диском.',
    variants: [['Intellivision II', '1982', 'компактна, зі знімними контролерами'], ['Intellivision Flashback', '2014', 'ретро-консоль із вбудованими іграми']] },
  { id: 'gw', name: 'Game & Watch', short: 'Game & Watch', company: 'Nintendo', lane: 'ninh', year: 1980, month: 4, type: 'handheld', gen: 2,
    price: '≈ $15–60 залежно від моделі',
    desc: 'Серія кишенькових LCD-ігор Ґумпея Йокої. Тут з’явилася хрестовина (D-pad), яка стала стандартом.',
    variants: [['Silver (Ball)', '1980', 'перша модель серії'], ['Multi Screen', '1982', 'два екрани, розкладний корпус (Donkey Kong)'], ['Game & Watch: Super Mario Bros.', '2020', 'ювілейна версія']] },
  { id: 'colecovision', name: 'ColecoVision', company: 'Coleco', lane: 'other', year: 1982, month: 8, type: 'home', gen: 2,
    price: '$175 (США)',
    desc: 'Портувала аркадні хіти ближче до оригіналу. Через модуль розширення запускала картриджі Atari 2600.',
    variants: [['ADAM', '1983', 'комп’ютерна версія з клавіатурою та принтером']] },
  { id: 'a5200', name: 'Atari 5200', company: 'Atari', lane: 'atari', year: 1982, month: 11, type: 'home', gen: 2,
    price: '≈ $270 (США)',
    desc: 'Наступник 2600 на архітектурі комп’ютерів Atari. З адаптером запускала ігри 2600.',
    variants: [['4-port', '1982', 'чотири порти для контролерів'], ['2-port', '1983', 'спрощена, два порти']] },
  { id: 'famicom', name: 'Famicom / NES', short: 'Famicom / NES', company: 'Nintendo', lane: 'nin', year: 1983, month: 7, type: 'home', gen: 3,
    aka: ['NES', 'Nintendo Entertainment System', 'Денді', 'Нінтендо'], price: 'Famicom ¥14 800 · NES ≈ $180 (США)', ebay: 'NES console',
    desc: 'Відновила ринок після краху 1983 року й запровадила ліцензування сторонніх розробників.',
    variants: [['Famicom (HVC-001)', '1983', 'Японія, червоно-біла, дротові контролери'], ['NES (front-loader)', '1985', 'Північна Америка'], ['NES-101 (top-loader)', '1993', 'компактна «New-Style»'], ['Classic Edition', '2016', 'міні-консоль із 30 іграми']] },
  { id: 'sg1000', name: 'Sega SG-1000', short: 'SG-1000', company: 'Sega', lane: 'sega', year: 1983, month: 7, type: 'home', gen: 3,
    price: '¥15 000 (Японія)',
    desc: 'Перша консоль Sega. Вийшла в Японії в той самий день, що й Famicom.',
    variants: [['SC-3000', '1983', 'комп’ютер на базі SG-1000'], ['SG-1000 II', '1984', 'оновлена, зі знімними контролерами']] },
  { id: 'sms', name: 'Master System / Mark III', short: 'Master System', company: 'Sega', lane: 'sega', year: 1985, month: 10, type: 'home', gen: 3,
    aka: ['Mark III', 'Сега'], price: '≈ $150–200 (США)',
    desc: 'Конкурент NES. Особливо успішна в Європі та Бразилії.',
    variants: [['Mark III', '1985', 'Японія'], ['Master System', '1986', 'Північна Америка'], ['Master System II', '1990', 'здешевлена, без слота для карток']] },
  { id: 'a7800', name: 'Atari 7800', company: 'Atari', lane: 'atari', year: 1986, month: 5, type: 'home', gen: 3,
    price: '$140 (США)',
    desc: 'Сумісна з 2600 без адаптерів. Вийшла пізно й не змогла наздогнати NES.',
    variants: [['7800 (обмежений випуск)', '1984', 'перший запуск до продажу Atari'], ['7800 ProSystem', '1986', 'основний випуск']] },
  { id: 'tg16', icon: 'nec', name: 'TurboGrafx-16 / PC Engine', short: 'TurboGrafx-16', company: 'NEC / Hudson', lane: 'other', year: 1987, month: 10, type: 'home', gen: 4,
    aka: ['PC Engine'], price: '$199 (США)',
    desc: 'Перша консоль з CD-ROM-приставкою (1988). В Японії була серйозним конкурентом Famicom.',
    variants: [['PC Engine', '1987', 'Японія, компактна біла'], ['PC Engine Duo', '1991', 'вбудований CD-ROM'], ['PC Engine GT / TurboExpress', '1990', 'портативна версія']] },
  { id: 'genesis', name: 'Mega Drive / Genesis', short: 'Mega Drive / Genesis', company: 'Sega', lane: 'sega', year: 1988, month: 10, type: 'home', gen: 4,
    aka: ['Genesis', 'Мегадрайв', 'Сега'], price: '$189 (США)',
    desc: 'Перша масова 16-бітна консоль. Агресивний маркетинг проти SNES у США.',
    variants: [['Mega Drive', '1988', 'Японія'], ['Genesis', '1989', 'США'], ['Genesis Model 2', '1993', 'компактна'], ['Genesis Nomad', '1995', 'портативна версія (США)'], ['Mega Drive Mini', '2019', 'міні-консоль']] },
  { id: 'gb', icon: 'mdi-nintendo-game-boy', name: 'Game Boy', company: 'Nintendo', lane: 'ninh', year: 1989, month: 4, type: 'handheld', gen: 4,
    aka: ['Gameboy', 'Геймбой'], price: '$89,99 (США)',
    desc: 'Монохромний екран, але тривала робота від батарей. У США продавалася разом із Tetris.',
    variants: [['Game Boy (DMG-01)', '1989', 'оригінал'], ['Game Boy Pocket', '1996', 'менша й легша'], ['Game Boy Light', '1998', 'лише Японія, з підсвіткою']] },
  { id: 'lynx', name: 'Atari Lynx', company: 'Atari', lane: 'atari', year: 1989, month: 9, type: 'handheld', gen: 4,
    price: '$189,95 (США)',
    desc: 'Перша портативна консоль із кольоровим екраном і підсвічуванням.',
    variants: [['Lynx I', '1989', 'оригінал'], ['Lynx II', '1991', 'менша й економніша']] },
  { id: 'neogeo', name: 'Neo Geo AES', short: 'Neo Geo', company: 'SNK', lane: 'other', year: 1990, month: 4, type: 'home', gen: 4,
    price: '$649,99 (США)',
    desc: 'Домашня версія аркадної плати MVS. Дуже дорога, але з аркадною якістю графіки.',
    variants: [['MVS', '1990', 'аркадна плата'], ['Neo Geo CD', '1994', 'дискова версія']] },
  { id: 'gg', name: 'Game Gear', company: 'Sega', lane: 'sega', year: 1990, month: 10, type: 'handheld', gen: 4,
    price: '$149,99 (США)',
    desc: 'Кольоровий екран, але висока витрата батарей. Побудована на архітектурі Master System.',
    variants: [['Game Gear Micro', '2020', 'мініатюрна версія (Японія)']] },
  { id: 'snes', name: 'Super Famicom / SNES', short: 'SFC / SNES', company: 'Nintendo', lane: 'nin', year: 1990, month: 11, type: 'home', gen: 4,
    aka: ['SNES', 'Super Nintendo', 'Super NES'], price: '$199 (США)', ebay: 'SNES console',
    desc: 'Режим 7 і потужна бібліотека ігор. Спочатку розроблялася разом із Sony з CD-приставкою.',
    variants: [['Super Famicom', '1990', 'Японія, кольорові кнопки'], ['SNES', '1991', 'США, фіолетові кнопки'], ['SNES Jr. / SFC Jr.', '1997', 'компактна'], ['SNES Classic Edition', '2017', 'міні-консоль із 21 грою']] },
  { id: '3do', name: '3DO Interactive Multiplayer', short: '3DO', company: '3DO Company', lane: 'other', year: 1993, month: 10, type: 'home', gen: 5,
    price: '$699,99 (США)',
    desc: 'Ліцензована платформа: різні виробники випускали власні версії. Висока ціна (близько $700).',
    variants: [['Panasonic FZ-1', '1993', 'перша модель'], ['Panasonic FZ-10', '1994', 'компактна версія']] },
  { id: 'jaguar', name: 'Atari Jaguar', company: 'Atari', lane: 'atari', year: 1993, month: 11, type: 'home', gen: 5,
    price: '$249,99 (США)',
    desc: 'Остання консоль Atari. Рекламувалася як 64-бітна.' },
  { id: 'saturn', name: 'Sega Saturn', company: 'Sega', lane: 'sega', year: 1994, month: 11, type: 'home', gen: 5,
    aka: ['Сатурн', 'Сега'], price: '$399 (США) · ¥44 800 (Японія)',
    desc: 'Багатопроцесорна архітектура ускладнювала розробку. Сильна в Японії.',
    variants: [['Saturn (Model 1)', '1994', 'оригінал'], ['Hi-Saturn / V-Saturn', '1995', 'версії від Hitachi та JVC (Японія)'], ['Saturn Model 2', '1996', 'здешевлена']] },
  { id: 'ps1', icon: 'playstation', name: 'PlayStation', short: 'PlayStation', company: 'Sony', lane: 'sony', year: 1994, month: 12, type: 'home', gen: 5,
    aka: ['PS1', 'PSX', 'PS one', 'Плейстейшн', 'Сони'], price: '$299 (США) · ¥39 800 (Японія)', ebay: 'PlayStation 1 console',
    desc: 'Перехід на CD-диски в масовому сегменті. Зробила Sony лідером ринку.',
    variants: [['SCPH-1000', '1994', 'перша модель (Японія)'], ['Net Yaroze', '1996', 'для розробників-любителів'], ['PS one', '2000', 'компактна'], ['PlayStation Classic', '2018', 'міні-консоль із 20 іграми']] },
  { id: 'vb', name: 'Virtual Boy', company: 'Nintendo', lane: 'nin', year: 1995, month: 7, type: 'home', gen: 5,
    price: '$179,95 (США)',
    desc: 'Стереоскопічна консоль із червоним дисплеєм. Комерційний провал, знята з продажу за рік.' },
  { id: 'n64', name: 'Nintendo 64', short: 'Nintendo 64', company: 'Nintendo', lane: 'nin', year: 1996, month: 6, type: 'home', gen: 5,
    aka: ['N64', 'Нінтендо'], price: '$199,99 (США)',
    desc: 'Картриджі в епоху CD, чотири порти для геймпадів та аналоговий стік.',
    variants: [['Nintendo 64', '1996', 'оригінал'], ['Funtastic Series', '1999', 'кольорові напівпрозорі корпуси']] },
  { id: 'gbc', icon: 'mdi-nintendo-game-boy', name: 'Game Boy Color', company: 'Nintendo', lane: 'ninh', year: 1998, month: 10, type: 'handheld', gen: 5,
    aka: ['GBC'], price: '$69,95 (США)',
    desc: 'Кольорова версія Game Boy зі зворотною сумісністю.',
    variants: [['Звичайні кольори', '1998', 'Berry, Grape, Kiwi, Dandelion, Teal'], ['Спеціальні видання', '1999', 'Pokémon, Pikachu, Toy Story тощо']] },
  { id: 'dc', name: 'Dreamcast', company: 'Sega', lane: 'sega', year: 1998, month: 11, type: 'home', gen: 6,
    aka: ['Дрімкаст', 'Сега'], price: '$199 (США)',
    desc: 'Остання консоль Sega. Перша з вбудованим модемом для онлайн-ігор.',
    variants: [['Dreamcast', '1998', 'Японія'], ['Dreamcast', '1999', 'США та Європа']] },
  { id: 'ps2', icon: 'playstation2', name: 'PlayStation 2', short: 'PlayStation 2', company: 'Sony', lane: 'sony', year: 2000, month: 3, type: 'home', gen: 6,
    aka: ['PS2', 'Плейстейшн 2'], price: '$299 (США) · ¥39 800 (Японія)',
    desc: 'Найпродаваніша консоль в історії (понад 150 млн). Відтворювала DVD.',
    variants: [['Original («Fat»)', '2000', 'оригінал'], ['PSX (DVR)', '2003', 'записувач DVD, Японія'], ['Slimline', '2004', 'тонка модель'], ['PS2 Slim (SCPH-90000)', '2007', 'остання ревізія']] },
  { id: 'gba', name: 'Game Boy Advance', short: 'Game Boy Advance', company: 'Nintendo', lane: 'ninh', year: 2001, month: 3, type: 'handheld', gen: 6,
    aka: ['GBA'], price: '$99,99 (США)',
    desc: '32-бітна портативна консоль, сумісна з Game Boy і Game Boy Color.',
    variants: [['Game Boy Advance', '2001', 'оригінал'], ['Game Boy Advance SP', '2003', 'розкладна, з підсвіткою'], ['Game Boy Micro', '2005', 'мініатюрна, без сумісності з GB/GBC']] },
  { id: 'gc', name: 'GameCube', company: 'Nintendo', lane: 'nin', year: 2001, month: 9, type: 'home', gen: 6,
    aka: ['GC', 'Геймкьюб'], price: '$199 (США)',
    desc: 'Компактна консоль на міні-дисках з акцентом на ігри Nintendo.',
    variants: [['GameCube', '2001', 'оригінал'], ['Panasonic Q', '2001', 'гібрид із DVD-програвачем (Японія)']] },
  { id: 'xbox', icon: 'mdi-microsoft-xbox', name: 'Xbox', company: 'Microsoft', lane: 'ms', year: 2001, month: 11, type: 'home', gen: 6,
    aka: ['Original Xbox', 'Ікс-бокс', 'Майкрософт'], price: '$299 (США)',
    desc: 'Перша консоль Microsoft: жорсткий диск і Xbox Live (з 2002 року).',
    variants: [['Xbox', '2001', 'оригінал із 8 ГБ жорстким диском'], ['Лімітовані видання', '2004', 'Halo 2 та інші']] },
  { id: 'ds', name: 'Nintendo DS', short: 'Nintendo DS', company: 'Nintendo', lane: 'ninh', year: 2004, month: 11, type: 'handheld', gen: 7,
    aka: ['NDS'], price: '$149,99 (США)',
    desc: 'Два екрани й сенсорний екран. Одна з найуспішніших портативних консолей.',
    variants: [['Nintendo DS', '2004', 'оригінал'], ['DS Lite', '2006', 'компактна'], ['DSi', '2008', 'камери та DSiWare'], ['DSi XL', '2009', 'більші екрани']] },
  { id: 'psp', icon: 'playstationportable', name: 'PlayStation Portable', short: 'PSP', company: 'Sony', lane: 'sonyh', year: 2004, month: 12, type: 'handheld', gen: 7,
    aka: ['PSP'], price: '$249,99 (США)',
    desc: 'Мультимедійна портативна консоль на дисках UMD.',
    variants: [['PSP-1000', '2004', 'оригінал'], ['PSP-2000 Slim & Lite', '2007', 'тонша'], ['PSP-3000', '2008', 'кращий екран'], ['PSP Go', '2009', 'без UMD, висувна'], ['PSP-E1000', '2011', 'бюджетна, без Wi-Fi']] },
  { id: 'x360', icon: 'mdi-microsoft-xbox', name: 'Xbox 360', company: 'Microsoft', lane: 'ms', year: 2005, month: 11, type: 'home', gen: 7,
    aka: ['X360', 'Ікс-бокс'], price: '$299 (Core) / $399 (Premium)',
    desc: 'Початок епохи HD-консолей і Xbox Live Arcade.',
    variants: [['Core / Premium', '2005', 'оригінальні версії'], ['Elite', '2007', 'HDMI та 120 ГБ'], ['Xbox 360 S', '2010', 'компактна, вбудований Wi-Fi'], ['Xbox 360 E', '2013', 'остаточний редизайн']] },
  { id: 'ps3', icon: 'playstation3', name: 'PlayStation 3', short: 'PlayStation 3', company: 'Sony', lane: 'sony', year: 2006, month: 11, type: 'home', gen: 7,
    aka: ['PS3', 'Плейстейшн 3'], price: '$499 / $599 (США)',
    desc: 'Blu-ray і процесор Cell. Дорога на старті й складна для розробки.',
    variants: [['«Fat» 20/60 ГБ', '2006', 'ранні моделі запускають ігри PS2'], ['Slim', '2009', 'без сумісності з PS2'], ['Super Slim', '2012', 'найкомпактніша']] },
  { id: 'wii', icon: 'mdi-nintendo-wii', name: 'Wii', company: 'Nintendo', lane: 'nin', year: 2006, month: 11, type: 'home', gen: 7,
    aka: ['Вії', 'Нінтендо'], price: '$249,99 (США)',
    desc: 'Рухове керування Wii Remote відкрило ринок казуальним гравцям.',
    variants: [['Wii', '2006', 'оригінал, порти GameCube'], ['Wii Family Edition', '2011', 'без портів GameCube'], ['Wii Mini', '2013', 'компактна, без Wi-Fi']] },
  { id: '3ds', name: 'Nintendo 3DS', short: 'Nintendo 3DS', company: 'Nintendo', lane: 'ninh', year: 2011, month: 2, type: 'handheld', gen: 8,
    aka: ['3DS'], price: '$249,99 (США)',
    desc: 'Стереоскопічне 3D без окулярів і зворотна сумісність із DS.',
    variants: [['Nintendo 3DS', '2011', 'оригінал'], ['3DS XL', '2012', 'більші екрани'], ['2DS', '2013', 'без 3D, плоский корпус'], ['New 3DS / New 3DS XL', '2014', 'другий стік, швидший процесор'], ['New 2DS XL', '2017', 'розкладна, без 3D']] },
  { id: 'vita', icon: 'playstationvita', name: 'PlayStation Vita', short: 'PS Vita', company: 'Sony', lane: 'sonyh', year: 2011, month: 12, type: 'handheld', gen: 8,
    aka: ['PS Vita', 'Віта'], price: '$249,99 (Wi-Fi) / $299,99 (3G)',
    desc: 'Потужна портативна консоль із OLED-екраном (перша модель) і сенсорною панеллю ззаду.',
    variants: [['PCH-1000', '2011', 'OLED-екран'], ['PCH-2000', '2013', 'тонша, LCD-екран'], ['PlayStation TV', '2013', 'мікроконсоль для телевізора']] },
  { id: 'wiiu', icon: 'mdi-nintendo-wiiu', name: 'Wii U', company: 'Nintendo', lane: 'nin', year: 2012, month: 11, type: 'home', gen: 8,
    aka: ['Вії Ю'], price: '$299 / $349 (США)',
    desc: 'Планшетний контролер GamePad. Запускала ігри Wii.',
    variants: [['Basic', '2012', '8 ГБ, біла'], ['Deluxe / Premium', '2012', '32 ГБ, чорна']] },
  { id: 'ps4', icon: 'playstation4', name: 'PlayStation 4', short: 'PlayStation 4', company: 'Sony', lane: 'sony', year: 2013, month: 11, type: 'home', gen: 8,
    aka: ['PS4', 'Плейстейшн 4'], price: '$399 (США)',
    desc: 'Консоль на архітектурі x86, лідер свого покоління.',
    variants: [['Original', '2013', 'оригінал'], ['Slim', '2016', 'тонша'], ['Pro', '2016', 'підтримка 4K']] },
  { id: 'xone', icon: 'mdi-microsoft-xbox', name: 'Xbox One', company: 'Microsoft', lane: 'ms', year: 2013, month: 11, type: 'home', gen: 8,
    aka: ['XB1', 'Ікс-бокс'], price: '$499 (США, з Kinect)',
    desc: 'Вийшла разом із Kinect. Пізніше акцент змістився на Game Pass і зворотну сумісність.',
    variants: [['Xbox One', '2013', 'оригінал із Kinect'], ['Xbox One S', '2016', 'компактна, 4K-відео'], ['Xbox One X', '2017', 'найпотужніша, нативний 4K']] },
  { id: 'steammachine', icon: 'steam', name: 'Steam Machines', short: 'Steam Machines', company: 'Valve', lane: 'valve', year: 2015, month: 11, type: 'home', gen: 8,
    price: '≈ $449 і вище залежно від виробника',
    desc: 'Лінійка ПК-консолей від різних виробників на SteamOS. Комерційно не вдалася, але підготувала ґрунт для Steam Deck.',
    variants: [['Alienware Steam Machine', '2015', 'від $449']] },
  { id: 'switch', icon: 'mdi-nintendo-switch', name: 'Nintendo Switch', short: 'Nintendo Switch', company: 'Nintendo', lane: 'nin', year: 2017, month: 3, type: 'hybrid', hybrid: true, gen: 8,
    aka: ['Свіч', 'Нінтендо'], price: '$299,99 (США)',
    desc: 'Гібрид: домашня і портативна консоль в одному корпусі.',
    variants: [['Nintendo Switch', '2017', 'оригінал'], ['Switch (нова батарея)', '2019', 'довший час роботи'], ['Switch Lite', '2019', 'лише портативна'], ['Switch OLED', '2021', 'OLED-екран']] },
  { id: 'xsx', icon: 'mdi-microsoft-xbox', name: 'Xbox Series X|S', short: 'Xbox Series X|S', company: 'Microsoft', lane: 'ms', year: 2020, month: 11, type: 'home', gen: 9,
    aka: ['Series X', 'Series S', 'Ікс-бокс'], price: '$499 (X) / $299 (S)',
    desc: 'Потужна «X» і дешевша «S». Широка зворотна сумісність із попередніми Xbox.',
    variants: [['Series X', '2020', 'з дисководом'], ['Series S', '2020', 'цифрова, без диска']] },
  { id: 'ps5', icon: 'playstation5', name: 'PlayStation 5', short: 'PlayStation 5', company: 'Sony', lane: 'sony', year: 2020, month: 11, type: 'home', gen: 9,
    aka: ['PS5', 'Плейстейшн 5'], price: '$499 / $399 Digital (США)',
    desc: 'SSD, швидке завантаження та контролер DualSense.',
    variants: [['Standard', '2020', 'з дисководом'], ['Digital Edition', '2020', 'без дисковода'], ['PS5 Slim', '2023', 'тонша, знімний дисковод'], ['PS5 Pro', '2024', 'потужніша, $699,99']] },
  { id: 'steamdeck', icon: 'steamdeck', name: 'Steam Deck', company: 'Valve', lane: 'valve', year: 2022, month: 2, type: 'handheld', gen: 9,
    price: '$399 / $529 / $649 (США)',
    desc: 'Портативний ПК від Valve на SteamOS із доступом до бібліотеки Steam.',
    variants: [['Steam Deck (LCD)', '2022', '64, 256 та 512 ГБ'], ['Steam Deck OLED', '2023', 'OLED-екран, більша батарея']] },
  { id: 'rog', icon: 'asus', name: 'ASUS ROG Ally', short: 'ROG Ally', company: 'ASUS', lane: 'pc', year: 2023, month: 6, type: 'handheld', gen: 9,
    price: '$699,99 (США)',
    desc: 'Портативний ПК на Windows із процесором AMD Ryzen Z1.',
    variants: [['ROG Ally (Z1 Extreme)', '2023', 'оригінал'], ['ROG Ally (Z1)', '2024', 'бюджетна'], ['ROG Ally X', '2024', 'більша батарея, $799,99']] },
  { id: 'legion', icon: 'lenovo', name: 'Lenovo Legion Go', short: 'Legion Go', company: 'Lenovo', lane: 'pc', year: 2023, month: 10, type: 'handheld', gen: 9,
    price: '$699,99 (США)',
    desc: 'Портативний ПК на Windows зі знімними контролерами та великим екраном.',
    variants: [['Legion Go', '2023', 'знімні контролери'], ['Legion Go S', '2025', 'компактніша, Windows або SteamOS']] },
  { id: 'claw', icon: 'msi', name: 'MSI Claw', company: 'MSI', lane: 'pc', year: 2024, month: 3, type: 'handheld', gen: 9,
    price: '≈ $700–800 (США)',
    desc: 'Портативний ПК на Windows із процесором Intel Core Ultra.',
    variants: [['Claw A1M', '2024', 'Intel Core Ultra'], ['Claw 8 AI+', '2025', 'більший екран, Intel Lunar Lake']] },
  { id: 'switch2', icon: 'mdi-nintendo-switch', name: 'Nintendo Switch 2', short: 'Nintendo Switch 2', company: 'Nintendo', lane: 'nin', year: 2025, month: 6, type: 'hybrid', hybrid: true, gen: 9,
    aka: ['Свіч 2', 'Нінтендо'], price: '$449,99 (США)',
    desc: 'Наступник Switch із більшим екраном. Підтримує ігри першої Switch.',
    variants: [['Standard', '2025', 'сама консоль'], ['Mario Kart World Bundle', '2025', 'з грою, $499,99']] },

  /* Окремі аксесуари: type 'accessory'; поле works — з якими консолями працюють (від нього малюється лінія «Працює з») */
  { id: 'psmove', icon: 'playstation', name: 'PlayStation Move', short: 'PS Move', company: 'Sony', lane: 'sonya', year: 2010, month: 9, type: 'accessory', gen: 7,
    works: ['ps3', 'ps4'], price: '≈ $100 (США, набір)',
    desc: 'Рухові контролери з камерою PlayStation Eye. Працюють із PS3 і PS4.' },
  { id: 'kinect', name: 'Kinect', company: 'Microsoft', lane: 'msa', year: 2010, month: 11, type: 'accessory', gen: 7,
    works: ['x360', 'xone'], price: '$149,99 (США)',
    desc: 'Сенсор руху й голосу. Окрема модель для Xbox 360 (2010) та нова версія для Xbox One (2013).' },
  { id: 'psvr', icon: 'playstation', name: 'PlayStation VR', short: 'PS VR', company: 'Sony', lane: 'sonya', year: 2016, month: 10, type: 'accessory', gen: 8,
    works: ['ps4', 'ps5'], price: '$399,99 (США)',
    desc: 'Шолом віртуальної реальності для PS4. На PS5 працює через адаптер; наступник PS VR2 (2023) — аксесуар PS5.' },
  { id: 'steamlink', icon: 'steam', name: 'Steam Link', company: 'Valve', lane: 'valvea', year: 2015, month: 11, type: 'accessory', gen: 8,
    works: ['steammachine'], price: '$49,99 (США)',
    desc: 'Маленька коробка, що стримить ігри з ПК на телевізор. Незалежна від Steam Machines, але вийшла разом із ними.' },
  { id: 'steamcontroller', icon: 'steam', name: 'Steam Controller', short: 'Steam Controller', company: 'Valve', lane: 'valvea', year: 2015, month: 11, type: 'accessory', gen: 8,
    works: ['steammachine', 'steamdeck'], price: '$49,99 (США)',
    desc: 'Контролер із двома сенсорними трекпадами. Працює з будь-яким ПК, Steam Machines і Steam Deck.' }
];

/* Аксесуари, що «належать» консолі (показуються в піддереві): [назва, рік, примітка] */
const ACC = {
  a2600: [['Joystick CX40', '1977', 'стандартний джойстик'], ['Paddle-контролери', '1977', 'для ігор типу Pong']],
  intv: [['Intellivoice', '1982', 'модуль синтезу мовлення'], ['ECS', '1983', 'комп’ютерний модуль із клавіатурою']],
  colecovision: [['Expansion Module #1', '1982', 'запускає картриджі Atari 2600']],
  famicom: [['Famicom Disk System', '1986', 'дисковод до Famicom'], ['Zapper', '1985', 'світловий пістолет'], ['R.O.B.', '1985', 'робот-помічник (NES)'], ['Power Glove', '1989', 'рукавичка-контролер (Mattel)']],
  sms: [['Light Phaser', '1986', 'світловий пістолет'], ['3-D Glasses', '1987', 'стереоокуляри']],
  tg16: [['CD-ROM² / TurboGrafx-CD', '1988', 'CD-приставка (Японія 1988, США 1989)']],
  genesis: [['Power Base Converter', '1989', 'запуск картриджів Master System'], ['Sega CD / Mega-CD', '1991', 'CD-приставка'], ['Menacer', '1992', 'світловий пістолет'], ['32X', '1994', 'розширення до 32 біт']],
  gb: [['Super Game Boy', '1994', 'адаптер для SNES'], ['Game Boy Camera', '1998', 'камера-картридж'], ['Game Boy Printer', '1998', 'термопринтер']],
  snes: [['Super Scope', '1992', 'бездротовий світловий бластер'], ['SNES Mouse', '1992', 'миша'], ['Super Game Boy', '1994', 'запускає ігри Game Boy'], ['Satellaview', '1995', 'супутниковий модуль (Японія)']],
  jaguar: [['Jaguar CD', '1995', 'CD-приставка']],
  saturn: [['3D Control Pad', '1996', 'аналоговий контролер'], ['NetLink', '1996', 'модем']],
  ps1: [['Memory Card', '1994', 'карта пам’яті'], ['DualShock', '1997', 'контролер із вібрацією та аналоговими стіками'], ['PocketStation', '1999', 'міні-консоль-карта пам’яті (Японія)']],
  n64: [['Controller Pak', '1996', 'карта пам’яті'], ['Rumble Pak', '1997', 'вібрація'], ['Expansion Pak', '1998', 'додаткова пам’ять'], ['64DD', '1999', 'дисковод (лише Японія)']],
  dc: [['VMU', '1998', 'карта пам’яті з екраном'], ['Jump Pack', '1999', 'вібрація']],
  ps2: [['DualShock 2', '2000', 'контролер'], ['Network Adaptor', '2001', 'вихід в інтернет'], ['EyeToy', '2003', 'камера']],
  gba: [['e-Reader', '2002', 'зчитувач карток'], ['Wireless Adapter', '2004', 'бездротовий зв’язок']],
  gc: [['WaveBird', '2002', 'бездротовий контролер'], ['Game Boy Player', '2003', 'запускає ігри GB/GBC/GBA на телевізорі']],
  xbox: [['Controller S', '2002', 'менший контролер'], ['DVD Movie Playback Kit', '2001', 'пульт і приймач для DVD']],
  ds: [['Wi-Fi USB Connector', '2005', 'підключення до інтернету через ПК']],
  x360: [['Wireless Controller', '2005', 'бездротовий контролер'], ['HD DVD Drive', '2006', 'зовнішній дисковод']],
  ps3: [['Sixaxis', '2006', 'бездротовий контролер'], ['DualShock 3', '2007', 'з вібрацією'], ['PlayStation Eye', '2007', 'камера']],
  wii: [['Wii Remote', '2006', 'рухомий контролер'], ['Nunchuk', '2006', 'додатковий контролер із стіком'], ['Balance Board', '2007', 'платформа-вага'], ['MotionPlus', '2009', 'точніше визначення руху']],
  '3ds': [['Circle Pad Pro', '2012', 'другий аналоговий стік'], ['NFC Reader/Writer', '2015', 'для amiibo']],
  vita: [['Memory Card', '2011', 'власна карта пам’яті']],
  wiiu: [['Wii U GamePad', '2012', 'планшетний контролер'], ['Wii U Pro Controller', '2012', 'класичний контролер']],
  ps4: [['DualShock 4', '2013', 'контролер із тачпадом'], ['PlayStation Camera', '2013', 'камера']],
  xone: [['Elite Controller', '2015', 'преміальний контролер'], ['Adaptive Controller', '2018', 'для гравців з обмеженою рухливістю']],
  switch: [['Joy-Con', '2017', 'знімні контролери'], ['Pro Controller', '2017', 'класичний контролер'], ['Nintendo Labo', '2018', 'картонні конструктори'], ['Ring-Con', '2019', 'для Ring Fit Adventure']],
  xsx: [['Elite Series 2', '2019', 'преміальний контролер'], ['Adaptive Controller', '2018', 'для гравців з обмеженою рухливістю']],
  ps5: [['DualSense', '2020', 'контролер з адаптивними тригерами'], ['Pulse 3D', '2020', 'бездротова гарнітура'], ['PlayStation VR2', '2023', 'шолом віртуальної реальності'], ['PlayStation Portal', '2023', 'віддалений програвач'], ['DualSense Edge', '2023', 'преміальний контролер']],
  steamdeck: [['Docking Station', '2022', 'док для телевізора']],
  switch2: [['Joy-Con 2', '2025', 'магнітні контролери'], ['Pro Controller', '2025', 'класичний контролер'], ['Camera', '2025', 'камера для чату']]
};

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
  ['wiiu', 'switch', 'Switch об’єднала домашню та портативну лінії Nintendo.'],
  ['3ds', 'switch', 'Switch об’єднала домашню та портативну лінії Nintendo.'],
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
  ['ps5', 'xsx'], ['switch', 'steamdeck'], ['steamdeck', 'rog'], ['steamdeck', 'legion'], ['steamdeck', 'claw'],
  ['rog', 'legion'], ['rog', 'claw'], ['legion', 'claw']
];

/* Рамки зворотної сумісності.
   members[0] — «джерело»: консоль, чиї ігри запускають решта учасників.
   media — тип носія, іконка якого стоїть у підписі:
   cd, dvd, bluray, umd, minidisc, cart (картридж), gbcart (картридж Game Boy), card (картка / міні-картридж).
   Рамка — прямокутник, тому між учасниками в колонках не має бути чужих консолей
   (це перевіряє test.js). Відступи рамок layout.js розраховує сам, щоб вкладені рамки не зливалися. */
const FRAMES = [
  { id: 'ps1', label: 'PS1', title: 'Ігри PS1', media: 'cd', color: '#818cf8', members: ['ps1', 'ps2', 'ps3', 'psp', 'vita'],
    notes: { psp: 'цифрові версії з PS Store', vita: 'цифрові версії з PS Store' } },
  { id: 'ps2', label: 'PS2', title: 'Ігри PS2', media: 'dvd', color: '#c084fc', members: ['ps2', 'ps3'],
    notes: { ps3: 'лише ранні моделі' } },
  { id: 'psp', label: 'PSP', title: 'Ігри PSP', media: 'umd', color: '#f472b6', members: ['psp', 'vita'],
    notes: { vita: 'лише цифрові ігри' } },
  { id: 'ps4', label: 'PS4', title: 'Ігри PS4', media: 'bluray', color: '#60a5fa', members: ['ps4', 'ps5'],
    notes: { ps5: 'майже всі ігри' } },
  { id: 'xbox', label: 'Xbox', title: 'Ігри Xbox', media: 'dvd', color: '#4ade80', members: ['xbox', 'x360', 'xone', 'xsx'],
    notes: { x360: 'вибрані ігри', xone: 'вибрані ігри', xsx: 'вибрані ігри' } },
  { id: 'x360', label: 'Xbox 360', title: 'Ігри Xbox 360', media: 'dvd', color: '#a3e635', members: ['x360', 'xone', 'xsx'],
    notes: { xone: 'вибрані ігри', xsx: 'вибрані ігри' } },
  { id: 'xone', label: 'Xbox One', title: 'Ігри Xbox One', media: 'bluray', color: '#2dd4bf', members: ['xone', 'xsx'], notes: {} },
  { id: 'gb', label: 'Game Boy', title: 'Ігри Game Boy', media: 'gbcart', color: '#fbbf24', members: ['gb', 'gbc', 'gba'], notes: {} },
  { id: 'gbc', label: 'GBC', title: 'Ігри Game Boy Color', media: 'gbcart', color: '#fb923c', members: ['gbc', 'gba'], notes: {} },
  { id: 'gba', label: 'GBA', title: 'Ігри Game Boy Advance', media: 'gbcart', color: '#f87171', members: ['gba', 'ds'],
    notes: { ds: 'лише DS і DS Lite (через слот для картриджів GBA)' } },
  { id: 'ds', label: 'DS', title: 'Ігри DS', media: 'card', color: '#e879f9', members: ['ds', '3ds'], notes: {} },
  { id: 'gc', label: 'GameCube', title: 'Ігри GameCube', media: 'minidisc', color: '#a78bfa', members: ['gc', 'wii'],
    notes: { wii: 'лише ранні моделі з портами GameCube' } },
  { id: 'wii', label: 'Wii', title: 'Ігри Wii', media: 'dvd', color: '#38bdf8', members: ['wii', 'wiiu'],
    notes: { wiiu: 'через режим Wii' } },
  { id: 'switch', label: 'Switch', title: 'Ігри Switch', media: 'card', color: '#fb7185', members: ['switch', 'switch2'], notes: {} },
  { id: 'atari', label: 'Atari 2600', title: 'Ігри Atari 2600', media: 'cart', color: '#f59e0b', members: ['a2600', 'a5200', 'a7800'],
    notes: { a5200: 'через адаптер' } },
  { id: 'sms', label: 'Master System', title: 'Ігри Master System', media: 'cart', color: '#22d3ee', members: ['sms', 'genesis', 'gg'],
    notes: { genesis: 'через Power Base Converter', gg: 'через Master Gear Converter' } },
  { id: 'sg', label: 'SG-1000', title: 'Ігри SG-1000', media: 'cart', color: '#94a3b8', members: ['sg1000', 'sms'],
    notes: { sms: 'лише японська Mark III' } }
];

/* Логотипи консолей з Wikimedia Commons (поряд із назвою в панелі). Це торгові марки їхніх власників;
   файли лише підключаються за посиланням, автор і ліцензія — на сторінці файлу.
   PlayStation, Sega, Atari, Steam Deck та інші мають іконки з simple-icons (поле icon). */
const LOGOS = {
  famicom: wm('NES logo.svg'), snes: wm('SNES logo.svg'), n64: wm('Nintendo 64 wordmark.svg'),
  gc: wm('Nintendo GameCube Official Logo.svg'), wii: wm('Wii.svg'), wiiu: wm('Nintendo Wii U.svg'),
  switch: wm('Nintendo Switch logo.svg'), gb: wm('Gameboy logo.svg'), ds: wm('Nintendo DS Logo.svg'),
  x360: wm('Xbox 360 logo.svg'), xone: wm('Xbox one logo.svg'), dc: wm('Dreamcast logo.svg'),
  steamdeck: wm('Steam Deck logo.svg'), genesis: wm('MegaDriveJPLogo.svg'),
  gba: wm('Game Boy Advance logo.svg'),
  gbc: wm('Game Boy Color logo.svg'),
  '3ds': wm('Nintendo 3DS logo.svg'),
  switch2: wm('Nintendo Switch 2 logo.svg'),
  saturn: wm('Sega Saturn USA logo.svg'),
  sms: wm('Master System Logo.svg'),
  gg: wm('Game gear us-jp logo.svg'),
  sg1000: wm('SG-1000 Logo.svg'),
  xbox: wm('Xbox logo (1999).svg'),
  xsx: wm('Xbox Series X logo.svg'),
  kinect: wm('Kinect logo.svg'),
  a2600: wm('Logo Atari 2600.svg'),
  a5200: wm('Atari 5200 logo.svg'),
  a7800: wm('Atari 7800 logo.svg'),
  lynx: wm('Atari Lynx logo.svg'),
  jaguar: wm('Atari Jaguar logo.svg'),
  neogeo: wm('Neo Geo logo.svg'),
  vb: wm('Virtualboy logo.svg'),
  '3do': wm('3DO Logo.svg'),
  odyssey: wm('Magnavox Odyssey Logo.svg'),
  colecovision: wm('COLECO VISION LOGO.svg'),
  gw: wm('Game and watch logo.svg'),
  rog: wm('ASUS ROG logo.svg')
};

/* Ринкові ціни (пілот). Джерело: PriceCharting (продані лоти eBay), USD, консоль без коробки (loose).
   loose — типова ціна, range — нижня–верхня межа недавніх продажів (без зламаних), date — найсвіжіший продаж.
   Пороги вигідності рахує app.js від loose: дуже вигідно ≤ 60 %, вигідно ≤ 85 %, нормально ≤ 125 %, далі задорого. */
const MARKET = {
  famicom: { loose: 116.51, range: [70, 170], date: '2026-12-16', src: 'https://www.pricecharting.com/game/nes/nintendo-nes-console', what: 'NES' },
  snes: { loose: 127.23, range: [45, 220], date: '2026-12-13', src: 'https://www.pricecharting.com/game/super-nintendo/super-nintendo-system', what: 'SNES' },
  n64: { loose: 83.99, range: [40, 120], date: '2026-12-17', src: 'https://www.pricecharting.com/game/nintendo-64/nintendo-64-system', what: 'Nintendo 64' },
  ps1: { loose: 62.49, range: [42, 125], date: '2026-12-16', src: 'https://www.pricecharting.com/game/playstation/playstation-system', what: 'PlayStation' },
  ps2: { loose: 123.90, range: [60, 215], date: '2026-12-14', src: 'https://www.pricecharting.com/game/playstation-2/playstation-2-system', what: 'PlayStation 2 (Fat)' },
  dc: { loose: 151.25, range: [60, 300], date: '2026-12-14', src: 'https://www.pricecharting.com/game/sega-dreamcast/sega-dreamcast-console', what: 'Dreamcast' },
  gc: { loose: 107.50, range: [80, 250], date: '2026-11-17', src: 'https://www.pricecharting.com/game/gamecube/indigo-gamecube-system', what: 'GameCube (Indigo)' },
  gb: { loose: 79.81, range: [70, 170], date: '2026-12-11', src: 'https://www.pricecharting.com/game/gameboy/original-gameboy-system', what: 'Game Boy (оригінал)' },
  wii: { loose: 54.81, range: [55, 160], date: '2026-12-14', src: 'https://www.pricecharting.com/game/wii/white-nintendo-wii-system', what: 'Wii (біла)' },
  x360: { loose: 72.44, range: [23, 115], date: '2026-11-11', src: 'https://www.pricecharting.com/game/xbox-360/xbox-360-console-60gb', what: 'Xbox 360 (60 ГБ)' },
  a2600: { loose: 59.47, range: [45, 99], date: '2026-02-03', src: 'https://www.pricecharting.com/game/atari-2600/atari-2600-system', what: 'Atari 2600' },
  genesis: { loose: 71.0, range: [37, 150], date: '2026-12-10', src: 'https://www.pricecharting.com/game/sega-genesis/sega-genesis-model-1-console', what: 'Genesis Model 1' },
  saturn: { loose: 177.0, range: [75, 274], date: '2026-12-11', src: 'https://www.pricecharting.com/game/sega-saturn/sega-saturn-console', what: 'Saturn' },
  gba: { loose: 81.73, range: [50, 145], date: '2026-11-29', src: 'https://www.pricecharting.com/game/gameboy-advance/indigo-gameboy-advance-system', what: 'GBA (Indigo)' },
  xbox: { loose: 90.0, range: [50, 234], date: '2026-10-09', src: 'https://www.pricecharting.com/game/xbox/xbox-system', what: 'Xbox' },
  ps4: { loose: 104.88, range: [64, 139], date: '2026-11-12', src: 'https://www.pricecharting.com/game/playstation-4/playstation-4-500gb-black-console', what: 'PS4 500 ГБ' },
  a5200: { loose: 69.04, range: [23.5, 170], date: '2026-07-07', src: 'https://www.pricecharting.com/game/atari-5200/atari-5200-system', what: 'Atari 5200' },
  a7800: { loose: 89.56, range: [29.99, 150], date: '2026-10-16', src: 'https://www.pricecharting.com/game/atari-7800/atari-7800-console', what: 'Atari 7800' },
  lynx: { loose: 180.01, range: [149.95, 500], date: '2026-04-23', src: 'https://www.pricecharting.com/game/atari-lynx/atari-lynx-console', what: 'Atari Lynx' },
  colecovision: { loose: 119.99, range: [49.99, 406], date: '2026-07-28', src: 'https://www.pricecharting.com/game/colecovision/colecovision-system', what: 'ColecoVision' },
  intv: { loose: 75.0, range: [27.67, 110.16], date: '2026-11-01', src: 'https://www.pricecharting.com/game/intellivision/intellivision-system', what: 'Intellivision' },
  gg: { loose: 62.03, range: [33.99, 149.94], date: '2026-12-05', src: 'https://www.pricecharting.com/game/sega-game-gear/sega-game-gear-handheld', what: 'Game Gear' },
  sms: { loose: 150.0, range: [69.99, 250], date: '2026-12-05', src: 'https://www.pricecharting.com/game/sega-master-system/sega-master-system-console', what: 'Master System' },
  tg16: { loose: 183.42, range: [120, 349.99], date: '2026-09-04', src: 'https://www.pricecharting.com/game/turbografx-16/turbografx-16-system', what: 'TurboGrafx-16' },
  '3do': { loose: 202.04, range: [100, 379.99], date: '2026-10-01', src: 'https://www.pricecharting.com/game/3do/panasonic-3do-fz-1', what: '3DO (Panasonic FZ-1)' },
  vb: { loose: 407.38, range: [162.5, 694.99], date: '2026-12-01', src: 'https://www.pricecharting.com/game/virtual-boy/virtual-boy-system', what: 'Virtual Boy' },
  jaguar: { loose: 499.99, range: [299.99, 600], date: '2026-11-16', src: 'https://www.pricecharting.com/game/jaguar/atari-jaguar-system', what: 'Jaguar' },
  neogeo: { loose: 983.73, range: [449, 1300], date: '2026-06-15', src: 'https://www.pricecharting.com/game/neo-geo-aes/neo-geo-system', what: 'Neo Geo AES' },
  gbc: { loose: 73.29, range: [50, 100], date: '2026-12-19', src: 'https://www.pricecharting.com/game/gameboy-color/game-boy-color-teal', what: 'Game Boy Color (Teal)' },
  psp: { loose: 72.06, range: [30, 100], date: '2026-12-18', src: 'https://www.pricecharting.com/game/psp/psp-1000-console-black', what: 'PSP-1000' },
  ps3: { loose: 259.99, range: [259.99, 340], date: '2026-12-14', src: 'https://www.pricecharting.com/game/playstation-3/playstation-3-system-60gb', what: 'PS3 60 ГБ (CECHA01)' },
  '3ds': { loose: 128.56, range: [97, 179.99], date: '2026-12-14', src: 'https://www.pricecharting.com/game/nintendo-3ds/nintendo-3ds-cosmo-black', what: '3DS (Cosmo Black)' },
  vita: { loose: 148.75, range: [101.37, 199.95], date: '2025-08-13', src: 'https://www.pricecharting.com/game/playstation-vita/playstation-vita-slim-console', what: 'PS Vita Slim' },
  wiiu: { loose: 149.95, range: [59.09, 325], date: '2026-12-14', src: 'https://www.pricecharting.com/game/wii-u/wii-u-console-deluxe-black-32gb', what: 'Wii U Deluxe 32 ГБ' },
  xone: { loose: 79.5, range: [40, 119.99], date: '2026-12-20', src: 'https://www.pricecharting.com/game/xbox-one/xbox-one-500-gb-black-console', what: 'Xbox One 500 ГБ' },
  xsx: { loose: 784.85, range: [650, 890], date: '2026-12-14', src: 'https://www.pricecharting.com/game/xbox-series-x/xbox-series-x-1tb-console', what: 'Xbox Series X 1 ТБ' },
  ps5: { loose: 560.41, range: [375, 800], date: '2026-12-12', src: 'https://www.pricecharting.com/game/playstation-5/playstation-5-console-disc-version', what: 'PS5 (з дисководом)' },
  odyssey: { loose: 57.34, range: [18.5, 135.99], date: '2026-08-29', src: 'https://www.pricecharting.com/game/magnavox-odyssey-2/magnavox-odyssey-2-console', what: 'Magnavox Odyssey 2' },
  switch: { loose: 147.48, range: [115, 280], date: '2026-12-13', src: 'https://www.pricecharting.com/game/nintendo-switch/nintendo-switch-with-gray-joy-con', what: 'Switch (v1, сірі Joy-Con)' },
  steamdeck: { loose: 502.98, range: [415, 550], date: '2026-09-25', src: 'https://www.pricecharting.com/game/pc-games/steam-deck-512-gb', what: 'Steam Deck LCD 512 ГБ' },
  switch2: { loose: 419.99, range: [333, 455], date: '2026-12-20', src: 'https://www.pricecharting.com/game/nintendo-switch-2/nintendo-switch-2-console', what: 'Switch 2' }
};

/* Докладні дані моделей (варіацій) і аксесуарів. Ключ: «id консолі|назва елемента».
   desc: розгорнутий опис; spec: короткі характеристики; specs: таблиця характеристик {назва: значення}; pros/cons: переваги й недоліки;
   compat (для аксесуарів): [[що, з чим]]; market: ціни саме цієї версії (як у MARKET); src: джерела фактів.
   Поки заповнено пілот для Nintendo DS; решта елементів показує стару коротку примітку. */
const PC = 'https://www.pricecharting.com/game/nintendo-ds/';
const VARDATA = {
  'ds|Nintendo DS': {
    specs: { 'Слот GBA': 'так', 'Камери': 'ні', 'Слот SD': 'ні' },
    desc: 'Перша модель NTR-001 (2004): масивний корпус із ребрами на оболонці, слот Game Boy Advance, коротший і тонший стилус. Екрани темніші, ніж у DS Lite, а батарея працює трохи менше.',
    pros: ['Слот для картриджів Game Boy Advance', 'Запускає всі ігри DS'],
    cons: ['Найбільш громіздка з моделей', 'Темніші екрани, ніж у DS Lite', 'Трохи коротша робота від батареї, ніж у DS Lite'],
    market: { loose: 45.50, range: [16.5, 115], date: '2025-10-21', src: PC + 'platinum-ds-system', what: 'Platinum DS (мало продажів, дані застарілі)' },
    src: [['ConsoleMods: відмінності моделей NDS', 'https://consolemods.org/wiki/NDS:Model_Differences']] },
  'ds|DS Lite': {
    specs: { 'Екран': '3″', 'Вага': '218 г', 'Батарея, низька яскравість': '15–19 год', 'Батарея, висока яскравість': '5–8 год', 'Слот GBA': 'так (вужчий)', 'Камери': 'ні', 'Слот SD': 'ні' },
    desc: 'Компактніша модель USG-001 (2006): без ребер на корпусі, довший стилус, яскравіші екрани й довша робота від батареї. Слот Game Boy Advance лишився, але вужчий.',
    spec: 'Екран 3″ · 218 г · батарея 15–19 год (низька яскравість), 5–8 год (висока)',
    pros: ['Слот Game Boy Advance', 'Найтриваліша батарея серед усіх моделей', 'Яскравіші екрани, ніж в оригіналу'],
    cons: ['Без камер і слота SD (вони з’явилися в DSi)', 'Екран 3″, менший за DSi та DSi XL', 'Зарядка близько 3 годин'],
    market: { loose: 60.00, range: [30, 99.95], date: '2026-11-28', src: PC + 'black-nintendo-ds-lite', what: 'DS Lite (чорна)' },
    src: [['ConsoleMods: відмінності моделей NDS', 'https://consolemods.org/wiki/NDS:Model_Differences'], ['Kotaku: DSi LL проти DSi та DS Lite', 'https://kotaku.com/how-does-the-dsi-ll-compare-to-the-dsi-and-ds-lite-5392444']] },
  'ds|DSi': {
    specs: { 'Екран': '3,2″', 'Вага': '214 г', 'Батарея, низька яскравість': '9–14 год', 'Батарея, висока яскравість': '3–5 год', 'Слот GBA': 'ні', 'Камери': '2', 'Слот SD': 'так' },
    desc: 'Модель TWL-001 (2008): тонша й квадратніша, з двома камерами (передньою та задньою) та слотом SD. Має швидший процесор, більше пам’яті й покращений Wi-Fi, підтримує DSiWare, але більшість DSi-програм прив’язані до регіону. Слота GBA немає.',
    spec: 'Екран 3,2″ · 214 г · батарея 9–14 год (низька яскравість), 3–5 год (висока)',
    pros: ['Дві камери й слот SD', 'Магазин DSiWare', 'Найлегша та найтонша з моделей', 'Зарядка близько 2,5 години'],
    cons: ['Немає слота Game Boy Advance', 'Найкоротша робота від батареї', 'Більшість DSi-програм прив’язані до регіону'],
    market: { loose: 66.24, range: [31, 115], date: '2026-12-02', src: PC + 'black-nintendo-dsi-system', what: 'DSi (чорна, Launch Edition)' },
    src: [['ConsoleMods: відмінності моделей NDS', 'https://consolemods.org/wiki/NDS:Model_Differences'], ['Kotaku: DSi LL проти DSi та DS Lite', 'https://kotaku.com/how-does-the-dsi-ll-compare-to-the-dsi-and-ds-lite-5392444']] },
  'ds|DSi XL': {
    specs: { 'Екран': '4,2″ (IPS)', 'Вага': '314 г', 'Батарея, низька яскравість': '13–17 год', 'Батарея, висока яскравість': '4–5 год', 'Слот GBA': 'ні', 'Камери': '2', 'Слот SD': 'так' },
    desc: 'Збільшена модель UTL-001 (у Японії вона мала назву DSi LL): обидва екрани IPS із кращими кутами огляду, кольорами й яскравістю. Петля фіксується під кутом 120°, динаміки гучніші, а батарея тримає довше, ніж у DSi.',
    spec: 'Екран 4,2″ · 314 г · батарея 13–17 год (низька яскравість), 4–5 год (висока)',
    pros: ['Найбільші екрани IPS', 'Гучніші динаміки', 'Довша батарея, ніж у DSi', 'Камери, слот SD і DSiWare'],
    cons: ['Найважча й найбільша з моделей', 'Немає слота Game Boy Advance'],
    market: { loose: 113.35, range: [73, 185], date: '2026-08-13', src: PC + 'nintendo-dsi-xl-black', what: 'DSi XL (чорна)' },
    src: [['ConsoleMods: відмінності моделей NDS', 'https://consolemods.org/wiki/NDS:Model_Differences'], ['Kotaku: DSi LL проти DSi та DS Lite', 'https://kotaku.com/how-does-the-dsi-ll-compare-to-the-dsi-and-ds-lite-5392444']] },
  'ds|Wi-Fi USB Connector': {
    desc: 'USB-адаптер, який вмикається в комп’ютер із широкосмуговим інтернетом і дає змогу DS виходити в мережу через ПК (Nintendo Wi-Fi Connection). Нині знятий з виробництва.',
    fits: [
      ['Nintendo DS', 'yes', 'Nintendo називає адаптер сумісним з DS'],
      ['DS Lite', 'yes', ''],
      ['DSi', 'partial', 'Wikipedia згадує DSi, але в тій самій статті обмеження стосується лише DS і Wii'],
      ['DSi XL', 'partial', 'те саме, що для DSi']],
    compat: [
      ['Консолі', 'Nintendo DS і DS Lite; Wii. Джерела розходяться щодо DSi і 3DS: Wikipedia називає їх сумісними, але в тій самій статті сказано, що автентифікація обмежує адаптер консолями DS і Wii'],
      ['Комп’ютер', 'Windows XP; пізніше вийшли драйвери для Vista. Офіційної підтримки Windows 7 і новіших немає, драйвери можуть працювати в режимі сумісності'],
      ['Інші ОС', 'У Linux і BSD може працювати як звичайний USB Wi-Fi адаптер із відповідними драйверами'],
      ['Обмеження', 'Майже немає налаштувань; конфлікт із мережами 192.168.0.x та 192.168.1.x; несумісний з деякими брандмауерами (ZoneAlarm, Windows Live OneCare)']],
    market: { loose: 21.21, range: [18, 24.99], date: '2023-12-20', src: PC + 'wifi-usb-connector', what: 'Wi-Fi USB Connector (лише 2 продажі, дані застарілі)' },
    src: [['Wikipedia: Nintendo Wi-Fi USB Connector', 'https://en.wikipedia.org/wiki/Nintendo_Wi-Fi_USB_Connector']] }
};

Object.assign(VARDATA, {
  'ps2|Network Adaptor': {
    desc: 'Мережевий адаптер для PS2: Ethernet і порт ATA/IDE для жорсткого диска (в одній з версій SCPH-10281 є ще й модем 56k). Вставляється в слот розширення на задній панелі моделей «Fat».',
    fits: [
      ['Original («Fat»)', 'yes', 'у моделей зі слотом розширення; найраніші японські SCPH-10000/15000 мають замість нього PCMCIA і потребують іншого адаптера SCPH-10190'],
      ['Slimline', 'no', 'слота розширення немає, мережа вбудована в материнську плату'],
      ['PS2 Slim (SCPH-90000)', 'no', 'слота розширення немає; жорсткий диск не підключається']],
    compat: [
      ['Версії', 'SCPH-10190 (Японія, PCMCIA), SCPH-10250 (Японія), SCPH-10281 (Північна Америка, з модемом 56k), SCPH-10350 (весь світ, лише Ethernet)'],
      ['Моделі «Slim»', 'Slim-консолі не мають слота розширення. У SCPH-700XX мережу забезпечує вбудований чип SPEED, у SCPH-750XX і новіших його прибрано разом із підтримкою жорсткого диска'],
      ['Жорсткий диск', 'Адаптер дає порт ATA/IDE для жорсткого диска PS2 (на «Fat» із слотом розширення)']],
    src: [['PSDevWiki: Network Adaptor', 'https://www.psdevwiki.com/ps2/Network_Adaptor'], ['ConsoleMods: PS2 Model Differences', 'https://consolemods.org/wiki/PS2:Model_Differences']] }
});

// Локальні зображення (вже з прозорістю, з папки користувача «Console ICO») — не потребують вирізання фону
Object.assign(IMAGES, {
  gg: 'img/ico/gg.png',
  'wii|Wii Remote': 'img/ico/wii.png',
  'wiiu|Wii U GamePad': 'img/ico/wiiu.png',
  'a2600|Joystick CX40': 'img/ico/a2600.png',
  'ps3|DualShock 3': 'img/ico/ps3.png',
});

// Знімки з прозорим фоном (пак «Full Color Controllers and Handhelds» + «PNGs»), зменшені до 360 px
Object.assign(IMAGES, {
  "lynx": 'img/p/lynx-6477.webp',
  "rog": 'img/p/rog-2676.webp',
  "kinect": 'img/p/kinect-8112.webp',
  "gg": 'img/p/gg-1458.webp',
  "psmove": 'img/p/psmove-510.webp',
  "ds|DSi": 'img/p/ds-dsi.webp',
  "ds|DSi XL": 'img/p/ds-dsi-xl.webp',
  "3ds|Nintendo 3DS": 'img/p/3ds-nintendo-3ds.webp',
  "3ds|New 3DS / New 3DS XL": 'img/p/3ds-new-3ds-new-3ds-xl.webp',
  "3ds|New 2DS XL": 'img/p/3ds-new-2ds-xl.webp',
  "gb|Game Boy (DMG-01)": 'img/p/gb-game-boy-dmg-01.webp',
  "gb|Game Boy Pocket": 'img/p/gb-game-boy-pocket.webp',
  "gbc|Звичайні кольори": 'img/p/gbc-3064.webp',
  "gbc|Спеціальні видання": 'img/p/gbc-633.webp',
  "gba|Game Boy Advance": 'img/p/gba-game-boy-advance.webp',
  "switch|Nintendo Switch": 'img/p/switch-nintendo-switch.webp',
  "switch|Switch (нова батарея)": 'img/p/switch-switch.webp',
  "switch|Switch Lite": 'img/p/switch-switch-lite.webp',
  "switch|Switch OLED": 'img/p/switch-switch-oled.webp',
  "switch2|Standard": 'img/p/switch2-standard.webp',
  "switch2|Joy-Con 2": 'img/p/switch2-joy-con-2.webp',
  "switch2|Pro Controller": 'img/p/switch2-pro-controller.webp',
  "steamdeck|Steam Deck (LCD)": 'img/p/steamdeck-steam-deck-lcd.webp',
  "steamdeck|Steam Deck OLED": 'img/p/steamdeck-steam-deck-oled.webp',
  "rog|ROG Ally (Z1 Extreme)": 'img/p/rog-rog-ally-z1-extreme.webp',
  "rog|ROG Ally (Z1)": 'img/p/rog-rog-ally-z1.webp',
  "psp|PSP-2000 Slim & Lite": 'img/p/psp-psp-2000-slim-lite.webp',
  "psp|PSP-E1000": 'img/p/psp-psp-e1000.webp',
  "vita|PCH-1000": 'img/p/vita-pch-1000.webp',
  "xbox|Xbox": 'img/p/xbox-xbox.webp',
  "x360|Core / Premium": 'img/p/x360-core-premium.webp',
  "xsx|Series X": 'img/p/xsx-series-x.webp',
  "ps2|Original («Fat»)": 'img/p/ps2-original-fat.webp',
  "ps2|PSX (DVR)": 'img/p/ps2-psx-dvr.webp',
  "ps3|«Fat» 20/60 ГБ": 'img/p/ps3-fat-20-60.webp',
  "ps4|Original": 'img/p/ps4-original.webp',
  "n64|Nintendo 64": 'img/p/n64-nintendo-64.webp',
  "gc|GameCube": 'img/p/gc-gamecube.webp',
  "famicom|NES (front-loader)": 'img/p/famicom-nes-front-loader.webp',
  "genesis|Genesis Nomad": 'img/p/genesis-genesis-nomad.webp',
  "tg16|PC Engine GT / TurboExpress": 'img/p/tg16-pc-engine-gt-turboexpress.webp',
  "wiiu|Wii U GamePad": 'img/p/wiiu-wii-u-gamepad.webp',
  "ps3|DualShock 3": 'img/p/ps3-dualshock-3.webp',
  "ps1|DualShock": 'img/p/ps1-dualshock.webp',
  "ps5|DualSense": 'img/p/ps5-dualsense.webp',
  "ps5|PlayStation Portal": 'img/p/ps5-playstation-portal.webp',
  "xsx|Elite Series 2": 'img/p/xsx-elite-series-2.webp',
  "a2600|Paddle-контролери": 'img/p/a2600-paddle.webp',
});

// Логотипи: Dan Patrick, «Platform Logos Professionally Redrawn» v2.1 (Light - Color), зменшені
const _dp = { credit: 'Dan Patrick / LaunchBox', url: 'https://forums.launchbox-app.com/files/file/3402-platform-logos-professionally-redrawn-official-versions-new-bigbox-defaults/' };
LOGOS["odyssey"] = Object.assign({ src: 'img/l/odyssey.webp' }, _dp);
LOGOS["fairchild"] = Object.assign({ src: 'img/l/fairchild.webp' }, _dp);
LOGOS["a2600"] = Object.assign({ src: 'img/l/a2600.webp' }, _dp);
LOGOS["intv"] = Object.assign({ src: 'img/l/intv.webp' }, _dp);
LOGOS["gw"] = Object.assign({ src: 'img/l/gw.webp' }, _dp);
LOGOS["colecovision"] = Object.assign({ src: 'img/l/colecovision.webp' }, _dp);
LOGOS["a5200"] = Object.assign({ src: 'img/l/a5200.webp' }, _dp);
LOGOS["famicom"] = Object.assign({ src: 'img/l/famicom.webp' }, _dp);
LOGOS["sg1000"] = Object.assign({ src: 'img/l/sg1000.webp' }, _dp);
LOGOS["sms"] = Object.assign({ src: 'img/l/sms.webp' }, _dp);
LOGOS["a7800"] = Object.assign({ src: 'img/l/a7800.webp' }, _dp);
LOGOS["tg16"] = Object.assign({ src: 'img/l/tg16.webp' }, _dp);
LOGOS["genesis"] = Object.assign({ src: 'img/l/genesis.webp' }, _dp);
LOGOS["gb"] = Object.assign({ src: 'img/l/gb.webp' }, _dp);
LOGOS["lynx"] = Object.assign({ src: 'img/l/lynx.webp' }, _dp);
LOGOS["neogeo"] = Object.assign({ src: 'img/l/neogeo.webp' }, _dp);
LOGOS["gg"] = Object.assign({ src: 'img/l/gg.webp' }, _dp);
LOGOS["snes"] = Object.assign({ src: 'img/l/snes.webp' }, _dp);
LOGOS["3do"] = Object.assign({ src: 'img/l/3do.webp' }, _dp);
LOGOS["jaguar"] = Object.assign({ src: 'img/l/jaguar.webp' }, _dp);
LOGOS["saturn"] = Object.assign({ src: 'img/l/saturn.webp' }, _dp);
LOGOS["ps1"] = Object.assign({ src: 'img/l/ps1.webp' }, _dp);
LOGOS["vb"] = Object.assign({ src: 'img/l/vb.webp' }, _dp);
LOGOS["n64"] = Object.assign({ src: 'img/l/n64.webp' }, _dp);
LOGOS["gbc"] = Object.assign({ src: 'img/l/gbc.webp' }, _dp);
LOGOS["dc"] = Object.assign({ src: 'img/l/dc.webp' }, _dp);
LOGOS["ps2"] = Object.assign({ src: 'img/l/ps2.webp' }, _dp);
LOGOS["gba"] = Object.assign({ src: 'img/l/gba.webp' }, _dp);
LOGOS["gc"] = Object.assign({ src: 'img/l/gc.webp' }, _dp);
LOGOS["xbox"] = Object.assign({ src: 'img/l/xbox.webp' }, _dp);
LOGOS["ds"] = Object.assign({ src: 'img/l/ds.webp' }, _dp);
LOGOS["psp"] = Object.assign({ src: 'img/l/psp.webp' }, _dp);
LOGOS["x360"] = Object.assign({ src: 'img/l/x360.webp' }, _dp);
LOGOS["ps3"] = Object.assign({ src: 'img/l/ps3.webp' }, _dp);
LOGOS["wii"] = Object.assign({ src: 'img/l/wii.webp' }, _dp);
LOGOS["3ds"] = Object.assign({ src: 'img/l/3ds.webp' }, _dp);
LOGOS["vita"] = Object.assign({ src: 'img/l/vita.webp' }, _dp);
LOGOS["wiiu"] = Object.assign({ src: 'img/l/wiiu.webp' }, _dp);
LOGOS["ps4"] = Object.assign({ src: 'img/l/ps4.webp' }, _dp);
LOGOS["xone"] = Object.assign({ src: 'img/l/xone.webp' }, _dp);
LOGOS["switch"] = Object.assign({ src: 'img/l/switch.webp' }, _dp);
LOGOS["xsx"] = Object.assign({ src: 'img/l/xsx.webp' }, _dp);
LOGOS["ps5"] = Object.assign({ src: 'img/l/ps5.webp' }, _dp);
LOGOS["psvr"] = Object.assign({ src: 'img/l/psvr.webp' }, _dp);

/* --- Заміна головних фото, нові контролери, галереї кольорів, зображення носіїв (пак Full Color Controllers and Handhelds / PNGs / Carts_Discs_Cards) --- */
ACC["a2600"] = (ACC["a2600"] || []).concat([["Driving Controller", '1977', "контролер-«кермо» (Indy 500)"]]);
ACC["a5200"] = (ACC["a5200"] || []).concat([["Контролер 5200", '1982', "аналоговий джойстик із клавіатурою"]]);
ACC["a7800"] = (ACC["a7800"] || []).concat([["Joystick 7800", '1986', "джойстик із двома кнопками"]]);
ACC["jaguar"] = (ACC["jaguar"] || []).concat([["Jaguar Controller", '1993', "три кнопки й цифрова клавіатура"]]);
ACC["famicom"] = (ACC["famicom"] || []).concat([["NES Controller", '1985', "хрестовина й дві кнопки"]]);
ACC["snes"] = (ACC["snes"] || []).concat([["Super Nintendo Controller", '1990', "чотири кнопки й два плечові"]]);
ACC["n64"] = (ACC["n64"] || []).concat([["Controller", '1996', "три «зубці», аналоговий стік"]]);
ACC["gc"] = (ACC["gc"] || []).concat([["Controller", '2001', "аналоговий стік і велика кнопка A"]]);
ACC["vb"] = (ACC["vb"] || []).concat([["Controller", '1995', "дві хрестовини"]]);
ACC["genesis"] = (ACC["genesis"] || []).concat([["3-Button Controller", '1988', "три кнопки"]]);
ACC["genesis"] = (ACC["genesis"] || []).concat([["6-Button Controller", '1993', "шість кнопок для файтингів"]]);
ACC["sms"] = (ACC["sms"] || []).concat([["Controller", '1985', "хрестовина й дві кнопки"]]);
ACC["saturn"] = (ACC["saturn"] || []).concat([["Control Pad", '1994', "шість кнопок і два плечові"]]);
ACC["dc"] = (ACC["dc"] || []).concat([["Controller", '1998', "аналоговий стік, слот під VMU"]]);
ACC["tg16"] = (ACC["tg16"] || []).concat([["Controller", '1987', "дві кнопки, Run і Select"]]);
ACC["neogeo"] = (ACC["neogeo"] || []).concat([["Arcade Stick", '1990', "аркадний стік із чотирма кнопками"]]);
ACC["colecovision"] = (ACC["colecovision"] || []).concat([["Controller", '1982', "джойстик із клавіатурою"]]);
ACC["intv"] = (ACC["intv"] || []).concat([["Controller", '1980', "диск-контролер із клавіатурою"]]);
ACC["3do"] = (ACC["3do"] || []).concat([["Controller", '1993', "з гніздом для другого контролера"]]);
ACC["ps1"] = (ACC["ps1"] || []).concat([["Digital Controller", '1994', "оригінальний цифровий геймпад"]]);
ACC["xone"] = (ACC["xone"] || []).concat([["Xbox One Controller", '2013', "бездротовий геймпад"]]);
ACC["xsx"] = (ACC["xsx"] || []).concat([["Xbox Wireless Controller", '2020', "з кнопкою Share"]]);
ACC["ps5"] = (ACC["ps5"] || []).concat([["Access Controller", '2023', "для гравців з обмеженою рухливістю"]]);
Object.assign(IMAGES, {
  "gb": 'img/p/gb-main.webp',
  "gbc": 'img/p/gbc-main.webp',
  "gba": 'img/p/gba-main.webp',
  "ds": 'img/p/ds-main.webp',
  "3ds": 'img/p/3ds-main.webp',
  "vita": 'img/p/vita-main.webp',
  "psp": 'img/p/psp-main.webp',
  "switch": 'img/p/switch-main.webp',
  "switch2": 'img/p/switch2-main.webp',
  "steamdeck": 'img/p/steamdeck-main.webp',
  "steamcontroller": 'img/p/steamcontroller-main.webp',
  "xbox|Xbox": 'img/p/xbox-xbox.webp',
  "x360|Core / Premium": 'img/p/x360-core-premium.webp',
  "xsx|Series X": 'img/p/xsx-series-x.webp',
  "ps2|Original («Fat»)": 'img/p/ps2-original-fat.webp',
  "ps2|PSX (DVR)": 'img/p/ps2-psx-dvr.webp',
  "ps3|«Fat» 20/60 ГБ": 'img/p/ps3-fat-20-60.webp',
  "ps4|Original": 'img/p/ps4-original.webp',
  "n64|Nintendo 64": 'img/p/n64-nintendo-64.webp',
  "famicom|NES (front-loader)": 'img/p/famicom-nes-front-loader.webp',
  "gc|GameCube": 'img/p/gc-gamecube.webp',
  "ps1|SCPH-1000": 'img/p/ps1-scph-1000.webp',
  "a2600|Driving Controller": 'img/p/a2600-driving-controller.webp',
  "a5200|Контролер 5200": 'img/p/a5200-5200.webp',
  "a7800|Joystick 7800": 'img/p/a7800-joystick-7800.webp',
  "jaguar|Jaguar Controller": 'img/p/jaguar-jaguar-controller.webp',
  "famicom|NES Controller": 'img/p/famicom-nes-controller.webp',
  "snes|Super Nintendo Controller": 'img/p/snes-super-nintendo-controller.webp',
  "n64|Controller": 'img/p/n64-controller.webp',
  "gc|Controller": 'img/p/gc-controller.webp',
  "vb|Controller": 'img/p/vb-controller.webp',
  "genesis|3-Button Controller": 'img/p/genesis-3-button-controller.webp',
  "genesis|6-Button Controller": 'img/p/genesis-6-button-controller.webp',
  "sms|Controller": 'img/p/sms-controller.webp',
  "saturn|Control Pad": 'img/p/saturn-control-pad.webp',
  "dc|Controller": 'img/p/dc-controller.webp',
  "tg16|Controller": 'img/p/tg16-controller.webp',
  "neogeo|Arcade Stick": 'img/p/neogeo-arcade-stick.webp',
  "colecovision|Controller": 'img/p/colecovision-controller.webp',
  "intv|Controller": 'img/p/intv-controller.webp',
  "3do|Controller": 'img/p/3do-controller.webp',
  "ps1|Digital Controller": 'img/p/ps1-digital-controller.webp',
  "xone|Xbox One Controller": 'img/p/xone-xbox-one-controller.webp',
  "xsx|Xbox Wireless Controller": 'img/p/xsx-xbox-wireless-controller.webp',
  "ps5|Access Controller": 'img/p/ps5-access-controller.webp',
});
const GALLERY = {
  "gbc|Звичайні кольори": [["Atomic Purple", "img/p/gbc-atomic-purple.webp"], ["Blue", "img/p/gbc-blue.webp"], ["Clear", "img/p/gbc-clear.webp"], ["Clear Black", "img/p/gbc-clear-black.webp"], ["Clear Green", "img/p/gbc-clear-green.webp"], ["Green", "img/p/gbc-green.webp"], ["Midnight Blue", "img/p/gbc-midnight-blue.webp"], ["Pink", "img/p/gbc-pink.webp"], ["Purple", "img/p/gbc-purple.webp"], ["Yellow", "img/p/gbc-yellow.webp"]],
  "gbc|Спеціальні видання": [["Pokemon Pichu", "img/p/gbc-pokemon-pichu.webp"], ["Pokemon yellow", "img/p/gbc-pokemon-yellow.webp"], ["Pokemon Center 3rd Anniversary", "img/p/gbc-pokemon-center-3rd-anniversary.webp"]],
  "gba|Game Boy Advance": [["Arctic", "img/p/gba-game-boy-advan-arctic.webp"], ["Black", "img/p/gba-game-boy-advan-black.webp"], ["Fuchsia", "img/p/gba-game-boy-advan-fuchsia.webp"], ["Glacier", "img/p/gba-game-boy-advan-glacier.webp"], ["Indigo", "img/p/gba-game-boy-advan-indigo.webp"], ["Spice", "img/p/gba-game-boy-advan-spice.webp"]],
  "gba|Game Boy Advance SP": [["Blue", "img/p/gba-game-boy-advan-blue.webp"], ["Red", "img/p/gba-game-boy-advan-red.webp"], ["Silver", "img/p/gba-game-boy-advan-silver.webp"]],
  "ds|DSi": [["Black", "img/p/ds-dsi-black.webp"], ["Light blue", "img/p/ds-dsi-light-blue.webp"], ["White", "img/p/ds-dsi-white.webp"]],
  "ds|DSi XL": [["Black", "img/p/ds-dsi-xl-black.webp"], ["Midnight Blue", "img/p/ds-dsi-xl-midnight-blue.webp"], ["Wine Red", "img/p/ds-dsi-xl-wine-red.webp"]],
  "3ds|New 3DS / New 3DS XL": [["Metallic Black", "img/p/3ds-new-3ds-new-new-3ds-xl-metallic-black.webp"], ["Metallic Blue", "img/p/3ds-new-3ds-new-new-3ds-xl-metallic-blue.webp"], ["Metallic Red", "img/p/3ds-new-3ds-new-new-3ds-xl-metallic-red.webp"], ["Pearl White", "img/p/3ds-new-3ds-new-new-3ds-xl-pearl-white.webp"], ["Black", "img/p/3ds-new-3ds-new-new-3ds-black.webp"], ["White", "img/p/3ds-new-3ds-new-new-3ds-white.webp"]],
  "3ds|New 2DS XL": [["Black and Turquoise", "img/p/3ds-new-2ds-xl-black-and-turquoise.webp"], ["White and Orange", "img/p/3ds-new-2ds-xl-white-and-orange.webp"], ["Hylian Shield closed", "img/p/3ds-new-2ds-xl-hylian-shield-closed.webp"], ["Hylian Shield open", "img/p/3ds-new-2ds-xl-hylian-shield-open.webp"]],
  "switch|Switch Lite": [["Gray", "img/p/switch-switch-lite-gray.webp"], ["Green", "img/p/switch-switch-lite-green.webp"], ["Pink", "img/p/switch-switch-lite-pink.webp"], ["Purple", "img/p/switch-switch-lite-purple.webp"], ["Yellow", "img/p/switch-switch-lite-yellow.webp"]],
  "xsx|Series X": [["Disc", "img/p/xsx-series-x-disc.webp"], ["Digital", "img/p/xsx-series-x-digital.webp"], ["25th", "img/p/xsx-series-x-25th.webp"], ["Halo", "img/p/xsx-series-x-halo.webp"]],
  "x360|Core / Premium": [["White", "img/p/x360-core-premium-white.webp"], ["Black", "img/p/x360-core-premium-black.webp"]],
  "gc|GameCube": [["Indigo Purple", "img/p/gc-gamecube-indigo-purple.webp"], ["Jet Black", "img/p/gc-gamecube-jet-black.webp"], ["Platinum Silver", "img/p/gc-gamecube-platinum-silver.webp"], ["Spice Orange", "img/p/gc-gamecube-spice-orange.webp"]],
  "n64|Controller": [["Atomic Purple", "img/p/n64-controller-atomic-purple.webp"], ["Extreme Green", "img/p/n64-controller-estreme-green.webp"], ["Fire Orange", "img/p/n64-controller-funtastic-fire-orange.webp"], ["Grape Purple", "img/p/n64-controller-funtastic-grape-purple.webp"], ["Ice Blue", "img/p/n64-controller-funtastic-ice-blue.webp"], ["Jungle Green", "img/p/n64-controller-funtastic-jungle-green.webp"], ["Smoke Black", "img/p/n64-controller-funtastic-smoke-black.webp"], ["Watermelon Red", "img/p/n64-controller-funtastic-watermelon-red.webp"]],
  "gc|Controller": [["Indigo Purple", "img/p/gc-controller-indigo-purple.webp"], ["Jet Black", "img/p/gc-controller-jet-black.webp"], ["Platinum Silver", "img/p/gc-controller-platinum-silver.webp"], ["Spice Orange", "img/p/gc-controller-spice-orange.webp"]],
  "psp|PSP-2000 Slim & Lite": [["Bright Yellow", "img/p/psp-psp-2000-slim-psp-bright-yellow.webp"], ["Bright pink", "img/p/psp-psp-2000-slim-psp-bright-pink.webp"], ["Mystic Silver", "img/p/psp-psp-2000-slim-psp-mystic-silver.webp"], ["Radiant Red", "img/p/psp-psp-2000-slim-psp-radiant-red.webp"]],
};
const MEDIA_IMG = {
  atari: [["Atari 2600", "img/p/media-atari-atari-2600.webp"], ["Atari 5200", "img/p/media-atari-atari-5200.webp"]],
  gb: [["Game Boy", "img/p/media-gb-game-boy.webp"]],
  gbc: [["Game Boy Color", "img/p/media-gbc-game-boy-color.webp"]],
  gba: [["Game Boy Advance", "img/p/media-gba-game-boy-advance.webp"]],
  ds: [["DS", "img/p/media-ds-ds.webp"], ["3DS", "img/p/media-ds-3ds.webp"]],
  gc: [["GameCube", "img/p/media-gc-gamecube.webp"]],
  wii: [["Wii", "img/p/media-wii-wii.webp"], ["Wii U", "img/p/media-wii-wii-u.webp"]],
  switch: [["Switch", "img/p/media-switch-switch.webp"]],
};

const MEDIA_DESC = {
  cd: 'Оптичний диск CD-ROM, близько 650–700 МБ. Дав змогу робити великі ігри з відео й музикою, але читається повільніше за картридж.',
  dvd: 'Диск DVD: 4,7 ГБ (один шар) або 8,5 ГБ (два шари). Єдиний формат для PS2, Xbox, Xbox 360 і Wii (на Wii — диски власного формату з тим же розміром).',
  bluray: 'Диск Blu-ray: 25 ГБ на шар (до 50 ГБ на двошаровому). Носій PS4 і Xbox One.',
  umd: 'Universal Media Disc — міні-диск діаметром 60 мм у пластиковій касеті, до 1,8 ГБ. Лише для PSP.',
  minidisc: 'Міні-диск діаметром 8 см (приблизно 1,5 ГБ). Носій GameCube; Wii читає його лише в ранніх моделях із сумісністю.',
  cart: 'Картридж із мікросхемами ПЗП: ігри завантажуються миттєво, але обсяг обмежений, а картриджі дорожчі за диски. Деякі несуть додаткові чипи, що розширюють можливості консолі.',
  gbcart: 'Картридж для портативних консолей Game Boy: форма й контакти різні для оригінального GB, GBC і GBA, тому не всі версії сумісні назад і вперед.',
  card: 'Мініатюрна ігрова картка (Game Card на DS і 3DS, на Switch — картка у власному форматі). Невеликий розмір, швидке читання, захист від зношування.'
};

// світлі версії логотипів (для темного сайту; у світлій темі інвертуються) — без підкладки
["odyssey", "fairchild", "a2600", "intv", "gw", "colecovision", "a5200", "famicom", "sg1000", "sms", "a7800", "tg16", "genesis", "gb", "lynx", "neogeo", "gg", "snes", "3do", "jaguar", "saturn", "ps1", "vb", "n64", "gbc", "dc", "ps2", "gba", "gc", "xbox", "ds", "psp", "x360", "ps3", "wii", "3ds", "vita", "wiiu", "ps4", "xone", "switch", "xsx", "ps5", "psvr"].forEach(k => { LOGOS[k].dark = true; });

// Оригінальні моделі у піддереві беруть те саме фото, що й головна консоль
[['ps2', 'Original («Fat»)'], ['ps3', '«Fat» 20/60 ГБ'], ['ps4', 'Original'], ['xbox', 'Xbox'], ['x360', 'Core / Premium'], ['xsx', 'Series X'], ['n64', 'Nintendo 64'], ['famicom', 'NES (front-loader)'], ['gc', 'GameCube'], ['ps1', 'SCPH-1000']].forEach(([c, n]) => { if (IMAGES[c]) IMAGES[c + '|' + n] = IMAGES[c]; });

Object.assign(IMAGES, {
  'ps4|DualShock 4': 'img/p/ps4-dualshock4.webp',
  'ps2|DualShock 2': 'img/p/ps2-dualshock2.webp',
});
