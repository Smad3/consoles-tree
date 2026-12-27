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

Object.assign(VARDATA, {
 "odyssey|Odyssey 100": {
  "desc": "Спрощена консоль Magnavox (1975) на чотирьох чипах Texas Instruments, без картриджів: гру обирають перемикачем. Є лише теніс і хокей, а рахунок на екрані не показується, тож очки фіксували пластиковими бігунками.",
  "spec": "Теніс і хокей · 2 гравці · без рахунку на екрані · 6 батарей C або адаптер",
  "specs": {
   "Запуск": "жовтень 1975",
   "Ціна на старті": "$99,95",
   "Ігри": "теніс, хокей",
   "Гравці": "2",
   "Рахунок на екрані": "немає",
   "Живлення": "6 батарей C або адаптер 9 В"
  },
  "pros": [
   "Проста конструкція, дешевша за Odyssey 200",
   "Не потребує картриджів",
   "По три регулятори на гравця, зокрема керування траєкторією м’яча"
  ],
  "cons": [
   "Лише дві вбудовані гри",
   "Немає рахунку на екрані, очки рахують вручну",
   "Звук обмежений грубим зумером"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Odyssey series",
    "https://en.wikipedia.org/wiki/Odyssey_series"
   ],
   [
    "Pong-Story: Odyssey 100 – 5000",
    "https://www.pong-story.com/odyssey_other.htm"
   ]
  ]
 },
 "odyssey|Odyssey 200": {
  "desc": "Розширена версія Odyssey 100 (1975) із двома додатковими чипами TI. Додає третю гру Smash (схожа на сквош), режим із чотирма ракетками на екрані та простий індикатор рахунку у вигляді білого прямокутника, що зсувається з кожним очком.",
  "spec": "Теніс, хокей і Smash · 2 або 4 ракетки · індикатор рахунку · 6 батарей C або адаптер",
  "specs": {
   "Запуск": "листопад 1975",
   "Ціна на старті": "$129,95",
   "Ігри": "теніс, хокей, Smash",
   "Гравці": "2 (на екрані до 4 ракеток)",
   "Рахунок на екрані": "так, прямокутники (не цифри)",
   "Живлення": "6 батарей C або адаптер 9 В"
  },
  "pros": [
   "Три гри замість двох",
   "Індикатор рахунку на екрані",
   "Режим із чотирма ракетками"
  ],
  "cons": [
   "Дорожча за Odyssey 100 на $30",
   "Рахунок не цифровий",
   "Фізично грають лише двоє, хоч і заявлено «чотири гравці»"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Odyssey series",
    "https://en.wikipedia.org/wiki/Odyssey_series"
   ],
   [
    "Pong-Story: Odyssey 100 – 5000",
    "https://www.pong-story.com/odyssey_other.htm"
   ]
  ]
 },
 "a2600|«Heavy Sixer»": {
  "desc": "Перша серія Atari VCS (1977), зібрана переважно в Саннівейлі (Каліфорнія): важка алюмінієва екранізація радіочастотної частини, товста пластикова основа, шість перемикачів на передній панелі. Колекціонери цінують її за якість кольору, а ще вона найрідкісніша.",
  "spec": "6 перемикачів · важкий корпус із алюмінієвим екраном · виготовлена переважно в Саннівейлі",
  "specs": {
   "Рік": "1977",
   "Перемикачі": "6 на передній панелі",
   "Корпус": "товста основа, масивне алюмінієве екранування",
   "Особливості": "пружинні джойстики в ранніх комплектах",
   "Рідкість": "рідкісна"
  },
  "pros": [
   "Цінується колекціонерами, вважається, що має кращий колір, ніж пізні моделі",
   "Найавтентичніша модель першого покоління",
   "Міцна конструкція"
  ],
  "cons": [
   "Найдорожча серед моделей 2600 на ринку",
   "Рідкісна, тому складно знайти"
  ],
  "market": {
   "loose": 173.5,
   "range": [
    55,
    249.99
   ],
   "date": "2025-09-29",
   "src": "https://www.pricecharting.com/game/atari-2600/atari-2600-system-heavy-sixer",
   "what": "Atari 2600 System [Heavy Sixer], лише консоль або з контролерами; без лотів з іграми, коробок і «без тесту» (дані застарілі)"
  },
  "src": [
   [
    "Wikipedia: Atari 2600 hardware",
    "https://en.wikipedia.org/wiki/Atari_2600_hardware"
   ],
   [
    "PriceCharting: Heavy Sixer",
    "https://www.pricecharting.com/game/atari-2600/atari-2600-system-heavy-sixer"
   ]
  ]
 },
 "a2600|Чотири перемикачі": {
  "desc": "Спрощена ревізія 1980 року: на передній панелі лишилося чотири перемикачі, а перемикачі складності перенесли на задню стінку. У моделі одна похила материнська плата замість двох, з’єднаних шлейфом, тому порти контролерів опинилися у верхній частині задньої панелі.",
  "spec": "4 перемикачі на панелі · одна материнська плата · дерев’яна накладка",
  "specs": {
   "Рік": "1980",
   "Перемикачі": "4 на передній панелі",
   "Корпус": "з дерев’яною накладкою, легший за ранні версії",
   "Особливості": "перемикачі складності ззаду, одна материнська плата",
   "Рідкість": "поширена (за цінами на ринку)"
  },
  "pros": [
   "Поширена модель із класичною деревною накладкою",
   "Простіша конструкція з однією платою"
  ],
  "cons": [
   "Перемикачі складності на задній панелі",
   "Лише RF-вихід за даними Wikipedia"
  ],
  "market": {
   "loose": 65,
   "range": [
    30,
    64.99
   ],
   "date": "2026-07-22",
   "src": "https://www.pricecharting.com/game/atari-2600/atari-2600-system-woody",
   "what": "Atari 2600 System [Woody] (мало продажів): діапазон за чотирма лотами в таблиці з деревною 4-перемикачною консоллю, таблиця містить і інші моделі"
  },
  "src": [
   [
    "Wikipedia: Atari 2600 hardware",
    "https://en.wikipedia.org/wiki/Atari_2600_hardware"
   ],
   [
    "PriceCharting: Woody",
    "https://www.pricecharting.com/game/atari-2600/atari-2600-system-woody"
   ]
  ]
 },
 "a2600|Darth Vader": {
  "desc": "Ревізія 1982 року, перша, що офіційно називалася «2600»: передня панель без дерев’яної накладки, корпус майже повністю чорний. Продавалась із чотирма перемикачами.",
  "spec": "Чорний корпус без дерева · 4 перемикачі · перша консоль, названа «2600»",
  "specs": {
   "Рік": "1982",
   "Перемикачі": "4 на передній панелі",
   "Корпус": "майже повністю чорний, без дерев’яної накладки",
   "Особливості": "перша модель з назвою «2600»",
   "Рідкість": "поширена"
  },
  "pros": [
   "Упізнаваний чорний вигляд",
   "Та сама бібліотека ігор, що й в усіх 2600"
  ],
  "cons": [
   "Без дерев’яної накладки",
   "Ціни сильно залежать від стану й комплекту"
  ],
  "market": {
   "loose": 41.82,
   "range": [
    44,
    122.01
   ],
   "date": "2026-07-11",
   "src": "https://www.pricecharting.com/game/atari-2600/atari-2600-system-vader",
   "what": "Atari 2600 System [Vader], лише консоль або з контролерами; без модифікованих і «без тесту» лотів"
  },
  "src": [
   [
    "Wikipedia: Atari 2600 hardware",
    "https://en.wikipedia.org/wiki/Atari_2600_hardware"
   ],
   [
    "PriceCharting: Vader",
    "https://www.pricecharting.com/game/atari-2600/atari-2600-system-vader"
   ]
  ]
 },
 "a2600|Atari 2600 Jr.": {
  "desc": "Подешевшена модель 1986 року: менший корпус, схожий на Atari 7800, рекламувалась як бюджетна приставка дешевше за $50. Відомі варіанти з великою й малою «веселкою» та рідкісна повністю чорна ірландська версія. Пізні європейські комплекти йшли з джойпадом CX-78 замість джойстика.",
  "spec": "Компактна й дешева · дизайн як у 7800 · до $50 на старті",
  "specs": {
   "Рік": "1986",
   "Перемикачі": "за даними джерел не уточнено",
   "Корпус": "компактний, чорний, схожий на 7800",
   "Особливості": "бюджетна версія, до $50",
   "Рідкість": "поширена"
  },
  "pros": [
   "Компактний корпус",
   "Найнижча ціна на старті серед моделей 2600 (до $50)",
   "Цікаві варіанти «веселки»"
  ],
  "cons": [
   "Пізніші комплекти мали різний вміст (у Європі джойпад CX-78 замість джойстика)",
   "Ціни на ринку нижчі, але сильно залежать від комплекту"
  ],
  "market": {
   "loose": 39.66,
   "range": [
    21.5,
    75.2
   ],
   "date": "2026-09-19",
   "src": "https://www.pricecharting.com/game/atari-2600/atari-2600-system-junior",
   "what": "Atari 2600 System [Junior], лише консоль або з джойстиками; без лотів з іграми, коробок, модифікованих і «без тесту»"
  },
  "src": [
   [
    "Wikipedia: Atari 2600 hardware",
    "https://en.wikipedia.org/wiki/Atari_2600_hardware"
   ],
   [
    "PriceCharting: Junior",
    "https://www.pricecharting.com/game/atari-2600/atari-2600-system-junior"
   ]
  ]
 },
 "a2600|Joystick CX40": {
  "desc": "Стандартний джойстик Atari 2600: вісім напрямків і одна кнопка. Замінив раніший CX10, який ішов у комплекті з консоллю.",
  "compat": [
   [
    "Консолі",
    "Atari 2600 і 7800; джойстики сумісного типу підходять також до Commodore VIC-20, C64/C128, Amiga, Atari 8-біт і ST, Amstrad CPC, MSX та кількох японських комп’ютерів"
   ],
   [
    "Sega",
    "Master System і Genesis приймають їх в іграх, яким достатньо однієї кнопки"
   ],
   [
    "Обмеження",
    "Один джойстик має лише одну кнопку; з адаптерами працює на Plus/4, C16, ZX81, ZX Spectrum"
   ]
  ],
  "fits": [
   [
    "«Heavy Sixer»",
    "yes",
    "порти DE-9"
   ],
   [
    "Чотири перемикачі",
    "yes",
    "порти DE-9"
   ],
   [
    "Darth Vader",
    "yes",
    "порти DE-9"
   ],
   [
    "Atari 2600 Jr.",
    "yes",
    "порти DE-9; у пізніх європейських комплектах був джойпад CX-78"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Atari 2600 hardware",
    "https://en.wikipedia.org/wiki/Atari_2600_hardware"
   ]
  ]
 },
 "a2600|Paddle-контролери": {
  "desc": "Пара контролерів-«кручалок» CX30 для одновимірних ігор (Pong, Breakout, Circus Atari). Колесо має обмежений хід.",
  "compat": [
   [
    "Консолі",
    "Atari 2600 (усі ревізії)"
   ],
   [
    "Ігри",
    "Pong, Breakout, Circus Atari та інші ігри з одновимірним рухом"
   ],
   [
    "Обмеження",
    "Колесо зупиняється на межі ходу, тому для безперервного обертання потрібен Driving Controller"
   ]
  ],
  "fits": [
   [
    "«Heavy Sixer»",
    "yes",
    "стандартні порти DE-9"
   ],
   [
    "Чотири перемикачі",
    "yes",
    "стандартні порти DE-9"
   ],
   [
    "Darth Vader",
    "yes",
    "стандартні порти DE-9"
   ],
   [
    "Atari 2600 Jr.",
    "yes",
    "стандартні порти DE-9"
   ]
  ],
  "market": {
   "loose": 17.25,
   "range": [
    7.99,
    25
   ],
   "date": "2026-08-13",
   "src": "https://www.pricecharting.com/game/atari-2600/atari-2600-paddle-controller-set",
   "what": "Atari 2600 Paddle Controller Set (пара), без бездротових і комплектів з іншими аксесуарами"
  },
  "src": [
   [
    "Wikipedia: Atari 2600 hardware",
    "https://en.wikipedia.org/wiki/Atari_2600_hardware"
   ],
   [
    "PriceCharting: Paddle Controller Set",
    "https://www.pricecharting.com/game/atari-2600/atari-2600-paddle-controller-set"
   ]
  ]
 },
 "a2600|Driving Controller": {
  "desc": "Контролер CX20 схожий на paddle, але колесо крутиться безперервно, що придатно для ігор з виглядом зверху на трасу (Indy 500). Один контролер на порт.",
  "compat": [
   [
    "Консолі",
    "Atari 2600 (усі ревізії)"
   ],
   [
    "Ігри",
    "Indy 500 та інші ігри з безперервним обертанням"
   ],
   [
    "Обмеження",
    "Є окремий тип контролера: paddle має колесо з обмеженим ходом"
   ]
  ],
  "fits": [
   [
    "«Heavy Sixer»",
    "yes",
    "стандартні порти DE-9"
   ],
   [
    "Чотири перемикачі",
    "yes",
    "стандартні порти DE-9"
   ],
   [
    "Darth Vader",
    "yes",
    "стандартні порти DE-9"
   ],
   [
    "Atari 2600 Jr.",
    "yes",
    "стандартні порти DE-9"
   ]
  ],
  "market": {
   "loose": 16.35,
   "range": [
    7.88,
    29.99
   ],
   "date": "2026-10-09",
   "src": "https://www.pricecharting.com/game/atari-2600/driving-controller",
   "what": "Driving Controller; без лотів «без тесту», пар і явних викидів"
  },
  "src": [
   [
    "Wikipedia: Atari 2600 hardware",
    "https://en.wikipedia.org/wiki/Atari_2600_hardware"
   ],
   [
    "PriceCharting: Driving Controller",
    "https://www.pricecharting.com/game/atari-2600/driving-controller"
   ]
  ]
 },
 "a5200|4-port": {
  "desc": "Оригінальна модель Atari 5200 (жовтень 1982) із чотирма портами контролерів. Має автоматичний перемикач на телевізор, а єдиний кабель-RF-адаптер несе і живлення, і відеосигнал. Більшість таких консолей без модифікації не працюють з адаптером для картриджів 2600.",
  "spec": "4 порти контролерів · автоперемикач RF · живлення через RF-кабель · $299,95 на старті",
  "specs": {
   "Рік": "жовтень 1982",
   "Порти контролерів": "4",
   "Живлення": "через автоперемикач RF-кабель",
   "Відео": "автоперемикач на ТВ",
   "Адаптер 2600": "потребує модифікації"
  },
  "pros": [
   "Чотири порти контролерів",
   "Автоматичний перемикач ТВ у комплекті"
  ],
  "cons": [
   "Без модифікації не підтримує адаптер 2600",
   "Живлення йде через RF-кабель разом з відео",
   "Контролери 5200 не самоцентруються"
  ],
  "market": {
   "loose": 69.04,
   "range": [
    74.99,
    170
   ],
   "date": "2026-07-07",
   "src": "https://www.pricecharting.com/game/31661",
   "what": "Atari 5200 System (загальна сторінка для обох версій; діапазон за кількома лотами 4-port, мало продажів)"
  },
  "src": [
   [
    "Wikipedia: Atari 5200",
    "https://en.wikipedia.org/wiki/Atari_5200"
   ],
   [
    "AtariHQ: відмінності 4-port і 2-port",
    "https://www.atarihq.com/5200/5200faq/04_08.html"
   ],
   [
    "PriceCharting: Atari 5200 System",
    "https://www.pricecharting.com/game/31661"
   ]
  ]
 },
 "a5200|2-port": {
  "desc": "Спрощена ревізія 1983 року: два порти контролерів, звичайний зовнішній блок живлення й стандартний RF-адаптер без автоперемикача. Роз’єм для картриджів змінено під адаптер 2600, який з цією версією працює без доробки.",
  "spec": "2 порти контролерів · окремий блок живлення · без автоперемикання RF · адаптер 2600 працює без доробки",
  "specs": {
   "Рік": "1983",
   "Порти контролерів": "2",
   "Живлення": "окремий звичайний блок",
   "Відео": "стандартний RF-адаптер, без автоперемикання",
   "Адаптер 2600": "працює без модифікації"
  },
  "pros": [
   "Працює з адаптером 2600 без доробки",
   "Окремий блок живлення",
   "Простіша конструкція"
  ],
  "cons": [
   "Лише два порти контролерів",
   "Немає автоперемикача ТВ",
   "Ті самі проблемні контролери, що й у 4-port"
  ],
  "market": {
   "loose": 69.04,
   "range": [
    53,
    119.99
   ],
   "date": "2026-06-14",
   "src": "https://www.pricecharting.com/game/31661",
   "what": "Atari 5200 System (загальна сторінка для обох версій; діапазон за лотами 2-port, без «без тесту», коробок і зламаних)"
  },
  "src": [
   [
    "Wikipedia: Atari 5200",
    "https://en.wikipedia.org/wiki/Atari_5200"
   ],
   [
    "AtariHQ: відмінності 4-port і 2-port",
    "https://www.atarihq.com/5200/5200faq/04_08.html"
   ],
   [
    "PriceCharting: Atari 5200 System",
    "https://www.pricecharting.com/game/31661"
   ]
  ]
 },
 "a5200|Контролер 5200": {
  "desc": "Рідний контролер консолі: аналоговий джойстик на 360°, цифрова клавіатура, по дві кнопки вогню з кожного боку та клавіші Start, Pause і Reset. Джойстик не центрується самостійно (гумова «пелюстка» замість пружин), а гнучка плата в конструкції нестійка, тож критика на нього була різкою.",
  "compat": [
   [
    "Консолі",
    "Atari 5200 (обидві версії)"
   ],
   [
    "Керування",
    "аналоговий джойстик 360°, цифрова клавіатура, дві кнопки вогню з кожного боку, Start / Pause / Reset"
   ],
   [
    "Обмеження",
    "Джойстик не самоцентрується; IGN поставив його на 10 місце серед найгірших контролерів"
   ]
  ],
  "fits": [
   [
    "4-port",
    "yes",
    "усі чотири порти"
   ],
   [
    "2-port",
    "yes",
    "обидва порти"
   ]
  ],
  "market": {
   "loose": 24.98,
   "range": [
    9,
    50
   ],
   "date": "2026-10-05",
   "src": "https://www.pricecharting.com/fr/game/atari-5200/atari-5200-controller",
   "what": "Atari 5200 Controller, оригінал; без відновлених плат, Competition Pro і муфт"
  },
  "src": [
   [
    "Wikipedia: Atari 5200",
    "https://en.wikipedia.org/wiki/Atari_5200"
   ],
   [
    "PriceCharting: Atari 5200 Controller",
    "https://www.pricecharting.com/fr/game/atari-5200/atari-5200-controller"
   ]
  ]
 },
 "a7800|7800 (обмежений випуск)": {
  "desc": "Перша версія Atari 7800: проєкт анонсували в травні 1984 року (початкова назва Atari 3600), але загальний випуск відклали, бо Джек Трамієл купив споживчий підрозділ Atari. Початкова материнська плата має бічний порт розширення. У Wikipedia цей випуск «обмеженим» не названо.",
  "spec": "Початкова ревізія з бічним портом розширення · сумісна з 2600",
  "specs": {
   "Рік": "анонс 1984 (продаж 1986)",
   "Порт розширення": "є, бічний (у початковій версії)",
   "Сумісність з 2600": "майже всі картриджі",
   "POKEY": "немає в консолі, може бути в картриджі",
   "Порти контролерів": "2"
  },
  "pros": [
   "Перша консоль зі зворотною сумісністю",
   "Порт розширення в початковій ревізії",
   "Запускає майже всі картриджі 2600"
  ],
  "cons": [
   "Нема вбудованого POKEY (звук покращують картриджі)",
   "Випуск відкладено через зміну власника Atari",
   "У режимі 2600 процесор уповільнюється до 1,19 МГц"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Atari 7800",
    "https://en.wikipedia.org/wiki/Atari_7800"
   ]
  ]
 },
 "a7800|7800 ProSystem": {
  "desc": "Основний випуск, нею Atari вийшла на ринок США навесні 1986 року. У другій і третій ревізіях материнської плати порт розширення прибрали (на корпусі лишилося заглиблення). Працює з бібліотекою 2600 і з джойстиком ProLine на дві кнопки.",
  "spec": "Масовий випуск 1986 · порт розширення прибрано · сумісна з 2600",
  "specs": {
   "Рік": "1986",
   "Порт розширення": "прибрано у 2-й і 3-й ревізіях",
   "Сумісність з 2600": "майже всі картриджі",
   "POKEY": "немає в консолі, може бути в картриджі",
   "Порти контролерів": "2"
  },
  "pros": [
   "Сумісна з бібліотекою 2600",
   "Підтримує світловий пістолет XG-1"
  ],
  "cons": [
   "Порт розширення відсутній",
   "Без POKEY у консолі звук покращується лише картриджами, що його містять"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Atari 7800",
    "https://en.wikipedia.org/wiki/Atari_7800"
   ]
  ]
 },
 "a7800|Joystick 7800": {
  "desc": "Двокнопковий джойстик ProLine: його розробили для 2600 і анонсували 1983-го, але випустили лише з 7800. Права кнопка вогню працює окремо лише в окремих іграх 7800, в інших дублює ліву. У Європі в комплекті йшов джойпад.",
  "compat": [
   [
    "Консолі",
    "Atari 7800"
   ],
   [
    "Кнопки",
    "Права кнопка окрема лише в деяких іграх 7800; для ігор 2600 підходить будь-яка з двох"
   ],
   [
    "Обмеження",
    "З Sega Master System не працює; контролери Sega не вмикають двокнопковий режим 7800"
   ]
  ],
  "fits": [
   [
    "7800 (обмежений випуск)",
    "yes",
    "фізично сумісний із 7800"
   ],
   [
    "7800 ProSystem",
    "yes",
    "фізично сумісний із 7800"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Atari 7800",
    "https://en.wikipedia.org/wiki/Atari_7800"
   ]
  ]
 },
 "lynx|Lynx I": {
  "desc": "Оригінальна Atari Lynx (1989): перша портативна консоль із кольоровим підсвіченим екраном 3,5″. Стартувала за $179,95. Має моно-вихід на навушники, процесор VL65NC02 і працює приблизно 4–5 годин від батарей.",
  "spec": "Екран 3,5″ · 4–5 год · моно в навушниках · $179,95",
  "specs": {
   "Рік": "1989",
   "Екран": "3,5″, кольоровий з підсвіткою",
   "Автономність": "4–5 год",
   "Навушники": "моно",
   "Процесор": "VL65NC02 (до 4 МГц)",
   "Ціна на старті": "$179,95"
  },
  "pros": [
   "Перша портативна консоль із кольоровим екраном із підсвіткою",
   "Оригінальна модель, цінується колекціонерами"
  ],
  "cons": [
   "Більша й громіздкіша за Lynx II",
   "Коротша робота від батарей, ніж у Lynx II",
   "Навушники лише моно"
  ],
  "market": {
   "loose": 180.01,
   "range": [
    149.99,
    208.89
   ],
   "date": "2026-04-23",
   "src": "https://www.pricecharting.com/game/atari-lynx/atari-lynx-console",
   "what": "Atari Lynx Console (Lynx I, PAG-0201); лише консоль або з 1 грою, без лотів з запчастинами, «без тесту», модів і коробок"
  },
  "src": [
   [
    "Wikipedia: Atari Lynx",
    "https://en.wikipedia.org/wiki/Atari_Lynx"
   ],
   [
    "PriceCharting: Atari Lynx Console",
    "https://www.pricecharting.com/game/atari-lynx/atari-lynx-console"
   ]
  ]
 },
 "lynx|Lynx II": {
  "desc": "Оновлена Lynx 1991 року: менший, стильніший корпус із гумовими накладками для рук, чіткіший екран і режим економії, що вимикає підсвітку. Має стереовихід у навушниках, працює 5–6 годин і коштувала $99 без аксесуарів.",
  "spec": "Екран 3,5″ · 5–6 год · стерео в навушниках · $99",
  "specs": {
   "Рік": "1991",
   "Екран": "3,5″, кольоровий з підсвіткою (чіткіший, з режимом економії)",
   "Автономність": "5–6 год",
   "Навушники": "стерео",
   "Процесор": "65C02 з усіма інструкціями",
   "Ціна на старті": "$99 (без аксесуарів)"
  },
  "pros": [
   "Менша й зручніша, з гумовими накладками",
   "Стереозвук у навушниках",
   "Довша робота від батарей, чіткіший екран"
  ],
  "cons": [
   "Ринкові ціни на неї високі"
  ],
  "market": {
   "loose": 189.99,
   "range": [
    127.5,
    250
   ],
   "date": "2026-09-21",
   "src": "https://www.pricecharting.com/fr/game/atari-lynx/atari-lynx-ii-console",
   "what": "Atari Lynx II Console; лише консоль або з однією грою, без лотів з проблемним екраном, запчастинами, модів і коробок"
  },
  "src": [
   [
    "Wikipedia: Atari Lynx",
    "https://en.wikipedia.org/wiki/Atari_Lynx"
   ],
   [
    "PriceCharting: Atari Lynx II Console",
    "https://www.pricecharting.com/fr/game/atari-lynx/atari-lynx-ii-console"
   ]
  ]
 },
 "jaguar|Jaguar CD": {
  "desc": "CD-приставка для Atari Jaguar, випущена 21 вересня 1995 року за $149,95 і знята з виробництва 1996-го. Вставляється в слот картриджів зверху консолі, має власний слот для картриджів, дисковод 2× і вбудований Virtual Light Machine Джеффа Мінтера. Вийшло лише 13 комерційних ігор.",
  "compat": [
   [
    "Консоль",
    "Atari Jaguar: вставляється в слот картриджів зверху"
   ],
   [
    "Диски",
    "Власний формат на основі audio CD, до 790 МБ; програє й аудіодиски"
   ],
   [
    "Комплект",
    "Blue Lightning, Vid Grid, диск із саундтреком Tempest 2000, демо Myst; картридж Memory Track для збережень"
   ],
   [
    "Обмеження",
    "Лише 13 комерційних ігор; планова плата Sigma Designs для ПК так і не вийшла"
   ]
  ],
  "market": {
   "loose": 1079.77,
   "range": [
    999,
    1299
   ],
   "date": "2026-12-14",
   "src": "https://www.pricecharting.com/game/31662",
   "what": "Jaguar CD System; лише модуль, без лотів з коробкою, «без тесту» й комплектів із консоллю"
  },
  "src": [
   [
    "Wikipedia: Atari Jaguar CD",
    "https://en.wikipedia.org/wiki/Atari_Jaguar_CD"
   ],
   [
    "PriceCharting: Jaguar CD System",
    "https://www.pricecharting.com/game/31662"
   ]
  ]
 },
 "jaguar|Jaguar Controller": {
  "desc": "Комплектний контролер PowerPad: 17 кнопок, тобто три основні, цифровий блок із 12 клавіш, Pause, Option і хрестовина. Пластикові накладки на клавіатуру підписують функції кнопок у конкретній грі. Пізніша версія вийшла дешевшою: тонший шнур, чорні кнопки та простіша хрестовина.",
  "compat": [
   [
    "Консолі",
    "Atari Jaguar"
   ],
   [
    "Клавіатура",
    "12-кнопковий блок і накладки для окремих ігор (наприклад, вибір зброї в Doom)"
   ],
   [
    "Обмеження",
    "IGN у 2006 р. назвав його найгіршим контролером за розкладкою як у телефона й малою кількістю кнопок дії; Pro Controller із ще трьома кнопками й двома тригерами продавався окремо"
   ]
  ],
  "market": {
   "loose": 74.99,
   "range": [
    28,
    79.98
   ],
   "date": "2026-08-17",
   "src": "https://www.pricecharting.com/game/jaguar/atari-jaguar-controller",
   "what": "Atari Jaguar Controller; без накладок, 6-кнопкових і неоригінальних, діапазон поза 6-кнопковим лотом $374,99"
  },
  "src": [
   [
    "Wikipedia: Atari Jaguar",
    "https://en.wikipedia.org/wiki/Atari_Jaguar"
   ],
   [
    "PriceCharting: Atari Jaguar Controller",
    "https://www.pricecharting.com/game/jaguar/atari-jaguar-controller"
   ]
  ]
 },
 "intv|Intellivision II": {
  "desc": "Дешевша й компактніша переробка Mattel: зовнішній блок живлення, довші шнури й знімні контролери з плоскою мембранною клавіатурою замість гумової. Wikipedia датує випуск весною 1983 року. Після зміни Exec ROM деякі ігри Coleco та Electric Company Word Fun перестали працювати, а ігри спершу в комплекті не йшли.",
  "spec": "Компактна · знімні контролери з мембранною клавіатурою · $150, знижено до $69 у 1983",
  "specs": {
   "Рік": "1982–1983 (за Wikipedia: весна 1983)",
   "Ціна на старті": "$150 (знижено до $69)",
   "Контролери": "знімні, мембранна клавіатура",
   "Живлення": "зовнішній блок AC",
   "Сумісність ігор": "частина ігор Coleco й Electric Company Word Fun не запускається"
  },
  "pros": [
   "Компактніший, легший у виробництві й обслуговуванні",
   "Довші шнури контролерів, які можна відключити",
   "Низька ціна після зниження до $69"
  ],
  "cons": [
   "Деякі ігри (Coleco, Word Fun) не працюють через зміну Exec ROM",
   "Мембранна клавіатура замість гумової",
   "На старті не йшла гра в комплекті"
  ],
  "market": {
   "loose": 91.05,
   "range": [
    74,
    140
   ],
   "date": "2025-07-14",
   "src": "https://www.pricecharting.com/game/intellivision/intellivision-ii-system",
   "what": "Intellivision II System; лише консоль чи з іграми, без System Changer, контролерів і лотів «без тесту» (мало продажів, дані застарілі)"
  },
  "src": [
   [
    "Wikipedia: Intellivision",
    "https://en.wikipedia.org/wiki/Intellivision"
   ],
   [
    "PriceCharting: Intellivision II System",
    "https://www.pricecharting.com/game/intellivision/intellivision-ii-system"
   ]
  ]
 },
 "intv|Intellivision Flashback": {
  "desc": "Міні-консоль AtGames за ліцензією Intellivision Productions, що вийшла 1 жовтня 2014 року. Має два нових контролери з розкладкою як в оригіналу, 60 вбудованих емульованих ігор (61 у Dollar General) і зразкові накладки для 10 ігор. Ігор, що потребують ліцензій третіх сторін, у ній немає.",
  "spec": "Ретро-консоль із 60 вбудованими іграми · 2 контролери · 2014",
  "specs": {
   "Рік": "2014",
   "Ціна на старті": "не вказано в джерелах",
   "Контролери": "2 нових, розкладка як в оригіналу",
   "Живлення": "не вказано в джерелах",
   "Ігри": "60 вбудованих (61 в Dollar General)"
  },
  "pros": [
   "Одразу 60 ігор",
   "Два контролери в комплекті",
   "Накладки для 10 ігор"
  ],
  "cons": [
   "Немає ігор, що потребують ліцензій третіх сторін",
   "Ігри вбудовані й емульовані, а не на оригінальному залізі"
  ],
  "market": {
   "loose": 65.07,
   "range": [
    50,
    85
   ],
   "date": "2025-11-01",
   "src": "https://www.pricecharting.com/game/intellivision/intellivision-flashback-classic-game-console",
   "what": "IntelliVision Flashback Classic Game Console; без лотів з іграми, накладками й Collector's Edition (дані застарілі)"
  },
  "src": [
   [
    "Wikipedia: Intellivision",
    "https://en.wikipedia.org/wiki/Intellivision"
   ],
   [
    "PriceCharting: Flashback Classic Game Console",
    "https://www.pricecharting.com/game/intellivision/intellivision-flashback-classic-game-console"
   ]
  ]
 },
 "intv|Intellivoice": {
  "desc": "Модуль синтезу мовлення (1982, знятий 1983-го): підключається до бічного слота картриджів Intellivision, а ігри з підтримкою голосу вставляються в слот праворуч на самому модулі. Wikipedia називає чотири-п’ять ігор: Space Spartans, Bomb Squad, B-17 Bomber, Tron: Solar Sailer (та World Series Major League Baseball для власників ECS).",
  "compat": [
   [
    "Консолі",
    "Оригінальна Intellivision (бічний слот картриджів)"
   ],
   [
    "Ігри",
    "Space Spartans, Bomb Squad, B-17 Bomber, Tron: Solar Sailer; World Series Major League Baseball озвучена для тих, хто має ECS разом з Intellivoice"
   ],
   [
    "Обмеження",
    "Сумісність з Intellivision II джерела не підтверджують; модуль знято 1983 року"
   ]
  ],
  "fits": [
   [
    "Intellivision II",
    "partial",
    "Wikipedia не підтверджує сумісність; згадує лише перероблений модуль із каталогу 1983 року, який не вироблявся"
   ],
   [
    "Intellivision Flashback",
    "no",
    "міні-консоль із вбудованими іграми, слота для модуля в описі немає"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Intellivoice",
    "https://en.wikipedia.org/wiki/Intellivoice"
   ],
   [
    "Wikipedia: Intellivision",
    "https://en.wikipedia.org/wiki/Intellivision"
   ]
  ]
 },
 "intv|ECS": {
  "desc": "Entertainment Computer System (спершу LUCKI): дешевша заміна скасованого Keyboard Component, випущена наприкінці грудня 1983 року як Intellivision Computer Module. Додає 2 КБ RAM, простий BASIC, інтерфейси касети й принтера та другий звуковий чип, а з 49-клавішною клавіатурою перетворює приставку на синтезатор. Вийшло шість ігор.",
  "compat": [
   [
    "Консолі",
    "Intellivision"
   ],
   [
    "Можливості",
    "2 КБ RAM, простий BASIC, інтерфейси касети й принтера, другий звуковий чип"
   ],
   [
    "Додатково",
    "Необов’язкова 49-клавішна клавіатура для режиму синтезатора; шість ігор"
   ]
  ],
  "fits": [
   [
    "Intellivision II",
    "partial",
    "у джерелах (Wikipedia, PriceCharting) прямо не підтверджено; на PriceCharting є лот модуля «для Intellivision II»"
   ],
   [
    "Intellivision Flashback",
    "no",
    "міні-консоль із вбудованими іграми"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Intellivision",
    "https://en.wikipedia.org/wiki/Intellivision"
   ],
   [
    "PriceCharting: Intellivision Computer Adapter",
    "https://videogames.pricecharting.com/game/intellivision/intellivision-computer-adapter"
   ]
  ]
 },
 "intv|Controller": {
  "desc": "Рідний контролер Intellivision: 12-кнопкова цифрова клавіатура, чотири бічні кнопки дії й диск керування на 16 напрямків. Пластикові накладки на клавіатуру підписують функції в конкретних іграх.",
  "compat": [
   [
    "Консолі",
    "Intellivision та Intellivision II"
   ],
   [
    "Керування",
    "цифровий блок із 12 кнопок, 4 бічні кнопки, диск на 16 напрямків"
   ],
   [
    "Накладки",
    "Пластикові накладки на клавіатуру для кожної гри"
   ]
  ],
  "fits": [
   [
    "Intellivision II",
    "yes",
    "контролери II знімні, мембранна клавіатура"
   ],
   [
    "Intellivision Flashback",
    "no",
    "консоль має два власні нові контролери"
   ]
  ],
  "market": {
   "loose": 23.5,
   "range": [
    7.5,
    35
   ],
   "date": "2026-09-04",
   "src": "https://www.pricecharting.com/pt/game/intellivision/intellivision-controller",
   "what": "Intellivision Controller; без накладок, корпусів без плати, QUIK-STIK, кастомних і запчастин"
  },
  "src": [
   [
    "Wikipedia: Intellivision",
    "https://en.wikipedia.org/wiki/Intellivision"
   ],
   [
    "PriceCharting: Intellivision Controller",
    "https://www.pricecharting.com/pt/game/intellivision/intellivision-controller"
   ]
  ]
 },
 "colecovision|ADAM": {
  "desc": "Комп’ютерна версія ColecoVision (жовтень 1983, близько $700): продавалась і як окремий комп’ютер, і як Expansion Module #3, що перетворює консоль на Adam. У комплекті повнохідна клавіатура, касетний накопичувач Digital Data Pack, друкарка й один контролер у стилі ColecoVision. Сумісна з іграми й аксесуарами ColecoVision, але через браковані партії й ненадійну друкарку стала дорогою невдачею: Coleco припинила її випуск у січні 1985 року.",
  "spec": "Z80A 3,58 МГц · 64 КБ RAM · касетний накопичувач 256 КБ · друкарка · близько $700",
  "specs": {
   "Рік": "жовтень 1983",
   "Ціна": "близько $700 (інфобокс $725)",
   "Процесор": "Zilog Z80A, 3,58 МГц",
   "Пам’ять": "64 КБ RAM + 16 КБ відеопам’яті",
   "Накопичувач": "Digital Data Pack, 256 КБ на касету",
   "Периферія": "клавіатура, друкарка ромашка, 1 контролер"
  },
  "pros": [
   "Сумісна з іграми й аксесуарами ColecoVision",
   "Повна клавіатура й друкарка в комплекті",
   "Дозволяла перетворити консоль на комп’ютер"
  ],
  "cons": [
   "Багато ранніх екземплярів були браковані",
   "Друкарка ненадійна, а без неї система не працювала",
   "Запуск міг стерти носії поруч із накопичувачем; багато повернень"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Coleco Adam",
    "https://en.wikipedia.org/wiki/Coleco_Adam"
   ],
   [
    "Wikipedia: ColecoVision",
    "https://en.wikipedia.org/wiki/ColecoVision"
   ]
  ]
 },
 "colecovision|Expansion Module #1": {
  "desc": "Модуль, що вмикається в роз’єм Expansion Module Interface на передній панелі ColecoVision і дає змогу грати в картриджі Atari 2600 та користуватися їхніми контролерами. Atari подала в суд, але Coleco уклала мирову угоду з ліцензією на патенти за роялті.",
  "compat": [
   [
    "Консолі",
    "ColecoVision"
   ],
   [
    "Ігри",
    "Картриджі Atari 2600 і контролери 2600"
   ],
   [
    "Обмеження",
    "Список несумісних ігор у джерелах не наведено; існували регіональні версії модуля (2405 США, 2405-CA Канада, 7451-8 Велика Британія, 240520 ЄС тощо)"
   ]
  ],
  "fits": [
   [
    "ADAM",
    "partial",
    "Wikipedia каже, що ADAM сумісна з аксесуарами ColecoVision, але щодо цього модуля прямо не сказано"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: ColecoVision",
    "https://en.wikipedia.org/wiki/ColecoVision"
   ],
   [
    "ColecoVision/ADAM: Expansion Module #1",
    "https://www.colecovisionadam.com/Coleco/ColecoVision/EXP1.php"
   ]
  ]
 },
 "colecovision|Controller": {
  "desc": "Стандартний контролер ColecoVision: джойстик і цифрова клавіатура. Окремо Coleco випускала Super Action Controller Set (вересень 1983) з кулькоподібним джойстиком, чотирма кнопками, 12-кнопковою клавіатурою та «speed roller».",
  "compat": [
   [
    "Консолі",
    "ColecoVision, ADAM"
   ],
   [
    "Керування",
    "джойстик і цифрова клавіатура"
   ],
   [
    "Додатково",
    "Super Action Controller Set і Expansion Module #2 (кермо з педаллю-перемикачем) для окремих ігор"
   ]
  ],
  "fits": [
   [
    "ADAM",
    "yes",
    "ADAM має один контролер у стилі ColecoVision в комплекті, сумісна з аксесуарами ColecoVision"
   ]
  ],
  "market": {
   "loose": 24.5,
   "range": [
    13.56,
    35
   ],
   "date": "2026-10-16",
   "src": "https://www.pricecharting.com/ru/game/colecovision/colecovision-controller",
   "what": "ColecoVision Controller; без боксових, 3D-друкованих, аркадних і Prostick, без лотів «без тесту»"
  },
  "src": [
   [
    "Wikipedia: ColecoVision",
    "https://en.wikipedia.org/wiki/ColecoVision"
   ],
   [
    "PriceCharting: ColecoVision Controller",
    "https://www.pricecharting.com/ru/game/colecovision/colecovision-controller"
   ]
  ]
 }
});

Object.assign(VARDATA, {
 "gb|Game Boy (DMG-01)": {
  "desc": "Оригінальна модель 1989 року з великим сіро-зеленим корпусом і чотирма батарейками AA. Екран відображає чотири відтінки зеленого; роз’єм зв’язку більший, ніж у пізніших моделей.",
  "spec": "Екран 2,5″ 160×144 · 220 г · 4×AA, до 30 год",
  "specs": {
   "Екран": "2,5″ STN LCD, 160×144, 4 відтінки зеленого",
   "Вага": "220 г",
   "Розміри": "90×148×32 мм",
   "Живлення": "4×AA, до 30 год",
   "Підсвітка": "ні",
   "Роз’єм зв’язку": "великий (оригінальний)"
  },
  "pros": [
   "Найтриваліша робота від батарейок серед трьох моделей",
   "Запускає всі ігри Game Boy",
   "Міцний корпус"
  ],
  "cons": [
   "Найбільша й найважча модель",
   "Зелений екран із помітним розмиттям рухів",
   "Без підсвітки"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Game Boy",
    "https://en.wikipedia.org/wiki/Game_Boy"
   ]
  ]
 },
 "gb|Game Boy Pocket": {
  "desc": "Компактніша модель 1996 року: майже вдвічі легша, живиться від двох батарейок AAA. Екран FSTN із чорно-білою картинкою та меншим розмиттям, але менш тривала робота від батарейок. Роз’єм зв’язку менший, тож для лінку з оригінальним Game Boy потрібен адаптер.",
  "spec": "Екран 2,5″ FSTN · 125 г · 2×AAA, до 10 год",
  "specs": {
   "Екран": "2,5″ FSTN LCD, 160×144, чорно-білий",
   "Вага": "125 г",
   "Розміри": "77,6×127,6×25,3 мм",
   "Живлення": "2×AAA, до 10 год",
   "Підсвітка": "ні",
   "Роз’єм зв’язку": "малий (потрібен адаптер до DMG)"
  },
  "pros": [
   "Майже вдвічі легша за оригінал",
   "Менше розмиття на екрані, справжній чорно-білий",
   "Влазить у кишеню"
  ],
  "cons": [
   "Батарейки вистачає приблизно на 10 год",
   "Без підсвітки",
   "Для лінку з DMG потрібен адаптер"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Game Boy",
    "https://en.wikipedia.org/wiki/Game_Boy"
   ]
  ]
 },
 "gb|Game Boy Light": {
  "desc": "Версія Pocket з електролюмінесцентною підсвіткою, випущена в 1998 році лише в Японії. Корпус трохи більший за Pocket, живлення від двох батарейок AA; з увімкненою підсвіткою працює до 12 годин.",
  "spec": "Екран 2,5″ FSTN з підсвіткою · 138 г · 2×AA, до 12 год з підсвіткою",
  "specs": {
   "Екран": "2,5″ FSTN LCD, 160×144, з підсвіткою",
   "Вага": "138 г",
   "Розміри": "80×135×27 мм",
   "Живлення": "2×AA, 12–20 год",
   "Підсвітка": "так, електролюмінесцентна",
   "Роз’єм зв’язку": "малий"
  },
  "pros": [
   "Єдина модель Game Boy із підсвіткою до GBA SP",
   "Довша робота від батарейок, ніж у Pocket (20 год без підсвітки)"
  ],
  "cons": [
   "Продавалася лише в Японії",
   "Важча за Pocket",
   "Підсвітка має синьо-зелений відтінок"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Game Boy",
    "https://en.wikipedia.org/wiki/Game_Boy"
   ]
  ]
 },
 "gb|Super Game Boy": {
  "desc": "Картридж-адаптер для SNES (1994), у який вставляється картридж Game Boy і який виводить гру на телевізор. Додає палітри кольорів, 9 готових рамок і розширену підтримку в спеціально підготовлених іграх. Версія Super Game Boy 2 (Японія, 1998) додала роз’єм для лінк-кабелю.",
  "fits": [
   [
    "Game Boy (DMG-01)",
    "yes",
    "картриджі Game Boy працюють у SGB"
   ],
   [
    "Game Boy Pocket",
    "partial",
    "адаптер працює з картриджами; сама консоль не підключається"
   ],
   [
    "Game Boy Light",
    "partial",
    "те саме: використовуються картриджі, не консоль"
   ]
  ],
  "compat": [
   [
    "Консоль",
    "Super Nintendo (SNES)"
   ],
   [
    "Ігри",
    "Картриджі Game Boy, Game Boy Camera та двомодові картриджі Game Boy Color (в режимі Game Boy)"
   ],
   [
    "Обмеження",
    "Оригінал не підтримує лінк-кабель; працює трохи швидше за справжній Game Boy (≈2,4 % NTSC); в Super Game Boy 2 це виправлено"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Super Game Boy",
    "https://en.wikipedia.org/wiki/Super_Game_Boy"
   ]
  ]
 },
 "gb|Game Boy Camera": {
  "desc": "Картридж із вбудованою камерою (1998), що знімає чорно-білі фото. Задумувався як парний аксесуар до Game Boy Printer. Сумісний із Super Game Boy.",
  "fits": [
   [
    "Game Boy (DMG-01)",
    "yes",
    "працює як картридж Game Boy"
   ],
   [
    "Game Boy Pocket",
    "yes",
    "працює як картридж Game Boy"
   ],
   [
    "Game Boy Light",
    "yes",
    "працює як картридж Game Boy"
   ]
  ],
  "compat": [
   [
    "Консолі",
    "Game Boy та сумісні (також Super Game Boy)"
   ],
   [
    "Друк",
    "Фото можна друкувати на Game Boy Printer"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Super Game Boy",
    "https://en.wikipedia.org/wiki/Super_Game_Boy"
   ],
   [
    "Wikipedia: Game Boy Printer",
    "https://en.wikipedia.org/wiki/Game_Boy_Printer"
   ]
  ]
 },
 "gb|Game Boy Printer": {
  "desc": "Портативний термопринтер (1998) для друку зображень із понад 100 ігор Game Boy і Game Boy Color, насамперед із Game Boy Camera. Друкує монохромні наліпки на термопапері шириною 38 мм; живлення від шести батарейок AA. Папір припинили випускати.",
  "fits": [
   [
    "Game Boy (DMG-01)",
    "yes",
    "підключається через EXT-порт кабелем із комплекту"
   ],
   [
    "Game Boy Pocket",
    "yes",
    "працює з усіма моделями, крім Micro"
   ],
   [
    "Game Boy Light",
    "yes",
    "працює з усіма моделями, крім Micro"
   ]
  ],
  "compat": [
   [
    "Консолі",
    "Усі моделі Game Boy, крім Game Boy Micro (в комплекті універсальний кабель із різними роз’ємами)"
   ],
   [
    "Ігри",
    "Близько 110 ігор, зокрема Game Boy Camera, Pokémon Yellow"
   ],
   [
    "Витратні матеріали",
    "Спеціальний термопапір 38 мм; виробництво припинено"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Game Boy Printer",
    "https://en.wikipedia.org/wiki/Game_Boy_Printer"
   ]
  ]
 },
 "genesis|Genesis": {
  "desc": "Північноамериканська назва Mega Drive (1989), у ранніх ревізіях Model 1 є 9-контактний порт EXT, вихід на навушники з регулятором гучності й порт A/V OUT. За оцінкою GameTechWiki, такі консолі мають найкращий звук з усіх Genesis.",
  "market": {
   "loose": 71,
   "range": [
    37,
    109.99
   ],
   "date": "2026-12-10",
   "src": "https://www.pricecharting.com/game/sega-genesis/sega-genesis-model-1-console",
   "what": "Genesis Model 1 (без ігор у лоті; виключено «reads only», комплекти з іграми та з двома джойстиками)"
  },
  "src": [
   [
    "GameTechWiki: Sega Mega Drive/Genesis",
    "https://www.gametechwiki.com/w/index.php/Sega_Mega_Drive/Genesis"
   ],
   [
    "PriceCharting: Genesis Model 1 Console",
    "https://www.pricecharting.com/game/sega-genesis/sega-genesis-model-1-console"
   ]
  ]
 },
 "genesis|Genesis Model 2": {
  "desc": "Компактніша квадратна ревізія без виходу на навушники, з єдиним мультивиходом для відео й звуку (стерео в Північній Америці). У США та Європі має червоний індикатор живлення, у японської версії індикатора немає, а живлення вмикає повзунок.",
  "src": [
   [
    "GameTechWiki: Sega Mega Drive/Genesis",
    "https://www.gametechwiki.com/w/index.php/Sega_Mega_Drive/Genesis"
   ]
  ]
 },
 "genesis|Power Base Converter": {
  "desc": "Перехідник для запуску картриджів Master System на Mega Drive/Genesis. Працює з контролерами Master System і Genesis.",
  "fits": [
   [
    "Mega Drive",
    "partial",
    "японська й північноамериканська версії підходять лише до Model 1; для Model 2 була окрема європейська версія"
   ],
   [
    "Genesis",
    "partial",
    "північноамериканська версія підходить лише до Model 1"
   ],
   [
    "Genesis Model 2",
    "no",
    "північноамериканська й японська версії не підходять; для Європи випускали версію для Model 2"
   ]
  ],
  "src": [
   [
    "GameTechWiki: Sega Mega Drive/Genesis",
    "https://www.gametechwiki.com/w/index.php/Sega_Mega_Drive/Genesis"
   ]
  ]
 }
});

Object.assign(VARDATA, {
 "gb|Game Boy (DMG-01)": {
  "desc": "Оригінальна модель 1989 року з великим сіро-зеленим корпусом і чотирма батарейками AA. Екран відображає чотири відтінки зеленого; роз’єм зв’язку більший, ніж у пізніших моделей.",
  "spec": "Екран 2,5″ 160×144 · 220 г · 4×AA, до 30 год",
  "specs": {
   "Екран": "2,5″ STN LCD, 160×144, 4 відтінки зеленого",
   "Вага": "220 г",
   "Розміри": "90×148×32 мм",
   "Живлення": "4×AA, до 30 год",
   "Підсвітка": "ні",
   "Роз’єм зв’язку": "великий (оригінальний)"
  },
  "pros": [
   "Найтриваліша робота від батарейок серед трьох моделей",
   "Запускає всі ігри Game Boy",
   "Міцний корпус"
  ],
  "cons": [
   "Найбільша й найважча модель",
   "Зелений екран із помітним розмиттям рухів",
   "Без підсвітки"
  ],
  "market": {
   "loose": 78.5,
   "range": [
    59,
    115
   ],
   "date": "2026-12-18",
   "src": "https://www.pricecharting.com/game/gameboy/original-gameboy-system",
   "what": "Original Game Boy (DMG-01), лише консоль: без комплектів з іграми, зламаних, модифікованих і з коробкою"
  },
  "src": [
   [
    "Wikipedia: Game Boy",
    "https://en.wikipedia.org/wiki/Game_Boy"
   ]
  ]
 },
 "gb|Game Boy Pocket": {
  "desc": "Компактніша модель 1996 року: майже вдвічі легша, живиться від двох батарейок AAA. Екран FSTN із чорно-білою картинкою та меншим розмиттям, але менш тривала робота від батарейок. Роз’єм зв’язку менший, тож для лінку з оригінальним Game Boy потрібен адаптер.",
  "spec": "Екран 2,5″ FSTN · 125 г · 2×AAA, до 10 год",
  "specs": {
   "Екран": "2,5″ FSTN LCD, 160×144, чорно-білий",
   "Вага": "125 г",
   "Розміри": "77,6×127,6×25,3 мм",
   "Живлення": "2×AAA, до 10 год",
   "Підсвітка": "ні",
   "Роз’єм зв’язку": "малий (потрібен адаптер до DMG)"
  },
  "pros": [
   "Майже вдвічі легша за оригінал",
   "Менше розмиття на екрані, справжній чорно-білий",
   "Влазить у кишеню"
  ],
  "cons": [
   "Батарейки вистачає приблизно на 10 год",
   "Без підсвітки",
   "Для лінку з DMG потрібен адаптер"
  ],
  "market": {
   "loose": 59.33,
   "range": [
    46,
    119.94
   ],
   "date": "2026-08-17",
   "src": "https://www.pricecharting.com/game/gameboy/black-game-boy-pocket",
   "what": "Game Boy Pocket (чорна); діапазон за 12 останніми продажами, без модифікованих, зламаних і комплектів"
  },
  "src": [
   [
    "Wikipedia: Game Boy",
    "https://en.wikipedia.org/wiki/Game_Boy"
   ]
  ]
 },
 "gb|Game Boy Light": {
  "desc": "Версія Pocket з електролюмінесцентною підсвіткою, випущена в 1998 році лише в Японії. Корпус трохи більший за Pocket, живлення від двох батарейок AA; з увімкненою підсвіткою працює до 12 годин.",
  "spec": "Екран 2,5″ FSTN з підсвіткою · 138 г · 2×AA, до 12 год з підсвіткою",
  "specs": {
   "Екран": "2,5″ FSTN LCD, 160×144, з підсвіткою",
   "Вага": "138 г",
   "Розміри": "80×135×27 мм",
   "Живлення": "2×AA, 12–20 год",
   "Підсвітка": "так, електролюмінесцентна",
   "Роз’єм зв’язку": "малий"
  },
  "pros": [
   "Єдина модель Game Boy із підсвіткою до GBA SP",
   "Довша робота від батарейок, ніж у Pocket (20 год без підсвітки)"
  ],
  "cons": [
   "Продавалася лише в Японії",
   "Важча за Pocket",
   "Підсвітка має синьо-зелений відтінок"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Game Boy",
    "https://en.wikipedia.org/wiki/Game_Boy"
   ]
  ]
 },
 "gb|Super Game Boy": {
  "desc": "Картридж-адаптер для SNES (1994), у який вставляється картридж Game Boy і який виводить гру на телевізор. Додає палітри кольорів, 9 готових рамок і розширену підтримку в спеціально підготовлених іграх. Версія Super Game Boy 2 (Японія, 1998) додала роз’єм для лінк-кабелю.",
  "fits": [
   [
    "Game Boy (DMG-01)",
    "yes",
    "картриджі Game Boy працюють у SGB"
   ],
   [
    "Game Boy Pocket",
    "partial",
    "адаптер працює з картриджами; сама консоль не підключається"
   ],
   [
    "Game Boy Light",
    "partial",
    "те саме: використовуються картриджі, не консоль"
   ]
  ],
  "compat": [
   [
    "Консоль",
    "Super Nintendo (SNES)"
   ],
   [
    "Ігри",
    "Картриджі Game Boy, Game Boy Camera та двомодові картриджі Game Boy Color (в режимі Game Boy)"
   ],
   [
    "Обмеження",
    "Оригінал не підтримує лінк-кабель; працює трохи швидше за справжній Game Boy (≈2,4 % NTSC); в Super Game Boy 2 це виправлено"
   ]
  ],
  "market": {
   "loose": 34.99,
   "range": [
    24.95,
    42.93
   ],
   "date": "2026-12-21",
   "src": "https://www.pricecharting.com/game/super-nintendo/super-gameboy",
   "what": "Super Game Boy (лише картридж для SNES)"
  },
  "src": [
   [
    "Wikipedia: Super Game Boy",
    "https://en.wikipedia.org/wiki/Super_Game_Boy"
   ]
  ]
 },
 "gb|Game Boy Camera": {
  "desc": "Картридж із вбудованою камерою (1998), що знімає чорно-білі фото. Задумувався як парний аксесуар до Game Boy Printer. Сумісний із Super Game Boy.",
  "fits": [
   [
    "Game Boy (DMG-01)",
    "yes",
    "працює як картридж Game Boy"
   ],
   [
    "Game Boy Pocket",
    "yes",
    "працює як картридж Game Boy"
   ],
   [
    "Game Boy Light",
    "yes",
    "працює як картридж Game Boy"
   ]
  ],
  "compat": [
   [
    "Консолі",
    "Game Boy та сумісні (також Super Game Boy)"
   ],
   [
    "Друк",
    "Фото можна друкувати на Game Boy Printer"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Super Game Boy",
    "https://en.wikipedia.org/wiki/Super_Game_Boy"
   ],
   [
    "Wikipedia: Game Boy Printer",
    "https://en.wikipedia.org/wiki/Game_Boy_Printer"
   ]
  ]
 },
 "gb|Game Boy Printer": {
  "desc": "Портативний термопринтер (1998) для друку зображень із понад 100 ігор Game Boy і Game Boy Color, насамперед із Game Boy Camera. Друкує монохромні наліпки на термопапері шириною 38 мм; живлення від шести батарейок AA. Папір припинили випускати.",
  "fits": [
   [
    "Game Boy (DMG-01)",
    "yes",
    "підключається через EXT-порт кабелем із комплекту"
   ],
   [
    "Game Boy Pocket",
    "yes",
    "працює з усіма моделями, крім Micro"
   ],
   [
    "Game Boy Light",
    "yes",
    "працює з усіма моделями, крім Micro"
   ]
  ],
  "compat": [
   [
    "Консолі",
    "Усі моделі Game Boy, крім Game Boy Micro (в комплекті універсальний кабель із різними роз’ємами)"
   ],
   [
    "Ігри",
    "Близько 110 ігор, зокрема Game Boy Camera, Pokémon Yellow"
   ],
   [
    "Витратні матеріали",
    "Спеціальний термопапір 38 мм; виробництво припинено"
   ]
  ],
  "market": {
   "loose": 54.79,
   "range": [
    35,
    89.99
   ],
   "date": "2026-11-08",
   "src": "https://www.pricecharting.com/game/gameboy/game-boy-printer",
   "what": "Game Boy Printer (без комплектів із камерою, без непротестованих)"
  },
  "src": [
   [
    "Wikipedia: Game Boy Printer",
    "https://en.wikipedia.org/wiki/Game_Boy_Printer"
   ]
  ]
 },
 "gbc|Звичайні кольори": {
  "desc": "Основна лінійка Game Boy Color (1998): п’ять кольорів Berry, Grape, Kiwi, Dandelion і Teal, які складають слово COLOR на логотипі, плюс прозорий Atomic Purple. Кольоровий TFT-екран і вдвічі швидший процесор для ігор лише для GBC; грає також у всі ігри оригінального Game Boy з кольоровими палітрами.",
  "spec": "Екран 2,3″ TFT, 32 768 кольорів · 138 г · 2×AA, до 10 год",
  "specs": {
   "Екран": "2,3″ TFT, 160×144, 32 768 кольорів",
   "Вага": "138 г",
   "Розміри": "133,5×78×27,4 мм",
   "Живлення": "2×AA, до 10 год",
   "Підсвітка": "ні",
   "Інфрачервоний порт": "так"
  },
  "pros": [
   "Кольоровий екран і зворотна сумісність з іграми Game Boy",
   "Інфрачервоний порт для обміну між консолями",
   "Менша й легша за оригінальний Game Boy"
  ],
  "cons": [
   "Без підсвітки, у темряві грати важко",
   "Ігри лише для GBC не запускаються на старих Game Boy",
   "Екран менший (2,3″), ніж у DMG"
  ],
  "market": {
   "loose": 92.55,
   "range": [
    50,
    127.43
   ],
   "date": "2026-10-24",
   "src": "https://www.pricecharting.com/game/gameboy-color/game-boy-color-berry",
   "what": "Game Boy Color Berry; без комплектів, модифікованих, із дефектами та інших кольорів"
  },
  "src": [
   [
    "Wikipedia: Game Boy Color",
    "https://en.wikipedia.org/wiki/Game_Boy_Color"
   ]
  ]
 },
 "gbc|Спеціальні видання": {
  "desc": "Обмежені тематичні версії Game Boy Color 1999 року (Pokémon, Pikachu, Toy Story тощо). Знайдені джерела не розкривають, чим вони відрізняються від звичайних моделей технічно, тому тут лише загальний опис.",
  "market": null,
  "src": [
   [
    "Wikipedia: Game Boy Color",
    "https://en.wikipedia.org/wiki/Game_Boy_Color"
   ]
  ]
 },
 "gba|Game Boy Advance": {
  "desc": "Оригінальна горизонтальна модель 2001 року з великим екраном 240×160 і живленням від двох батарейок AA. Запускає ігри GBA, а також Game Boy та Game Boy Color. Екран відбивний і без підсвітки.",
  "spec": "Екран 2,9″ 240×160 · 140 г · 2×AA, до 15 год",
  "specs": {
   "Екран": "2,9″ TFT, 240×160",
   "Вага": "140 г",
   "Розміри": "82×144,5×24,5 мм",
   "Живлення": "2×AA, до 15 год",
   "Підсвітка": "ні (відбивний екран)",
   "Сумісність з GB/GBC": "так"
  },
  "pros": [
   "Сумісна з іграми Game Boy і Game Boy Color",
   "Змінні батарейки AA, до 15 год роботи",
   "Великий як на свій час екран"
  ],
  "cons": [
   "Без підсвітки, у темряві грати важко",
   "Найбільша з трьох моделей за довжиною"
  ],
  "market": {
   "loose": 57.01,
   "range": [
    67,
    69
   ],
   "date": "2025-07-26",
   "src": "https://www.pricecharting.com/game/gameboy-advance/black-gameboy-advance-system",
   "what": "Game Boy Advance чорна, лише консоль (мало продажів, дані застарілі); без комплектів, непротестованих і японських лотів"
  },
  "src": [
   [
    "Wikipedia: Game Boy Advance",
    "https://en.wikipedia.org/wiki/Game_Boy_Advance"
   ]
  ]
 },
 "gba|Game Boy Advance SP": {
  "desc": "Розкладна модель 2003 року із вбудованим акумулятором Li-ion і підсвіткою екрана. Рання версія AGS-001 має фронтальну підсвітку, а AGS-101 (2005) – яскравішу задню. Роз’єм для навушників прибрали, тож потрібен адаптер.",
  "spec": "Екран 2,9″ 240×160 з підсвіткою · 142 г · Li-ion, до 10 год із підсвіткою",
  "specs": {
   "Екран": "2,9″ TFT, 240×160",
   "Вага": "142 г",
   "Розміри": "82×84×24,4 мм (закрита)",
   "Живлення": "Li-ion, 10 год із підсвіткою, 18 год без",
   "Підсвітка": "так (AGS-001 фронтальна, AGS-101 задня)",
   "Сумісність з GB/GBC": "так"
  },
  "pros": [
   "Розкладний корпус захищає екран",
   "Підсвітка й акумулятор, що заряджається",
   "AGS-101 має яскравіший екран"
  ],
  "cons": [
   "Немає роз’єму для навушників",
   "Заряджання близько 3 год",
   "У AGS-001 підсвітка слабша, ніж у AGS-101"
  ],
  "market": {
   "loose": 149.5,
   "range": [
    99.99,
    199.99
   ],
   "date": "2026-12-15",
   "src": "https://www.pricecharting.com/game/gameboy-advance/graphite-gameboy-advance-sp-ags-101",
   "what": "GBA SP Graphite AGS-101; без AGS-001, комплектів з іграми та перероблених підсвіток"
  },
  "src": [
   [
    "Wikipedia: Game Boy Advance SP",
    "https://en.wikipedia.org/wiki/Game_Boy_Advance_SP"
   ]
  ]
 },
 "gba|Game Boy Micro": {
  "desc": "Мініатюрна модель 2005 року зі змінними лицьовими панелями й яскравим підсвіченим екраном 2″. На відміну від попередніх моделей не грає в ігри Game Boy і Game Boy Color; працює лише з картриджами GBA. Старі лінк-кабелі та бездротовий адаптер GBA не підходять.",
  "spec": "Екран 2″ з підсвіткою · 80 г · Li-ion, 5–8 год",
  "specs": {
   "Екран": "2″ TFT, 240×160",
   "Вага": "80 г",
   "Розміри": "50×101×17,2 мм",
   "Живлення": "Li-ion, до 5 год (макс. яскравість) – 8 год",
   "Підсвітка": "так, 5 рівнів",
   "Сумісність з GB/GBC": "ні"
  },
  "pros": [
   "Найменша й найлегша з моделей",
   "Яскравий підсвічений екран",
   "Змінні лицьові панелі"
  ],
  "cons": [
   "Не запускає ігри Game Boy і Game Boy Color",
   "Екран лише 2″",
   "Нестандартний роз’єм: потрібні спеціальні кабелі та адаптер"
  ],
  "market": {
   "loose": 223.01,
   "range": [
    150,
    305
   ],
   "date": "2026-09-01",
   "src": "https://www.pricecharting.com/game/gameboy-advance/gba-micro",
   "what": "Game Boy Micro; без комплектів з іграми, у коробці та з додатковими панелями"
  },
  "src": [
   [
    "Wikipedia: Game Boy Micro",
    "https://en.wikipedia.org/wiki/Game_Boy_Micro"
   ]
  ]
 },
 "gba|e-Reader": {
  "desc": "Пристрій для зчитування карток із точковим кодом (Японія 2001, США 2002): вставляється в слот картриджа GBA і має зчитувальну щілину. Читає картки з міні-іграми та вмістом, зокрема NES-ігри, які потребують кількох карток. Припинений: у Північній Америці на початку 2004 року, в Японії у вересні 2008.",
  "fits": [
   [
    "Game Boy Advance",
    "yes",
    "вставляється в слот картриджа; для лінку є прохідний роз’єм на e-Reader"
   ],
   [
    "Game Boy Advance SP",
    "yes",
    "сумісний, але не стоїть урівень; для лінку рекомендують кришку AGB-016"
   ],
   [
    "Game Boy Micro",
    "partial",
    "вставляється й має лінк-порт, але порт нестандартний: потрібен спеціальний кабель Micro"
   ]
  ],
  "compat": [
   [
    "Консолі",
    "GBA і GBA SP повністю; Game Boy Micro з обмеженням лінку; також Game Boy Player"
   ],
   [
    "Інші",
    "DS Lite: вставляється, але без лінку; оригінальний DS без модифікації не підходить"
   ],
   [
    "Картки",
    "Для NES-ігор потрібно до п’яти карток"
   ]
  ],
  "market": {
   "loose": 62.95,
   "range": [
    34.88,
    80
   ],
   "date": "2026-01-02",
   "src": "https://www.pricecharting.com/game/gameboy-advance/e-reader",
   "what": "e-Reader AGB-014 (більшість продажів 2024 р.); без наборів карток і непротестованих"
  },
  "src": [
   [
    "Wikipedia: Nintendo e-Reader",
    "https://en.wikipedia.org/wiki/Nintendo_e-Reader"
   ]
  ]
 },
 "gba|Wireless Adapter": {
  "desc": "Бездротовий адаптер GBA (Японія 2004, США 2004): вмикається в зовнішній роз’єм і замінює лінк-кабель. Радіус дії близько 3 м; у Pokémon FireRed/LeafGreen/Emerald працює до 30 гравців, у більшості інших ігор до 5. Підтримують 46 ігор.",
  "fits": [
   [
    "Game Boy Advance",
    "yes",
    "вставляється в зовнішній роз’єм"
   ],
   [
    "Game Boy Advance SP",
    "yes",
    "сумісний"
   ],
   [
    "Game Boy Micro",
    "no",
    "інший порт; для Micro випустили окрему версію адаптера в 2006 р."
   ]
  ],
  "compat": [
   [
    "Консолі",
    "GBA, GBA SP та Game Boy Player для GameCube"
   ],
   [
    "Ігри",
    "46 ігор; позначка «Wireless Adapter Compatible» є не на всіх"
   ],
   [
    "Радіус",
    "до 3 м (рекомендація Nintendo)"
   ]
  ],
  "market": {
   "loose": 19.98,
   "range": [
    13.99,
    44.42
   ],
   "date": "2026-07-16",
   "src": "https://www.pricecharting.com/game/gameboy-advance/gameboy-advance-wireless-adapter",
   "what": "Wireless Adapter AGB-015; без пар і непротестованих"
  },
  "src": [
   [
    "Wikipedia: Game Boy Advance Wireless Adapter",
    "https://en.wikipedia.org/wiki/Game_Boy_Advance_Wireless_Adapter"
   ]
  ]
 },
 "3ds|Nintendo 3DS": {
  "desc": "Оригінальна модель 2011 року з автостереоскопічним 3D-екраном без окулярів і кутастим корпусом. Менша за XL і має один аналоговий Circle Pad; другий стік можна додати аксесуаром Circle Pad Pro. Батарея тримає близько 3–5 годин.",
  "spec": "3D-екран без окулярів · батарея 3–5 год · один Circle Pad",
  "specs": {
   "Екран": "3D зверху; менший за XL (XL приблизно у 1,8 раза більший)",
   "Вага": "не знайдено в джерелах",
   "Батарея (ігри 3DS)": "3–5 год",
   "3D-екран": "так",
   "Другий стік": "ні (опційний Circle Pad Pro)",
   "Читач NFC": "ні (опційний)"
  },
  "pros": [
   "Найкомпактніша з класичних 3DS",
   "3D без окулярів",
   "Сумісна з Circle Pad Pro"
  ],
  "cons": [
   "Найменша батарея серед моделей",
   "Один стік, без ZL/ZR",
   "Екран менший, ніж у XL"
  ],
  "market": {
   "loose": 128.56,
   "range": [
    97,
    179.99
   ],
   "date": "2026-12-15",
   "src": "https://www.pricecharting.com/game/nintendo-3ds/nintendo-3ds-cosmo-black",
   "what": "Nintendo 3DS Cosmo Black; без комплектів, у коробці та інших кольорів"
  },
  "src": [
   [
    "Kotaku: нова 3DS проти старої",
    "https://kotaku.com/how-does-the-new-3ds-compare-to-the-older-one-1628391755"
   ],
   [
    "Engadget: огляд 3DS XL",
    "https://www.engadget.com/2012/07/10/nintendo-3ds-xl-review/"
   ]
  ]
 },
 "3ds|3DS XL": {
  "desc": "Збільшена модель 2012 року з матовим закругленим корпусом і екраном приблизно в 1,8 раза більшим. Внутрішня начинка та програмне забезпечення майже ті самі, що в оригіналу; батарея більша, у комплекті картка на 4 ГБ. Другого стіка немає.",
  "spec": "Екран 4,8″ · 336 г · батарея 3–6,5 год",
  "specs": {
   "Екран": "верхній 4,8″ (3D)",
   "Вага": "336 г",
   "Батарея (ігри 3DS)": "3–6,5 год",
   "3D-екран": "так",
   "Другий стік": "ні (опційний Circle Pad Pro XL)",
   "Читач NFC": "ні (опційний)"
  },
  "pros": [
   "Набагато більший екран",
   "Довша батарея, ніж в оригіналу",
   "Картка SD на 4 ГБ у комплекті"
  ],
  "cons": [
   "Важка (336 г)",
   "Піксельність екрана помітніша, бо роздільність не змінилася",
   "Другого стіка немає"
  ],
  "market": {
   "loose": 197.28,
   "range": [
    130,
    259.99
   ],
   "date": "2026-12-19",
   "src": "https://www.pricecharting.com/game/nintendo-3ds/nintendo-3ds-xl-black",
   "what": "Nintendo 3DS XL (чорна); без перешивок і комплектів"
  },
  "src": [
   [
    "Engadget: огляд 3DS XL",
    "https://www.engadget.com/2012/07/10/nintendo-3ds-xl-review/"
   ],
   [
    "Kotaku: нова 3DS проти старої",
    "https://kotaku.com/how-does-the-new-3ds-compare-to-the-older-one-1628391755"
   ]
  ]
 },
 "3ds|2DS": {
  "desc": "Спрощена модель 2013 року у вигляді моноліту без шарніра й без 3D-екрана, розрахована на молодших дітей. Обидва екрани сенсорні, динамік один, режим сну вмикається перемикачем. Камери лишилися стереоскопічними, але підтримки Circle Pad Pro немає.",
  "spec": "Моноліт без 3D · один моно-динамік · 129,99 $ при запуску",
  "specs": {
   "Екран": "два сенсорні, без шарніра",
   "Вага": "не знайдено в джерелах",
   "Батарея (ігри 3DS)": "не знайдено в джерелах",
   "3D-екран": "ні",
   "Другий стік": "ні",
   "Читач NFC": "ні (опційний)"
  },
  "pros": [
   "Міцніша конструкція без шарніра",
   "Дешевша за 3DS при запуску",
   "Сумісна з іграми 3DS у 2D"
  ],
  "cons": [
   "Немає 3D-екрана",
   "Один моно-динамік (стерео лише в навушниках)",
   "Не підтримує Circle Pad Pro"
  ],
  "market": {
   "loose": 97.48,
   "range": [
    70.13,
    119.99
   ],
   "date": "2026-12-05",
   "src": "https://www.pricecharting.com/game/nintendo-3ds/nintendo-2ds-electric-blue",
   "what": "Nintendo 2DS Electric Blue; без пошкоджених, відновлених, у коробці та комплектів з іграми"
  },
  "src": [
   [
    "Super Mario Wiki: Nintendo 2DS",
    "https://mariowiki.com/Nintendo_2DS"
   ]
  ]
 },
 "3ds|New 3DS / New 3DS XL": {
  "desc": "Оновлення 2014 року з чотирьохядерним процесором 804 МГц, 256 МБ пам’яті, правим стіком C-Stick і додатковими плечовими кнопками ZL/ZR. Має Super Stable 3D, що стежить за кутом перегляду, вбудований NFC для amiibo й слот microSD за задньою кришкою. Звичайна New 3DS має екрани 3,88″/3,33″, а XL – 4,88″/4,18″.",
  "spec": "Quad-core 804 МГц · C-Stick і ZL/ZR · NFC · New 3DS 253 г, XL 329 г",
  "specs": {
   "Екран": "New 3DS 3,88″/3,33″; XL 4,88″/4,18″",
   "Вага": "253 г (XL 329 г)",
   "Батарея (ігри 3DS)": "3,5–6 год (XL 3,5–7 год)",
   "3D-екран": "так, Super Stable 3D",
   "Другий стік": "так, C-Stick + ZL/ZR",
   "Читач NFC": "так, вбудований"
  },
  "pros": [
   "Швидший процесор і більше пам’яті",
   "C-Stick і ZL/ZR замінюють Circle Pad Pro",
   "Вбудований NFC для amiibo",
   "Super Stable 3D"
  ],
  "cons": [
   "Слот microSD під задньою кришкою (потрібно відкручувати гвинти)",
   "Звичайна New 3DS трохи важча за оригінал"
  ],
  "market": {
   "loose": 272.43,
   "range": [
    120,
    500
   ],
   "date": "2026-12-19",
   "src": "https://www.pricecharting.com/game/nintendo-3ds/new-nintendo-3ds-xl-black",
   "what": "New Nintendo 3DS XL (чорна); без зламаних, непротестованих, комплектів і лотів з іншою моделлю"
  },
  "src": [
   [
    "Wikipedia: New Nintendo 3DS",
    "https://en.wikipedia.org/wiki/New_Nintendo_3DS"
   ],
   [
    "Kotaku: нова 3DS проти старої",
    "https://kotaku.com/how-does-the-new-3ds-compare-to-the-older-one-1628391755"
   ]
  ]
 },
 "3ds|New 2DS XL": {
  "desc": "Розкладна модель 2017 року на базі New 3DS XL, але без 3D-екрана. Має ті самі екрани 4,88″/4,18″, C-Stick, тригери ZL/ZR і NFC, але легша (260 г). Мікрофон і камера розташовані на шарнірі, а динаміки в нижній половині.",
  "spec": "Екрани 4,88″/4,18″ · 260 г · без 3D · батарея 3,5–5,5 год",
  "specs": {
   "Екран": "4,88″/4,18″",
   "Вага": "260 г",
   "Батарея (ігри 3DS)": "3,5–5,5 год",
   "3D-екран": "ні",
   "Другий стік": "так, C-Stick + ZL/ZR",
   "Читач NFC": "так, вбудований"
  },
  "pros": [
   "Великі екрани і розкладний корпус",
   "C-Stick, ZL/ZR та NFC",
   "Легша за New 3DS XL"
  ],
  "cons": [
   "Немає 3D-екрана",
   "Батарея коротша, ніж у New 3DS XL"
  ],
  "market": {
   "loose": 235.08,
   "range": [
    199.99,
    284.99
   ],
   "date": "2026-12-15",
   "src": "https://www.pricecharting.com/game/nintendo-3ds/new-nintendo-2ds-xl-black-+-turquoise",
   "what": "New Nintendo 2DS XL Black + Turquoise; без зламаних і комплектів"
  },
  "src": [
   [
    "Wikiwand: New Nintendo 2DS XL",
    "https://www.wikiwand.com/en/articles/New_Nintendo_2DS_XL"
   ]
  ]
 },
 "3ds|Circle Pad Pro": {
  "desc": "Додатковий правий аналоговий стік із двома плечовими кнопками для 3DS (2012). Існує версія для звичайної 3DS і Circle Pad Pro XL для 3DS XL. Працює від власної батарейки AAA і підтримується невеликою кількістю ігор; гніздо перекриває слот картриджа та SD.",
  "fits": [
   [
    "Nintendo 3DS",
    "yes",
    "оригінальна версія Circle Pad Pro"
   ],
   [
    "3DS XL",
    "yes",
    "потрібна версія Circle Pad Pro XL"
   ],
   [
    "2DS",
    "no",
    "підтримки Circle Pad Pro немає"
   ],
   [
    "New 3DS / New 3DS XL",
    "partial",
    "C-Stick і ZL/ZR вбудовані й працюють з іграми, що підтримують аксесуар; сам аксесуар не потрібен"
   ],
   [
    "New 2DS XL",
    "partial",
    "C-Stick і ZL/ZR вбудовані; фізичне кріплення в джерелах не підтверджено"
   ]
  ],
  "compat": [
   [
    "Консолі",
    "3DS (CTR-009) і 3DS XL (SPR-009, Circle Pad Pro XL)"
   ],
   [
    "Ігри",
    "Kingdom Hearts 3D, Resident Evil: Revelations, Kid Icarus: Uprising та інші"
   ],
   [
    "Обмеження",
    "У док-станції закриті слот картриджа, слот SD, стилус і перемикач бездротового зв’язку; потрібна батарейка AAA"
   ]
  ],
  "market": {
   "loose": 42,
   "range": [
    24.95,
    49.99
   ],
   "date": "2026-11-04",
   "src": "https://www.pricecharting.com/game/nintendo-3ds/circle-pad-pro",
   "what": "Circle Pad Pro (CTR-009 разом з XL-версією SPR-009); без відкритих коробок і грипів"
  },
  "src": [
   [
    "Nintendo UK: Circle Pad Pro",
    "https://nintendo.com/en-gb/Hardware/Nintendo-3DS-Family/Nintendo-3DS/Accessories/Accessories-115128.html"
   ],
   [
    "Engadget: огляд Circle Pad Pro XL",
    "https://www.engadget.com/2013-05-19-3ds-circle-pad-pro-review.html"
   ],
   [
    "Super Mario Wiki: Nintendo 2DS",
    "https://mariowiki.com/Nintendo_2DS"
   ]
  ]
 },
 "3ds|NFC Reader/Writer": {
  "desc": "Окремий пристрій для читання й запису amiibo, карток amiibo та інших NFC-пристроїв (2015). Призначений для 3DS, 3DS XL і 2DS, у яких NFC немає. New 3DS і New 3DS XL мають вбудований зчитувач, тому не потребують аксесуара.",
  "fits": [
   [
    "Nintendo 3DS",
    "yes",
    "сумісний"
   ],
   [
    "3DS XL",
    "yes",
    "сумісний"
   ],
   [
    "2DS",
    "yes",
    "сумісний"
   ],
   [
    "New 3DS / New 3DS XL",
    "no",
    "вбудований NFC, аксесуар не потрібен"
   ],
   [
    "New 2DS XL",
    "no",
    "NFC вбудований у консоль (за Wikiwand)"
   ]
  ],
  "compat": [
   [
    "Консолі",
    "Nintendo 3DS, 3DS XL, 2DS"
   ],
   [
    "Призначення",
    "Читання й запис даних amiibo, карток amiibo та інших NFC-пристроїв"
   ]
  ],
  "market": null,
  "src": [
   [
    "Nintendo Support: NFC Reader/Writer",
    "https://en-americas-support.nintendo.com/app/answers/detail/a_id/15227/p/605/c/947"
   ],
   [
    "Nintendo Life: NFC Reader/Writer",
    "https://www.nintendolife.com/news/2015/07/nintendo_3ds_nfc_reader_pre-orders_begin_to_pop_up_in_the_west"
   ]
  ]
 },
 "vb|Controller": {
  "desc": "Фірмовий контролер Virtual Boy (1995) у формі літери M, схожий на контролер N64, з двома цифровими хрестовинами по боках, щоб у 3D-іграх кожна відповідала за свою функцію. Симетрія дозволяє лівшам поміняти керування. Шість батарейок AA живлять консоль через висувний блок, що закріплюється ззаду на контролері; його можна замінити мережевим адаптером.",
  "compat": [
   [
    "Консоль",
    "Virtual Boy"
   ],
   [
    "Живлення",
    "Шість батарейок AA у блоці ззаду на контролері або мережевий адаптер"
   ]
  ],
  "market": {
   "loose": 99.99,
   "range": [
    70,
    180
   ],
   "date": "2026-11-05",
   "src": "https://www.pricecharting.com/game/virtual-boy/virtual-boy-controller",
   "what": "Virtual Boy Controller VUE-005, лише контролер; без кабелів, адаптерів, непрацюючих, непротестованих і комплектів"
  },
  "src": [
   [
    "Wikipedia: Virtual Boy",
    "https://en.wikipedia.org/wiki/Virtual_Boy"
   ]
  ]
 },
 "gw|Silver (Ball)": {
  "desc": "Перша модель Game & Watch (1980) – Ball, з сегментним LCD і накладним малюнком. Кожен апарат містить одну гру й годинник, а режими GAME A і GAME B відрізняються складністю. Створив Гумпей Йокої, ідея виникла з бачення людини з калькулятором у потязі.",
  "spec": "Одна гра (Ball) і годинник · сегментний LCD",
  "specs": {
   "Екран": "сегментний LCD із накладним малюнком",
   "Ігор": "1 (Ball)",
   "Годинник": "так",
   "Режими": "GAME A / GAME B",
   "Процесор": "Sharp SM5xx, 4-біт"
  },
  "pros": [
   "Перша модель Game & Watch",
   "Гра й годинник в одному пристрої"
  ],
  "cons": [
   "Лише одна гра",
   "Сегментний LCD з накладним малюнком, без повноцінної графіки"
  ],
  "market": null,
  "src": [
   [
    "Wikiwand: Game & Watch",
    "https://www.wikiwand.com/en/Game_&_Watch"
   ]
  ]
 },
 "gw|Multi Screen": {
  "desc": "Серія Game & Watch із двома екранами в розкладному корпусі: Donkey Kong 1982 року складається з двох блоків помаранчевого пластику, з’єднаних шарніром. Додатковий екран дозволив робити більші рівні. Для цієї гри Йокої винайшов плоску хрестовину, а сама ідея двох екранів надихнула GBA SP, DS і 3DS.",
  "spec": "Два екрани, розкладний корпус · одна гра (Donkey Kong)",
  "specs": {
   "Екран": "два сегментні LCD у розкладному корпусі",
   "Ігор": "1 (Donkey Kong)",
   "Годинник": "згадується в загальному описі лінійки",
   "Режими": "GAME A / GAME B (як у більшості серії)",
   "Процесор": "Sharp SM5xx, 4-біт (загальні дані лінійки)"
  },
  "pros": [
   "Два екрани дозволяли робити більші рівні",
   "Плоска хрестовина (D-pad) для Donkey Kong",
   "Ідея розкладного корпусу з двома екранами"
  ],
  "cons": [
   "Лише одна гра",
   "Сегментні LCD без повноцінної графіки"
  ],
  "market": null,
  "src": [
   [
    "V&A: Game & Watch Multi Screen",
    "https://collections.vam.ac.uk/item/O1262873"
   ],
   [
    "Wikiwand: Game & Watch",
    "https://www.wikiwand.com/en/Game_&_Watch"
   ]
  ]
 },
 "gw|Game & Watch: Super Mario Bros.": {
  "desc": "Ювілейна модель до 35-річчя Super Mario Bros. (13 листопада 2020): кольоровий екран 2,36″, вбудований акумулятор і заряджання через USB. Містить Super Mario Bros., The Lost Levels і тематичний Ball, а також годинник із 35 анімаціями.",
  "spec": "Кольоровий екран 2,36″ · 68 г · три гри і годинник",
  "specs": {
   "Екран": "кольоровий LCD 2,36″",
   "Ігор": "3 (SMB, The Lost Levels, Ball)",
   "Годинник": "так, з 35 анімаціями",
   "Живлення": "Li-ion, до 8 год, заряд ≈3,5 год (USB-C)",
   "Вага": "68 г"
  },
  "pros": [
   "Кольоровий екран",
   "Акумулятор із заряджанням по USB",
   "Три гри та годинник з анімаціями"
  ],
  "cons": [
   "Обмежений реліз",
   "Лише три гри"
  ],
  "market": {
   "loose": 29.99,
   "range": [
    19.5,
    45
   ],
   "date": "2026-11-09",
   "src": "https://www.pricecharting.com/game/game-&-watch/super-mario-bros",
   "what": "Game & Watch: Super Mario Bros. 2020; без комплектів, коробок/кабелів окремо, золотих версій і неясних лотів"
  },
  "src": [
   [
    "Super Mario Wiki: Game & Watch: Super Mario Bros.",
    "https://www.mariowiki.com/Game_%26_Watch:_Super_Mario_Bros."
   ]
  ]
 }
});

Object.assign(VARDATA, {
 "ps1|SCPH-1000": {
  "desc": "Перша модель PlayStation, що вийшла в Японії 3 грудня 1994 року. Єдина має порт S-Video. Серед відомих недоліків ранньої партії: пропуски FMV, смуги кольору, перегрів і проблеми з приводом CD.",
  "spec": "Японія, 1994 · єдина з портом S-Video",
  "specs": {
   "Випуск": "3 грудня 1994 (Японія)",
   "Колір": "сірий",
   "Відеовихід": "AV, S-Video",
   "Розміри": "45 × 260 × 185 мм"
  },
  "pros": [
   "Єдина модель із портом S-Video",
   "Першовипуск, колекційна цінність"
  ],
  "cons": [
   "Пропуски FMV й смуги кольору",
   "Перегрів і проблеми з CD-приводом"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: PlayStation models",
    "https://en.wikipedia.org/wiki/PlayStation_models"
   ],
   [
    "ConsoleMods: PS1 Model Differences",
    "https://consolemods.org/wiki/PS1:PS1_Model_Differences"
   ]
  ]
 },
 "ps1|Net Yaroze": {
  "desc": "Матово-чорна версія PlayStation 1997 року для розробників-любителів, яку продавали лише поштою. Дозволяла робити ігри без дорогого девкіта, але мала обмеження пам’яті для ігор і не читала CD-R.",
  "spec": "1997 · чорна · без регіонального блокування",
  "specs": {
   "Випуск": "1997",
   "Колір": "матово-чорний",
   "Ціна на старті": "$750",
   "Пам’ять для гри": "2 МБ",
   "Регіональне блокування": "немає"
  },
  "pros": [
   "Єдина роздрібна PlayStation без регіонального блокування",
   "Інструменти для створення власних ігор"
  ],
  "cons": [
   "Ліміт 2 МБ для гри",
   "Не читає CD-R",
   "Продавалася лише поштою, дорога"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: PlayStation models",
    "https://en.wikipedia.org/wiki/PlayStation_models"
   ],
   [
    "ConsoleMods: PS1 Model Differences",
    "https://consolemods.org/wiki/PS1:PS1_Model_Differences"
   ]
  ]
 },
 "ps1|PS one": {
  "desc": "Компактна біла PlayStation 2000 року (SCPH-100). Менша за оригінал, без серійного й паралельного портів та окремої кнопки Reset, з зовнішнім блоком живлення 7,5 В. Повністю сумісна з іграми PS1; окремий 5-дюймовий LCD-екран пропонували як додаток.",
  "spec": "2000 · 38 × 193 × 144 мм · білий · без серійного порту",
  "specs": {
   "Випуск": "7 липня 2000",
   "Колір": "білий",
   "Розміри": "38 × 193 × 144 мм",
   "Живлення": "зовнішній блок 7,5 В",
   "Серійний порт": "немає",
   "Кнопка Reset": "немає"
  },
  "pros": [
   "Значно компактніша за оригінал",
   "Повна сумісність з іграми PS1",
   "Є опційний LCD-екран"
  ],
  "cons": [
   "Немає серійного та паралельного портів",
   "Немає окремої кнопки Reset"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: PlayStation models",
    "https://en.wikipedia.org/wiki/PlayStation_models"
   ],
   [
    "ConsoleMods: PS1 Model Differences",
    "https://consolemods.org/wiki/PS1:PS1_Model_Differences"
   ]
  ]
 },
 "ps1|PlayStation Classic": {
  "desc": "Міні-консоль 2018 року з 20 іграми у вбудованій пам’яті (за даними проєкту). Окремих підтверджених технічних подробиць у відкритих джерелах я не знайшов.",
  "market": null,
  "src": []
 },
 "ps1|Memory Card": {
  "desc": "Карта пам’яті для збереження ігор PS1. У оригінальної PS1 є два слоти для карт на передній панелі.",
  "src": [
   [
    "ConsoleMods: PS1 Model Differences",
    "https://consolemods.org/wiki/PS1:PS1_Model_Differences"
   ]
  ],
  "market": null
 },
 "ps1|DualShock": {
  "desc": "Контролер із вібрацією та аналоговими стіками (1997). Став стандартним у комплекті з моделями серії SCPH-700x (1998).",
  "src": [
   [
    "ConsoleMods: PS1 Model Differences",
    "https://consolemods.org/wiki/PS1:PS1_Model_Differences"
   ]
  ],
  "market": null
 },
 "ps1|PocketStation": {
  "desc": "Міні-консоль, що працює як карта пам’яті (1999, Японія). Додаткових відкритих даних я не знайшов.",
  "market": null,
  "src": []
 },
 "ps1|Digital Controller": {
  "desc": "Оригінальний цифровий геймпад PS1 (1994).",
  "market": null,
  "src": []
 },
 "ps2|Original («Fat»)": {
  "desc": "Оригінальна PS2 2000 року з товстим корпусом, внутрішнім блоком живлення та відсіком розширення, куди ставиться мережевий адаптер із можливістю встановити жорсткий диск 3,5″. Ранні моделі мають порт i.LINK (його прибрали з SCPH-500xx). Консоль вважається однією з найнадійніших у лінійці.",
  "spec": "2000 · відсік розширення · внутрішнє живлення · i.LINK (до SCPH-500xx)",
  "specs": {
   "Випуск": "2000",
   "Вага": "—",
   "Слот розширення": "так (HDD + мережа)",
   "Мережа": "через Network Adaptor",
   "Живлення": "внутрішнє"
  },
  "pros": [
   "Відсік розширення для HDD і мережевого адаптера",
   "Внутрішній блок живлення",
   "Загалом дуже надійна"
  ],
  "cons": [
   "Найбільший і найгучніший корпус серед PS2",
   "i.LINK немає на моделях SCPH-500xx і новіших"
  ],
  "market": {
   "loose": 127.49,
   "range": [
    69,
    169.95
   ],
   "date": "2026-12-19",
   "src": "https://www.pricecharting.com/game/5642",
   "what": "Playstation 2 System (загальна сторінка; таблиця продажів без підпису стану, переважно Fat, частина лотів з контролером; виключено лот без HDD $60 і Combo Pack $215)"
  },
  "src": [
   [
    "Wikipedia: PlayStation 2 models",
    "https://en.wikipedia.org/wiki/PlayStation_2_models"
   ],
   [
    "ConsoleMods: PS2 Model Differences",
    "https://consolemods.org/wiki/PS2:Model_Differences"
   ],
   [
    "PriceCharting",
    "https://www.pricecharting.com/game/5642"
   ]
  ]
 },
 "ps2|PSX (DVR)": {
  "desc": "Японський комбайн PS2 з DVD-рекордером і вбудованим жорстким диском (2003–2005). Має Ethernet, USB-порт, зчитувач Memory Stick; порти контролерів перенесено на задню панель. Продавалася погано і ніколи не виходила за межами Японії.",
  "spec": "Японія, 2003 · DVR + жорсткий диск 160/250 ГБ",
  "specs": {
   "Випуск": "13 грудня 2003 (Японія)",
   "Вага": "—",
   "Слот розширення": "ні",
   "Мережа": "Ethernet вбудований",
   "Живлення": "—"
  },
  "pros": [
   "Вбудований DVD-рекордер і HDD",
   "Ethernet вбудований"
  ],
  "cons": [
   "Тільки Японія",
   "HDD не замінюється, високий відсоток поломок",
   "Не підтримує мультитап"
  ],
  "market": {
   "loose": 442.32,
   "range": [
    224.09,
    499.98
   ],
   "date": "2021-01-30",
   "src": "https://sportscardpro.com/game/jp-playstation-2/sony-psx-system-250gb",
   "what": "Sony PSX 250 ГБ, JP (мало продажів, дані застарілі; сторінка не підписує стан продажів)"
  },
  "src": [
   [
    "Wikipedia: PlayStation 2 models",
    "https://en.wikipedia.org/wiki/PlayStation_2_models"
   ],
   [
    "ConsoleMods: PS2 Model Differences",
    "https://consolemods.org/wiki/PS2:Model_Differences"
   ],
   [
    "PriceCharting (JP)",
    "https://sportscardpro.com/game/jp-playstation-2/sony-psx-system-250gb"
   ]
  ]
 },
 "ps2|Slimline": {
  "desc": "Тонша, менша й тихіша PS2 (SCPH-700xx і далі, з кінця 2004 року) із вбудованим Ethernet. Відсіку розширення й i.LINK немає, тож внутрішній жорсткий диск не підключається, а блок живлення зовнішній. Серія 700xx має чип SPEED, у 750xx його прибрали.",
  "spec": "2004 · зовнішній БЖ · Ethernet вбудований · без відсіку розширення",
  "specs": {
   "Випуск": "жовтень 2004",
   "Вага": "900 г (SCPH-7700x), 600 г (SCPH-7900x)",
   "Слот розширення": "ні",
   "Мережа": "Ethernet вбудований",
   "Живлення": "зовнішній блок"
  },
  "pros": [
   "Компактніша й тихіша за Fat",
   "Мережа вбудована",
   "ІЧ-приймач для пульта вбудований"
  ],
  "cons": [
   "Немає відсіку розширення й внутрішнього HDD",
   "Зовнішній блок живлення, частина адаптерів 2004 року відкликана",
   "Ранні партії мали проблеми з MechaCon"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: PlayStation 2 models",
    "https://en.wikipedia.org/wiki/PlayStation_2_models"
   ],
   [
    "ConsoleMods: PS2 Model Differences",
    "https://consolemods.org/wiki/PS2:Model_Differences"
   ]
  ]
 },
 "ps2|PS2 Slim (SCPH-90000)": {
  "desc": "Остання ревізія PS2 (Японія, листопад 2007): косметично змінений корпус і оновлена архітектура, блок живлення знову внутрішній, як у Fat. Вага 720 г; надійність, за ConsoleMods, помітно краща. У пізніх партіях BIOS блокує homebrew із карти пам’яті.",
  "spec": "2007 · 720 г · внутрішній БЖ",
  "specs": {
   "Випуск": "22 листопада 2007 (Японія)",
   "Вага": "720 г",
   "Слот розширення": "ні",
   "Мережа": "—",
   "Живлення": "внутрішнє"
  },
  "pros": [
   "Внутрішній блок живлення",
   "Надійність помітно краща, ніж у ранніх Slim"
  ],
  "cons": [
   "Проблема подряпин дисків від шлейфа",
   "Пізні партії блокують homebrew із карти пам’яті"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: PlayStation 2 models",
    "https://en.wikipedia.org/wiki/PlayStation_2_models"
   ],
   [
    "ConsoleMods: PS2 Model Differences",
    "https://consolemods.org/wiki/PS2:Model_Differences"
   ]
  ]
 },
 "ps2|DualShock 2": {
  "desc": "Стандартний контролер PS2, майже ідентичний DualShock. Усі кнопки, крім L3, R3 і Analog, чутливі до натиску; кабель трохи довший, чорний, з квадратнішим роз’ємом. Має на два рівні вібрації більше.",
  "compat": [
   [
    "Консолі",
    "PlayStation 2"
   ],
   [
    "Особливість",
    "Усі кнопки, крім L3, R3 і Analog, реагують на силу натиску"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: PlayStation 2 accessories",
    "https://en.wikipedia.org/wiki/PlayStation_2_accessories"
   ]
  ]
 },
 "ps2|EyeToy": {
  "desc": "USB-камера для PS2 (2003), виробник Logitech, пізніше Namtai. Працює з іграми EyeToy, а також знімає фото й відео. Роздільність 320×240 (640×480 з користувацькими драйверами), підключення USB 1.1.",
  "compat": [
   [
    "Консолі",
    "PlayStation 2; Wikipedia також називає її сумісною з PlayStation 3 (відеочат)"
   ],
   [
    "Підключення",
    "USB 1.1, кабель 2 м"
   ],
   [
    "Роздільність",
    "320×240, 640×480 із кастомними драйверами"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: EyeToy",
    "https://en.wikipedia.org/wiki/EyeToy"
   ],
   [
    "Wikipedia: PlayStation 2 accessories",
    "https://en.wikipedia.org/wiki/PlayStation_2_accessories"
   ]
  ]
 },
 "ps3|«Fat» 20/60 ГБ": {
  "desc": "Перша PS3 (2006) із товстим корпусом і апаратною сумісністю з іграми PS2. Має 4 порти USB; лише модель на 60 ГБ мала картридери (SD/MMC, CompactFlash, Memory Stick тощо). Пізніші Fat на 40/80/160 ГБ мають 2 USB.",
  "spec": "2006 · апаратна сумісність з PS2 · 4 USB",
  "specs": {
   "Випуск": "2006",
   "Вага": "—",
   "Сховище": "20 ГБ (США), 60 ГБ",
   "Сумісність з PS2": "апаратна",
   "USB-порти": "4",
   "Картридери": "тільки 60 ГБ"
  },
  "pros": [
   "Апаратна сумісність з іграми PS2",
   "4 порти USB",
   "Картридери на моделі 60 ГБ"
  ],
  "cons": [
   "Найбільша й найенергоємніша з PS3",
   "У моделі 20 ГБ немає картридерів"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: PlayStation 3 models",
    "https://en.wikipedia.org/wiki/PlayStation_3_models"
   ]
  ]
 },
 "ps3|Slim": {
  "desc": "Тонша PS3 (вересень 2009), приблизно на 36% легша й на 33% менша за Fat, споживає менше енергії. Позбулася сумісності з PS2 (замість неї продавали PS2 Classics HD), головного вимикача живлення, але отримала керування HDMI CEC. Диски на 120–320 ГБ.",
  "spec": "2009 · −36% ваги проти Fat · без PS2",
  "specs": {
   "Випуск": "1 вересня 2009",
   "Вага": "≈ на 36% легша за Fat",
   "Сховище": "120–320 ГБ",
   "Сумісність з PS2": "немає",
   "USB-порти": "—",
   "Картридери": "немає"
  },
  "pros": [
   "Легша й менша за Fat",
   "Менше споживання енергії (до −45% у CECH-21xx)",
   "HDMI CEC"
  ],
  "cons": [
   "Немає сумісності з іграми PS2",
   "Немає головного вимикача живлення"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: PlayStation 3 models",
    "https://en.wikipedia.org/wiki/PlayStation_3_models"
   ]
  ]
 },
 "ps3|Super Slim": {
  "desc": "Найкомпактніша PS3 (кінець 2012, CECH-4000): приблизно на 25% менша за Slim, замість слоту має зсувну кришку диска. Вага близько 2,0–2,1 кг; диски на 250 або 500 ГБ, у PAL-країнах була ще версія на 12 ГБ флеш-пам’яті. Сумісності з PS2 немає.",
  "spec": "2012 · ≈2,0–2,1 кг · зсувна кришка диска",
  "specs": {
   "Випуск": "кінець 2012",
   "Вага": "≈ 2,0–2,1 кг",
   "Сховище": "250 або 500 ГБ (PAL: 12 ГБ флеш)",
   "Сумісність з PS2": "немає",
   "USB-порти": "—",
   "Картридери": "немає"
  },
  "pros": [
   "Найменша з PS3, на ≈25% менша за Slim",
   "Є варіанти на 250/500 ГБ"
  ],
  "cons": [
   "Зсувна кришка замість слоту для диска",
   "Немає сумісності з PS2",
   "Ревізія CECH-4200 обмежує аналоговий вихід Blu-ray"
  ],
  "market": {
   "loose": 94.75,
   "range": [
    41,
    125
   ],
   "date": "2026-12-06",
   "src": "https://www.pricecharting.com/game/34057",
   "what": "Super Slim 250 ГБ (CECH-4001B); виключено лише лот на запчастини з поганим HDMI ($39,99) і лот зі зламаною кнопкою ($49,99); частина лотів з контролером"
  },
  "src": [
   [
    "Wikipedia: PlayStation 3 models",
    "https://en.wikipedia.org/wiki/PlayStation_3_models"
   ],
   [
    "PriceCharting",
    "https://www.pricecharting.com/game/34057"
   ]
  ]
 },
 "ps3|Sixaxis": {
  "desc": "Перший контролер PS3 (11 листопада 2006): бездротовий Bluetooth, з датчиками руху (три осі, шість ступенів свободи), але без вібрації. Знятий з виробництва. Перше підключення потребує USB-кабелю (mini-B).",
  "compat": [
   [
    "Консолі",
    "PlayStation 3; для PSP Go і PlayStation TV потрібна PS3 для налаштування"
   ],
   [
    "Підключення",
    "Bluetooth, початкове спарювання через USB"
   ],
   [
    "Батарея",
    "Li-ion 3,7 В, до 30 годин"
   ],
   [
    "Обмеження",
    "Без вібрації"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Sixaxis",
    "https://en.wikipedia.org/wiki/Sixaxis"
   ]
  ]
 },
 "ps3|DualShock 3": {
  "desc": "Наступник Sixaxis (кінець 2007 – початок 2008): додав вібрацію після врегулювання позову Immersion, решта функцій і датчики руху ті самі. Корпус непрозорий. Став стандартним контролером у комплекті з переглянутою PS3 на 80 ГБ.",
  "compat": [
   [
    "Консолі",
    "PlayStation 3"
   ],
   [
    "Підключення",
    "Bluetooth, початкове спарювання через USB"
   ],
   [
    "ПК",
    "Mac працює «з коробки», для Windows/Android потрібні драйвери"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Sixaxis",
    "https://en.wikipedia.org/wiki/Sixaxis"
   ]
  ]
 },
 "ps3|PlayStation Eye": {
  "desc": "Камера для PS3 (жовтень 2007), USB 2.0 type-A. Знімає 640×480 при 60 Гц або 320×240 при 120 Гц і має вбудований масив із чотирьох мікрофонів з придушенням ехо й шуму.",
  "compat": [
   [
    "Консолі",
    "PlayStation 3 (Wikipedia називає це платформою)"
   ],
   [
    "Підключення",
    "USB 2.0, type-A"
   ],
   [
    "Відео",
    "640×480 @ 60 Гц, 320×240 @ 120 Гц"
   ],
   [
    "Мікрофон",
    "масив із 4 капсул, 16 біт / 48 кГц"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: PlayStation Eye",
    "https://en.wikipedia.org/wiki/PlayStation_Eye"
   ]
  ]
 },
 "ps4|Original": {
  "desc": "Перша PS4 (2013) із найбільшим корпусом: 6,1 фунта і до 250 Вт. Разом із Pro має оптичний аудіовихід; Wi-Fi лише 2,4 ГГц, Bluetooth 2.1. Підтримує HDR через оновлення прошивки, але виводить не більше 1080p.",
  "spec": "2013 · 6,1 фунта · 500 ГБ · оптичний аудіовихід",
  "specs": {
   "Випуск": "2013",
   "Розміри": "27,5 × 30,5 × 5,3 см",
   "Сховище": "500 ГБ або 1 ТБ",
   "Вихід 4K": "ні",
   "Оптичний аудіовихід": "так",
   "Wi-Fi": "802.11 b/g/n, 2,4 ГГц",
   "USB": "2 × USB 3.0"
  },
  "pros": [
   "Є оптичний аудіовихід",
   "Така сама продуктивність, як у Slim"
  ],
  "cons": [
   "Більший, гучніший і гарячіший за Slim",
   "Wi-Fi лише 2,4 ГГц і Bluetooth 2.1",
   "Споживання до 250 Вт"
  ],
  "market": null,
  "src": [
   [
    "Back Market: PS4 models compared",
    "https://www.backmarket.com/en-us/c/playstation/ps4-models"
   ],
   [
    "ConsoleMods: PS4 Models",
    "https://consolemods.org/wiki/PS4:PlayStation_4_Models"
   ]
  ]
 },
 "ps4|Slim": {
  "desc": "Тонша й легша PS4 (2016), 4,6 фунта і до 165 Вт. Продуктивність така сама, як в оригіналу, але додано Wi-Fi 5 ГГц, Bluetooth 4.0 і USB 3.1; оптичного аудіовиходу немає.",
  "spec": "2016 · 4,6 фунта · 500 ГБ / 1 ТБ · без оптичного виходу",
  "specs": {
   "Випуск": "2016",
   "Розміри": "26,5 × 28,8 × 3,9 см",
   "Сховище": "500 ГБ або 1 ТБ",
   "Вихід 4K": "ні",
   "Оптичний аудіовихід": "ні",
   "Wi-Fi": "802.11 b/g/n/ac, 2,4/5 ГГц",
   "USB": "2 × USB 3.1"
  },
  "pros": [
   "Менша, легша й тихіша за оригінал",
   "Wi-Fi 5 ГГц і Bluetooth 4.0",
   "Споживання до 165 Вт"
  ],
  "cons": [
   "Немає оптичного аудіовиходу",
   "Не виводить 4K"
  ],
  "market": {
   "loose": 117.5,
   "range": [
    75,
    169.99
   ],
   "date": "2026-12-11",
   "src": "https://www.pricecharting.com/game/37366",
   "what": "PS4 Slim 500 ГБ; виключено лот зі «Damage» ($125) і лоти з нерабочим USB ($74,98); частина лотів з контролером"
  },
  "src": [
   [
    "Back Market: PS4 models compared",
    "https://www.backmarket.com/en-us/c/playstation/ps4-models"
   ],
   [
    "ConsoleMods: PS4 Models",
    "https://consolemods.org/wiki/PS4:PlayStation_4_Models"
   ],
   [
    "PriceCharting",
    "https://www.pricecharting.com/game/37366"
   ]
  ]
 },
 "ps4|Pro": {
  "desc": "Потужніша PS4 (2016) із 4K-виходом (checkerboard-рендеринг і апскейл), швидшим процесором і GPU приблизно 4,2 TFLOP. Найбільша й найважча (7,3 фунта), до 310 Вт; має 3 USB 3.1, гігабітний Ethernet і оптичний аудіовихід.",
  "spec": "2016 · 4K · GPU ≈4,2 TFLOP · 1 ТБ",
  "specs": {
   "Випуск": "2016",
   "Розміри": "29,5 × 32,7 × 5,5 см",
   "Сховище": "1 ТБ (є версії 2 ТБ)",
   "Вихід 4K": "так",
   "Оптичний аудіовихід": "так",
   "Wi-Fi": "802.11 b/g/n/ac, 2,4/5 ГГц",
   "USB": "3 × USB 3.1"
  },
  "pros": [
   "Вихід 4K і краща робота з HDR",
   "Значно сильніший GPU",
   "Гігабітний Ethernet і 3 USB"
  ],
  "cons": [
   "Найбільша, найважча й найгучніша",
   "Споживання до 310 Вт"
  ],
  "market": null,
  "src": [
   [
    "Back Market: PS4 models compared",
    "https://www.backmarket.com/en-us/c/playstation/ps4-models"
   ],
   [
    "ConsoleMods: PS4 Models",
    "https://consolemods.org/wiki/PS4:PlayStation_4_Models"
   ]
  ]
 },
 "ps4|DualShock 4": {
  "desc": "Контролер PS4 із двоточковим ємнісним тачпадом із кліком, світловою панеллю, вібрацією та вбудованим мовним динаміком. Має шестиосьовий датчик руху, гніздо для навушників і Bluetooth.",
  "compat": [
   [
    "Консолі",
    "PlayStation 4"
   ],
   [
    "Підключення",
    "Bluetooth 2.1+EDR, Micro USB"
   ],
   [
    "Датчики",
    "тачпад, шестиосьовий гіроскоп/акселерометр, світлова панель"
   ],
   [
    "Примітка",
    "характеристики батареї й ваги в джерелі (2013) були попередніми: ≈1000 мА·год, ≈210 г"
   ]
  ],
  "market": null,
  "src": [
   [
    "Kotaku: detailed specs of PS4 controller and camera",
    "https://kotaku.com/detailed-specs-on-the-ps4s-new-controller-and-camera-5985814"
   ]
  ]
 },
 "ps4|PlayStation Camera": {
  "desc": "Стереокамера для PS4 із двома об’єктивами (F2.0, 85°), до 1280×800 на об’єктив і чотириканальним масивом мікрофонів. Підключається до виділеного порту AUX на консолі.",
  "compat": [
   [
    "Консолі",
    "PlayStation 4 (порт AUX)"
   ],
   [
    "Відео",
    "до 1280×800 при 60 к/с на об’єктив; 640×400 при 120; 320×192 при 240"
   ],
   [
    "Мікрофон",
    "чотириканальний масив"
   ],
   [
    "Примітка",
    "дані 2013 року були попередніми"
   ]
  ],
  "market": null,
  "src": [
   [
    "Kotaku: detailed specs of PS4 controller and camera",
    "https://kotaku.com/detailed-specs-on-the-ps4s-new-controller-and-camera-5985814"
   ]
  ]
 },
 "ps5|Standard": {
  "desc": "Оригінальна PS5 з дисководом (США, 12 листопада 2020): найбільший і найважчий корпус, 825 ГБ SSD. Вже не продається. Підтримує диски Blu-ray та UHD, пізніші Slim і Pro зменшили габарити.",
  "spec": "2020 · 825 ГБ · 4,5 кг · GPU 10,3 TFLOPS",
  "specs": {
   "Випуск (США)": "12 листопада 2020",
   "Сховище": "825 ГБ SSD",
   "Вага": "4,5 кг",
   "Розміри": "390×104×260 мм",
   "GPU": "10,3 TFLOPS",
   "Дисковод": "вбудований",
   "Ціна на старті": "$499,99"
  },
  "pros": [
   "Дисковод вбудований"
  ],
  "cons": [
   "Найбільший і найважчий з PS5 (4,5 кг)",
   "Лише 825 ГБ SSD, знята з продажу"
  ],
  "market": null,
  "src": [
   [
    "LaptopMedia: PS5 vs Slim vs Pro",
    "https://laptopmedia.com/comparisons/playstation-5-vs-5-slim-vs-5-pro-full-specs-comparison/"
   ]
  ]
 },
 "ps5|Digital Edition": {
  "desc": "Версія оригінальної PS5 без дисковода (2020): ті самі 825 ГБ SSD, але легша — 3,9 кг проти 4,5 кг у моделі з дисководом. Старт продажів $399,99.",
  "spec": "2020 · без дисковода · 3,9 кг",
  "specs": {
   "Випуск (США)": "12 листопада 2020",
   "Сховище": "825 ГБ SSD",
   "Вага": "3,9 кг",
   "Розміри": "390×92×260 мм",
   "GPU": "10,3 TFLOPS",
   "Дисковод": "немає",
   "Ціна на старті": "$399,99"
  },
  "pros": [
   "Дешевша за модель з дисководом",
   "Легша на 0,6 кг"
  ],
  "cons": [
   "Не читає диски",
   "825 ГБ SSD"
  ],
  "market": null,
  "src": [
   [
    "LaptopMedia: PS5 vs Slim vs Pro",
    "https://laptopmedia.com/comparisons/playstation-5-vs-5-slim-vs-5-pro-full-specs-comparison/"
   ]
  ]
 },
 "ps5|PS5 Slim": {
  "desc": "Переглянута PS5 (США, 10 листопада 2023): 1 ТБ SSD, менші габарити й вага (3,2 кг з дисководом, 2,6 кг без). Продуктивність GPU та сама, що в оригіналу (10,3 TFLOPS). Є версії з дисководом і Digital; зовнішній дисковод CFI-ZDD1 можна докупити для Digital.",
  "spec": "2023 · 1 ТБ · 3,2 / 2,6 кг",
  "specs": {
   "Випуск (США)": "10 листопада 2023",
   "Сховище": "1 ТБ SSD",
   "Вага": "3,2 кг (диск) / 2,6 кг (Digital)",
   "Розміри": "358×96×216 мм (диск) / 358×80×216 мм",
   "GPU": "10,3 TFLOPS",
   "Дисковод": "є / знімний для Digital",
   "Ціна на старті": "$499,99 / $449,99"
  },
  "pros": [
   "Помітно компактніша й легша за оригінал",
   "1 ТБ SSD",
   "Digital-версію можна доповнити дисководом"
  ],
  "cons": [
   "Продуктивність та сама, що в першої PS5",
   "Ціни зросли: $649,99 (диск) / $599,99 (Digital) з 2 квітня 2026 за даними джерела"
  ],
  "market": {
   "loose": 670,
   "range": [
    500,
    799.99
   ],
   "date": "2026-12-24",
   "src": "https://www.pricecharting.com/game/6179527",
   "what": "PS5 Slim Disc Edition (виключено лот з доданим 2 ТБ SSD $1069,99; частина лотів з контролерами)"
  },
  "src": [
   [
    "LaptopMedia: PS5 vs Slim vs Pro",
    "https://laptopmedia.com/comparisons/playstation-5-vs-5-slim-vs-5-pro-full-specs-comparison/"
   ],
   [
    "PriceCharting",
    "https://www.pricecharting.com/game/6179527"
   ]
  ]
 },
 "ps5|PS5 Pro": {
  "desc": "Найпотужніша PS5 (США, 7 листопада 2024): GPU 16,7 TFLOPS, 2 ТБ SSD, швидша пам’ять, апскейлінг PSSR, Wi-Fi 7 і слот M.2. Базова модель без дисковода (CFI-ZDD1 докуповується окремо), старт продажів $699,99.",
  "spec": "2024 · 16,7 TFLOPS · 2 ТБ · PSSR, Wi-Fi 7",
  "specs": {
   "Випуск (США)": "7 листопада 2024",
   "Сховище": "2 ТБ SSD",
   "Вага": "3,7 кг (з дисководом) / 3,1 кг",
   "Розміри": "388×105×216 мм (з дисководом) / 388×89×216 мм",
   "GPU": "16,7 TFLOPS",
   "Дисковод": "не входить у комплект",
   "Ціна на старті": "$699,99"
  },
  "pros": [
   "Значно потужніший GPU",
   "Wi-Fi 7 і слот M.2",
   "2 ТБ SSD"
  ],
  "cons": [
   "Дисковод коштує додатково",
   "Максимальна потужність до 390 Вт",
   "Найвища ціна"
  ],
  "market": {
   "loose": 1162.49,
   "range": [
    960,
    1265
   ],
   "date": "2026-12-21",
   "src": "https://www.pricecharting.com/game/7506115",
   "what": "PS5 Pro (виключено лоти з DualSense Edge / гарнітурою / кількома контролерами, $1299 і подібні)"
  },
  "src": [
   [
    "LaptopMedia: PS5 vs Slim vs Pro",
    "https://laptopmedia.com/comparisons/playstation-5-vs-5-slim-vs-5-pro-full-specs-comparison/"
   ],
   [
    "PriceCharting",
    "https://www.pricecharting.com/game/7506115"
   ]
  ]
 },
 "ps5|DualSense": {
  "desc": "Стандартний контролер PS5 із адаптивними тригерами та гаптичним відгуком. Може поєднуватися з Access controller.",
  "compat": [
   [
    "Консолі",
    "PlayStation 5"
   ],
   [
    "Сумісність з Access",
    "парується з Access controller, додаючи гаптику, адаптивні тригери, датчик руху й тачпад"
   ]
  ],
  "market": null,
  "src": [
   [
    "PlayStation: Access controller",
    "https://www.playstation.com/en-us/accessories/access-controller/"
   ]
  ]
 },
 "ps5|Pulse 3D": {
  "desc": "Бездротова гарнітура, налаштована під 3D-аудіо PS4 та PS5 (на PS5 працює на Tempest 3D AudioTech). Має два вбудовані мікрофони із шумопригніченням, адаптер у комплекті й до 12 годин автономної роботи.",
  "compat": [
   [
    "Консолі",
    "PS5 і PS4 (бездротово); Windows і macOS (адаптер)"
   ],
   [
    "Дротово",
    "3,5 мм: PS VR і мобільні пристрої (без вбудованих елементів керування)"
   ],
   [
    "Батарея",
    "до 12 годин, заряджається через USB Type-C"
   ],
   [
    "Еквалайзер",
    "3 пресети + 3 власні слоти (меню PS5)"
   ]
  ],
  "market": null,
  "src": [
   [
    "PlayStation: Pulse 3D",
    "https://playstation.com/en-us/accessories/pulse-3d-wireless-headset/"
   ]
  ]
 },
 "ps5|PlayStation VR2": {
  "desc": "Шолом віртуальної реальності для PS5 (2023): OLED 2000×2040 на око, 90 або 120 Гц, поле зору приблизно 110°. Має відстеження очей, чотири камери, шестиосьовий датчик руху, вібрацію шолома й підключається одним кабелем USB-C.",
  "compat": [
   [
    "Консолі",
    "PlayStation 5"
   ],
   [
    "Підключення",
    "один кабель USB Type-C"
   ],
   [
    "Відстеження",
    "4 камери + ІЧ-камери для очей"
   ]
  ],
  "market": null,
  "src": [
   [
    "PlayStation: PS VR2 tech specs",
    "https://www.playstation.com/en-sg/ps-vr2/ps-vr2-tech-specs/"
   ]
  ]
 },
 "ps5|PlayStation Portal": {
  "desc": "Пристрій віддаленого відтворення для PS5 (2023): 8-дюймовий LCD 1080p 60 Гц, контролери в стилі DualSense. Працює через Wi-Fi (мінімум 5 Мбіт/с, рекомендовано 15), має роз’єм 3,5 мм і зв’язок Link із Pulse Elite/Explore. Не підтримує ігор, що потребують VR чи інших периферійних пристроїв.",
  "compat": [
   [
    "Консолі",
    "PlayStation 5 (Remote Play)"
   ],
   [
    "Мережа",
    "Wi-Fi ≥5 Мбіт/с, краще 15 Мбіт/с; 5 ГГц бажано"
   ],
   [
    "Обмеження",
    "без ігор для VR/периферії, крім DualShock 4/DualSense/Edge; без ігор лише для PS Plus Premium streaming"
   ]
  ],
  "market": null,
  "src": [
   [
    "PlayStation Blog: Portal hands-on",
    "https://blog.playstation.com/2023/08/23/hands-on-report-playstation-portal-remote-player-pulse-explore-wireless-earbuds-and-pulse-elite-wireless-headset/"
   ]
  ]
 },
 "ps5|DualSense Edge": {
  "desc": "Преміальний контролер PS5 із заміною кришок стіків (стандартні, високі, низькі), додатковими задніми кнопками (два напівкупольні й два важільні), збереженням профілів і налаштуванням мертвих зон тригерів.",
  "compat": [
   [
    "Консолі",
    "PlayStation 5"
   ],
   [
    "Профілі",
    "зберігаються й перемикаються під час гри (Fn + Options)"
   ],
   [
    "Зарядка",
    "USB, у футлярі або на зарядній станції DualSense"
   ]
  ],
  "market": null,
  "src": [
   [
    "PlayStation: DualSense Edge",
    "https://www.playstation.com/en-us/accessories/dualsense-edge-wireless-controller/"
   ]
  ]
 },
 "ps5|Access Controller": {
  "desc": "Набір для гравців з обмеженою рухливістю: змінні ковпачки кнопок і стіка, довжина «важеля» регулюється, будь-який вхід можна перепризначити; до 30 профілів (3 зберігаються на контролері). Чотири порти 3,5 мм для додаткових кнопок, може працювати разом із DualSense.",
  "compat": [
   [
    "Консолі",
    "PlayStation 5"
   ],
   [
    "Профілі",
    "до 30 у налаштуваннях PS5, 3 на контролері"
   ],
   [
    "Розширення",
    "4 порти 3,5 мм; Logitech G Adaptive Gaming Kit"
   ],
   [
    "Спільне використання",
    "два Access = один віртуальний контролер; можна поєднувати з DualSense"
   ]
  ],
  "market": null,
  "src": [
   [
    "PlayStation: Access controller",
    "https://www.playstation.com/en-us/accessories/access-controller/"
   ]
  ]
 },
 "psp|PSP-1000": {
  "desc": "Оригінальна PSP (2004): найтовща й найважча модель, 32 МБ RAM, без виходу на телевізор. Екран найслабший за кольором і відгуком, зате це найзручніша модель для homebrew (стара прошивка 1.50) й для заміни екрана на IPS.",
  "spec": "2004 · 32 МБ RAM · без ТВ-виходу",
  "specs": {
   "Випуск": "2004",
   "Батарея": "1800 або 2200 мА·год",
   "RAM": "32 МБ",
   "Сховище": "Memory Stick Pro Duo",
   "ТВ-вихід": "немає",
   "Wi-Fi": "так (ранні плати TA-079 ненадійні)"
  },
  "pros": [
   "Найзручніша для homebrew",
   "Можна поставити IPS-екран"
  ],
  "cons": [
   "Найтовща й найважча",
   "Найслабший екран",
   "Немає ТВ-виходу"
  ],
  "market": null,
  "src": [
   [
    "ConsoleMods: PSP Model Differences",
    "https://consolemods.org/wiki/PSP:PSP_Model_Differences"
   ]
  ]
 },
 "psp|PSP-2000 Slim & Lite": {
  "desc": "Тонша й легша PSP (2007) із 64 МБ RAM і ТВ-виходом; роз’єм для гарнітури перенесено вниз. Батарея менша (1200 мА·год), але енергоефективніша, тож час роботи схожий на PSP-1000.",
  "spec": "2007 · 64 МБ RAM · ТВ-вихід",
  "specs": {
   "Випуск": "2007",
   "Батарея": "1200 мА·год",
   "RAM": "64 МБ",
   "Сховище": "Memory Stick Pro Duo",
   "ТВ-вихід": "є",
   "Wi-Fi": "—"
  },
  "pros": [
   "Тонша й легша за 1000",
   "64 МБ RAM",
   "Відеовихід на ТБ"
  ],
  "cons": [
   "Менша батарея, ніж в 1000"
  ],
  "market": null,
  "src": [
   [
    "ConsoleMods: PSP Model Differences",
    "https://consolemods.org/wiki/PSP:PSP_Model_Differences"
   ]
  ]
 },
 "psp|PSP-3000": {
  "desc": "PSP 2008 року з найкращим екраном серед UMD-моделей (колір, контраст, яскравість), покращеним відеовиходом і вбудованим мікрофоном. Недолік: помітний ефект горизонтальних ліній на екрані, а сильніший захист ускладнює злам.",
  "spec": "2008 · 64 МБ RAM · кращий екран, мікрофон",
  "specs": {
   "Випуск": "2008",
   "Батарея": "1200 мА·год",
   "RAM": "64 МБ",
   "Сховище": "Memory Stick Pro Duo",
   "ТВ-вихід": "є, покращений",
   "Wi-Fi": "так"
  },
  "pros": [
   "Найкращий екран серед UMD-моделей",
   "Вбудований мікрофон",
   "Покращений ТВ-вихід"
  ],
  "cons": [
   "Ефект «scanlines» на екрані",
   "Складніший злам через сильніший захист"
  ],
  "market": {
   "loose": 150.17,
   "range": [
    83,
    189.95
   ],
   "date": "2026-12-25",
   "src": "https://www.pricecharting.com/game/psp/psp-3000",
   "what": "PSP 3000 (різні кольори); виключено непротестовані ($64,99 і $79,99), версії зі 128 ГБ ($249,98) й Monster Hunter Limited ($314,99); решту спецвидань не прибирав"
  },
  "src": [
   [
    "ConsoleMods: PSP Model Differences",
    "https://consolemods.org/wiki/PSP:PSP_Model_Differences"
   ],
   [
    "PriceCharting",
    "https://www.pricecharting.com/game/psp/psp-3000"
   ]
  ]
 },
 "psp|PSP Go": {
  "desc": "Компактна висувна PSP (2009) без UMD-приводу. Має 16 ГБ eMMC, пам’ять M2, Bluetooth із підтримкою DualShock 3, USB і зовнішній ТВ-вихід через компонентні кабелі або док PSP-N340. Батарея 930 мА·год закрита, її не замінити.",
  "spec": "2009 · без UMD · 16 ГБ eMMC · Bluetooth",
  "specs": {
   "Випуск": "2009",
   "Батарея": "930 мА·год (закрита)",
   "RAM": "—",
   "Сховище": "16 ГБ eMMC + M2",
   "ТВ-вихід": "так (компонент / PSP-N340)",
   "Wi-Fi": "—"
  },
  "pros": [
   "Дуже компактний висувний корпус",
   "Bluetooth і підтримка DualShock 3",
   "16 ГБ вбудованої пам’яті"
  ],
  "cons": [
   "Немає UMD-приводу",
   "Батарея не знімається",
   "M2-пам’ять складно розширити, найдорожча на вторинному ринку"
  ],
  "market": null,
  "src": [
   [
    "ConsoleMods: PSP Model Differences",
    "https://consolemods.org/wiki/PSP:PSP_Model_Differences"
   ]
  ]
 },
 "psp|PSP-E1000": {
  "desc": "Бюджетна матова PSP (2011, PAL «Street»): без Wi-Fi, з одним моно-динаміком, mini-USB і 3,5 мм аудіо. Екран за кольором і відгуком близький до PSP-3000 без ліній, але має поганий огляд під кутами. Батарея 950 мА·год знімається нелегко.",
  "spec": "2011 · без Wi-Fi · бюджетна · PAL",
  "specs": {
   "Випуск": "2011",
   "Батарея": "950 мА·год",
   "RAM": "—",
   "Сховище": "Memory Stick Pro Duo",
   "ТВ-вихід": "—",
   "Wi-Fi": "немає"
  },
  "pros": [
   "Дешева й легка",
   "Добрий екран без ефекту ліній"
  ],
  "cons": [
   "Немає Wi-Fi",
   "Поганий огляд під кутами",
   "Один моно-динамік, крихкий шлейф кнопок"
  ],
  "market": {
   "loose": 102.78,
   "range": [
    79.09,
    130
   ],
   "date": "2026-06-12",
   "src": "https://www.pricecharting.com/game/psp/psp-e1004",
   "what": "PSP E1004 (Street); виключено лот з картою 16 ГБ і кейсом ($149); 7 продажів"
  },
  "src": [
   [
    "ConsoleMods: PSP Model Differences",
    "https://consolemods.org/wiki/PSP:PSP_Model_Differences"
   ],
   [
    "PriceCharting",
    "https://www.pricecharting.com/game/psp/psp-e1004"
   ]
  ]
 },
 "vita|PCH-1000": {
  "desc": "Оригінальна PS Vita (2011) із 5-дюймовим OLED-екраном, який дає кращий контраст і чорний, ніж LCD у PCH-2000. Товща (18,6 мм) й важча (260 г), має пропрієтарний порт заряджання; усі збереження потребують карти пам’яті Vita.",
  "spec": "5″ OLED · 260 г · 18,6 мм · батарея 3–5 год (ігри)",
  "specs": {
   "Екран": "5″ OLED",
   "Вага": "260 г",
   "Товщина": "18,6 мм",
   "Батарея (ігри)": "≈3–5 год",
   "Вбудована пам’ять": "немає",
   "Заряджання": "пропрієтарний порт"
  },
  "pros": [
   "OLED-екран із кращим контрастом",
   "Це оригінальна модель Vita"
  ],
  "cons": [
   "Товща й важча за PCH-2000",
   "Коротша батарея",
   "Немає вбудованої пам’яті, потрібна дорога карта"
  ],
  "market": null,
  "src": [
   [
    "Wikiwand: PlayStation Vita",
    "https://wikiwand.com/en/articles/PSVita"
   ],
   [
    "Trusted Reviews: Vita Slim vs original",
    "https://www.trustedreviews.com/opinions/ps-vita-slim-vs-ps-vita-original"
   ]
  ]
 },
 "vita|PCH-2000": {
  "desc": "Перероблена Vita Slim (Японія, 10 жовтня 2013): тонша на 20% (15 мм), легша на 15% (219 г), з LCD замість OLED, 1 ГБ вбудованої пам’яті та зарядкою через microUSB. Час роботи довший (4–6 год в іграх). 3G-версії не було.",
  "spec": "5″ LCD · 219 г · 15 мм · батарея 4–6 год (ігри)",
  "specs": {
   "Екран": "5″ LCD",
   "Вага": "219 г",
   "Товщина": "15 мм",
   "Батарея (ігри)": "≈4–6 год",
   "Вбудована пам’ять": "1 ГБ (не разом із картою)",
   "Заряджання": "microUSB"
  },
  "pros": [
   "Тонша й легша",
   "Довша батарея",
   "microUSB заряджання",
   "1 ГБ вбудованої пам’яті"
  ],
  "cons": [
   "LCD трохи поступається OLED за контрастом",
   "Вбудована пам’ять і карта не працюють одночасно",
   "Немає 3G-версії"
  ],
  "market": null,
  "src": [
   [
    "Wikiwand: PlayStation Vita",
    "https://wikiwand.com/en/articles/PSVita"
   ],
   [
    "Trusted Reviews: Vita Slim vs original",
    "https://www.trustedreviews.com/opinions/ps-vita-slim-vs-ps-vita-original"
   ]
  ]
 },
 "vita|PlayStation TV": {
  "desc": "Стаціонарна версія Vita без власного екрана (Японія — листопад 2013, США — жовтень 2014, Європа — 14 листопада 2014). Підключається до телевізора через HDMI, керується DualShock 3 або 4. Ігри, що потребують сенсорного екрана, заднього тачпада, мікрофона чи камери, не сумісні. Знята з продажу в США й Європі наприкінці 2015.",
  "spec": "2013 · HDMI · без екрана · DualShock 3/4",
  "specs": {
   "Екран": "немає (HDMI)",
   "Вага": "—",
   "Товщина": "—",
   "Батарея (ігри)": "немає",
   "Вбудована пам’ять": "—",
   "Заряджання": "—"
  },
  "pros": [
   "Дозволяє грати у Vita-ігри на телевізорі",
   "Підтримує DualShock 3 і 4"
  ],
  "cons": [
   "Не запускає ігри з сенсорним екраном, камерою чи мікрофоном",
   "Знято з продажу в США та Європі наприкінці 2015"
  ],
  "market": null,
  "src": [
   [
    "Wikiwand: PlayStation Vita",
    "https://wikiwand.com/en/articles/PSVita"
   ]
  ]
 },
 "vita|Memory Card": {
  "desc": "Пропрієтарна карта пам’яті Vita на 4, 8, 16, 32 або 64 ГБ; звичайні SD-карти не підходять. Спочатку консоль зберігала не більше 100 застосунків (з прошивки 3.10 у 2014 — 500). Сторонні адаптери SD2Vita дозволяли використовувати microSD на модифікованій консолі.",
  "fits": [
   [
    "PCH-1000",
    "yes",
    "єдиний варіант збереження; стандартні SD не підтримуються"
   ],
   [
    "PCH-2000",
    "yes",
    "є 1 ГБ внутрішньої пам’яті, але разом із картою вона не використовується"
   ]
  ],
  "compat": [
   [
    "Консолі",
    "PS Vita (PCH-1000, PCH-2000)"
   ],
   [
    "Розміри",
    "4, 8, 16, 32, 64 ГБ"
   ],
   [
    "Обмеження",
    "SD-карти несумісні; ліміт 100 застосунків до прошивки 3.10, далі 500"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikiwand: PlayStation Vita",
    "https://wikiwand.com/en/articles/PSVita"
   ]
  ]
 }
});

Object.assign(VARDATA, {
 "famicom|Famicom (HVC-001)": {
  "desc": "Оригінальна японська консоль 1983 року з червоно-білим корпусом. Контролери в неї припаяні до корпусу з короткими кабелями, а другий має мікрофон; справа є порт розширення.",
  "spec": "Японія, 1983 · лише RF-відео · 60-контактні картриджі",
  "specs": {
   "Рік": "1983 (15 липня, Японія)",
   "Відео": "лише RF",
   "Контролери": "дротові, незнімні",
   "Картриджі": "60 контактів",
   "Особливість": "порт розширення збоку"
  },
  "pros": [
   "Порт розширення (Disk System та ін.)",
   "Незнімні контролери не губляться"
  ],
  "cons": [
   "Лише RF-вихід",
   "Короткі кабелі контролерів",
   "Картриджі не підходять до NES без адаптера"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: NES models",
    "https://en.wikipedia.org/wiki/Nintendo_Entertainment_System_models"
   ],
   [
    "Wikipedia: NES",
    "https://en.wikipedia.org/wiki/NES"
   ]
  ]
 },
 "famicom|NES (front-loader)": {
  "desc": "Північноамериканська версія Famicom, вперше показана в Нью-Йорку 18 жовтня 1985 року. Має завантаження картриджа спереду, як у відеомагнітофона («lunch box»), щоб не асоціюватися з кризою 1983 року. Використовує 72-контактні картриджі та чип захисту 10NES.",
  "spec": "США, 1985 · фронтальне завантаження · 72-контактні картриджі",
  "specs": {
   "Рік": "1985 (Нью-Йорк), 1986 (вся Пн. Америка)",
   "Відео": "RF (на сторінці композит не уточнено)",
   "Контролери": "знімні, зі Start і Select",
   "Картриджі": "72 контакти",
   "Особливість": "чип блокування 10NES"
  },
  "pros": [
   "Знімні контролери",
   "Фірмовий дизайн-«відеомагнітофон»"
  ],
  "cons": [
   "Регіональний чип 10NES блокує чужі ігри",
   "Пружинний механізм слота ненадійний"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: NES models",
    "https://en.wikipedia.org/wiki/Nintendo_Entertainment_System_models"
   ],
   [
    "Wikipedia: NES",
    "https://en.wikipedia.org/wiki/NES"
   ]
  ]
 },
 "famicom|NES-101 (top-loader)": {
  "desc": "Компактна «New-Style NES» 1993 року з завантаженням згори, що уникає проблем пружинного слота. Чип 10NES прибрано, тож працюють і ліцензійні, і нелюбительські ігри. Контролер новий, «кістка».",
  "spec": "1993 · верхнє завантаження · без 10NES · $49,95",
  "specs": {
   "Рік": "1993 (США $49,95; Японія 1 груд., ¥6 800)",
   "Відео": "RF (рідкісна версія з AV)",
   "Контролери": "«кістка», у комплекті",
   "Картриджі": "верхнє завантаження",
   "Особливість": "без чипа 10NES"
  },
  "pros": [
   "Надійніший слот",
   "Без блокування 10NES",
   "Контролер у комплекті"
  ],
  "cons": [
   "Лише RF у стандартній версії, композит прибрано",
   "У Європі не продавалася"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: NES models",
    "https://en.wikipedia.org/wiki/Nintendo_Entertainment_System_models"
   ]
  ]
 },
 "famicom|Classic Edition": {
  "desc": "Міні-консоль NES Classic Edition, анонсована 14 липня 2016 року, на ринку з листопада 2016. Вбудовані 30 ігор, картриджів немає.",
  "spec": "2016 · міні-консоль · 30 ігор",
  "specs": {
   "Рік": "2016 (листопад)",
   "Відео": "HDMI",
   "Контролери": "в стилі NES",
   "Картриджі": "немає, ігри вбудовані",
   "Особливість": "30 вбудованих ігор"
  },
  "pros": [
   "Не потрібні картриджі",
   "Готова до сучасного ТВ"
  ],
  "cons": [
   "Закритий набір ігор",
   "Короткі кабелі контролерів"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: NES",
    "https://en.wikipedia.org/wiki/NES"
   ]
  ]
 },
 "famicom|Famicom Disk System": {
  "desc": "Дисковод до Famicom, випущений в Японії 21 лютого 1986 року за ¥15 000. Працює з 3-дюймовими дисками.",
  "compat": [
   [
    "Консолі",
    "Famicom (Японія)"
   ],
   [
    "Носій",
    "3-дюймові диски"
   ]
  ],
  "fits": [
   [
    "Famicom (HVC-001)",
    "yes",
    "Японія, 1986"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: NES",
    "https://en.wikipedia.org/wiki/NES"
   ]
  ]
 },
 "famicom|Zapper": {
  "desc": "Світловий пістолет для NES (1985).",
  "market": null,
  "src": [
   [
    "Wikipedia: NES",
    "https://en.wikipedia.org/wiki/NES"
   ]
  ]
 },
 "famicom|R.O.B.": {
  "desc": "Робот-помічник 1985 року для NES; ігрова іграшка, що реагує на сигнали з екрана.",
  "market": null,
  "src": [
   [
    "Wikipedia: NES",
    "https://en.wikipedia.org/wiki/NES"
   ]
  ]
 },
 "famicom|Power Glove": {
  "desc": "Рукавичка-контролер для NES 1989 року від Mattel.",
  "market": null
 },
 "famicom|NES Controller": {
  "desc": "Знімний контролер NES з хрестовиною, двома кнопками, Start і Select (1985). Новіша «кістка» йде в комплекті з NES-101.",
  "fits": [
   [
    "NES (front-loader)",
    "yes",
    "знімний"
   ],
   [
    "NES-101 (top-loader)",
    "yes",
    "версія «кістка» в комплекті"
   ],
   [
    "Famicom (HVC-001)",
    "no",
    "контролери незнімні"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: NES models",
    "https://en.wikipedia.org/wiki/Nintendo_Entertainment_System_models"
   ],
   [
    "Wikipedia: NES",
    "https://en.wikipedia.org/wiki/NES"
   ]
  ]
 },
 "gc|GameCube": {
  "desc": "Оригінальна консоль Nintendo на міні-DVD. Має чотири порти контролерів, два слоти карт пам'яті та паралельний швидкісний порт для Game Boy Player. Цифровий AV-вихід був лише в ранніх моделях DOL-001.",
  "spec": "IBM Gekko 486 МГц · ATI Flipper 162 МГц · 24 МБ 1T-SRAM · міні-DVD",
  "specs": {
   "Процесор": "IBM Gekko, 486 МГц",
   "Пам'ять": "24 МБ 1T-SRAM (43 МБ разом)",
   "Носій": "міні-DVD 8 см, ~1,5 ГБ",
   "Розміри / вага": "150×161×110 мм, 1,4 кг",
   "Випуск": "2001 (Японія 14 вер., США 18 лис.), Європа 2002"
  },
  "pros": [
   "Компактний, з ручкою",
   "Чотири порти контролерів",
   "Рання DOL-001 має цифровий AV"
  ],
  "cons": [
   "Диски малого формату, без DVD-фільмів",
   "Продано ~21,74 млн, менше за конкурентів"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: GameCube",
    "https://en.wikipedia.org/wiki/GameCube"
   ]
  ]
 },
 "gc|Panasonic Q": {
  "desc": "Гібрид GameCube з DVD-програвачем, лише для Японії. Вийшов 14 грудня 2001 року за ¥39 800 і знятий у грудні 2003. Запускає диски GameCube та звичайні DVD.",
  "spec": "Японія · 14.12.2001 · ¥39 800 · з DVD-програвачем",
  "specs": {
   "Процесор": "не підтверджено джерелами",
   "Пам'ять": "не підтверджено джерелами",
   "Носій": "міні-DVD + повнорозмірні DVD",
   "Розміри / вага": "не підтверджено джерелами",
   "Випуск": "2001 (14 грудня, лише Японія)"
  },
  "pros": [
   "Програє DVD-фільми",
   "Грає ігри GameCube"
  ],
  "cons": [
   "Лише в Японії",
   "Висока ціна ¥39 800",
   "Знятий у 2003"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: GameCube",
    "https://en.wikipedia.org/wiki/GameCube"
   ]
  ]
 },
 "gc|WaveBird": {
  "desc": "Бездротовий RF-контролер 2002 року. Дизайн як у стандартного, працює через приймач у порту контролера від двох батарейок AA, без вібрації для економії енергії. Колір: сірий або платиновий.",
  "compat": [
   [
    "Підключення",
    "приймач у порт контролера GameCube"
   ],
   [
    "Живлення",
    "2×AA"
   ],
   [
    "Вібрація",
    "немає"
   ]
  ],
  "fits": [
   [
    "GameCube",
    "yes",
    ""
   ],
   [
    "Panasonic Q",
    "yes",
    "порти контролерів GameCube; джерело явно не згадує"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: GameCube controller",
    "https://en.wikipedia.org/wiki/GameCube_controller"
   ]
  ]
 },
 "gc|Game Boy Player": {
  "desc": "Приставка, що запускає ігри Game Boy, Game Boy Color і GBA на телевізорі через GameCube. Підключається до паралельного швидкісного порту знизу консолі.",
  "compat": [
   [
    "Підключення",
    "швидкісний паралельний порт GameCube"
   ],
   [
    "Ігри",
    "Game Boy, Game Boy Color, Game Boy Advance"
   ]
  ],
  "fits": [
   [
    "GameCube",
    "yes",
    ""
   ],
   [
    "Panasonic Q",
    "partial",
    "сумісність не підтверджена джерелами"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: GameCube",
    "https://en.wikipedia.org/wiki/GameCube"
   ]
  ]
 },
 "gc|Controller": {
  "desc": "Контролер GameCube 2001 року: шість цифрових кнопок (A, B, X, Y, Z, Start), два аналогові стіки (другий — C-стік), D-pad і два гібридні тригери L та R, вбудована вібрація, кабель 2 м.",
  "compat": [
   [
    "Wii",
    "оригінальна Wii підтримує всі офіційні контролери; Wii Family Edition і Wii Mini не підтримують"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: GameCube controller",
    "https://en.wikipedia.org/wiki/GameCube_controller"
   ]
  ]
 },
 "n64|Nintendo 64": {
  "desc": "Оригінальна консоль 1996 року. Стандартна комплектація має Jumper Pak у порту пам'яті, який можна замінити на Expansion Pak, а геймпад має три «зубці» та аналоговий стік.",
  "spec": "1996 · картриджі · 4 МБ RAM (до 8 МБ з Expansion Pak)",
  "specs": {
   "Рік": "1996",
   "Носій": "картридж",
   "Пам'ять": "4 МБ (до 8 МБ з Expansion Pak)",
   "Порти контролерів": "4",
   "Розширення": "порт пам'яті (Jumper Pak / Expansion Pak)"
  },
  "pros": [
   "4 порти контролерів",
   "Розширення пам'яті Expansion Pak"
  ],
  "cons": [
   "Картриджі мають малий обсяг",
   "Без Expansion Pak деякі ігри не запустяться"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Nintendo 64 accessories",
    "https://en.wikipedia.org/wiki/Nintendo_64_accessories"
   ]
  ]
 },
 "n64|Funtastic Series": {
  "desc": "Кольорові напівпрозорі корпуси N64, випущені 1999 року. Технічно ідентичні стандартній консолі, відрізняються лише кольором.",
  "specs": {
   "Рік": "1999",
   "Носій": "картридж",
   "Пам'ять": "4 МБ (до 8 МБ з Expansion Pak)",
   "Порти контролерів": "4",
   "Розширення": "порт пам'яті (Jumper Pak / Expansion Pak)"
  },
  "market": null
 },
 "n64|Controller Pak": {
  "desc": "Карта пам'яті NUS-004 на 256 кбіт (32 КБ) SRAM з живленням від батареї, розділена на 123 сторінки. Вставляється в нижній порт контролера. Mario Kart 64 використовує 121 сторінку з 123.",
  "compat": [
   [
    "Підключення",
    "нижній порт контролера N64"
   ],
   [
    "Ємність",
    "32 КБ, 123 сторінки; сторонні версії мають кілька банків"
   ],
   [
    "Ціна",
    "початково 19,99 $ (за Next Generation, 1996)"
   ]
  ],
  "fits": [
   [
    "Nintendo 64",
    "yes",
    "в контролері"
   ],
   [
    "Funtastic Series",
    "yes",
    "той самий контролер"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Nintendo 64 accessories",
    "https://en.wikipedia.org/wiki/Nintendo_64_accessories"
   ]
  ]
 },
 "n64|Rumble Pak": {
  "desc": "Модуль вібрації NUS-013, що вставляється в нижній порт контролера. Вийшов 1997 року разом зі Star Fox 64, спершу в комплекті, потім окремо.",
  "compat": [
   [
    "Підключення",
    "нижній порт контролера N64"
   ],
   [
    "Ігри",
    "Star Fox 64 і наступні ігри з підтримкою вібрації"
   ]
  ],
  "fits": [
   [
    "Nintendo 64",
    "yes",
    ""
   ],
   [
    "Funtastic Series",
    "yes",
    ""
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Nintendo 64 accessories",
    "https://en.wikipedia.org/wiki/Nintendo_64_accessories"
   ]
  ]
 },
 "n64|Expansion Pak": {
  "desc": "Модуль NUS-007 додає 4 МБ RDRAM, збільшуючи пам'ять з 4 до 8 МБ. Ставиться в порт пам'яті замість Jumper Pak; окремо вийшов наприкінці 1998 року.",
  "compat": [
   [
    "Обов'язковий для",
    "Donkey Kong 64, Majora's Mask, усе ПЗ 64DD, режими StarCraft 64"
   ],
   [
    "Необов'язковий",
    "багато ігор, переважно для режимів високої роздільності"
   ],
   [
    "Увага",
    "може спричиняти збої в деяких іграх, наприклад Space Station Silicon Valley"
   ]
  ],
  "fits": [
   [
    "Nintendo 64",
    "yes",
    "замість Jumper Pak"
   ],
   [
    "Funtastic Series",
    "yes",
    "той самий порт пам'яті"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Nintendo 64 accessories",
    "https://en.wikipedia.org/wiki/Nintendo_64_accessories"
   ]
  ]
 },
 "n64|64DD": {
  "desc": "Дисковод NUS-010 на 64 МБ із годинником реального часу, випущений лише в Японії в грудні 1999 року (анонс 1995, відкладений з 1997). Запускався з онлайн-сервісом Randnet; вийшло дев'ять ігор, комерційно провалився.",
  "compat": [
   [
    "Регіон",
    "лише Японія"
   ],
   [
    "Вимоги",
    "усе ПЗ потребує Expansion Pak; при японському запуску він ішов у комплекті"
   ]
  ],
  "fits": [
   [
    "Nintendo 64",
    "yes",
    "з Expansion Pak"
   ],
   [
    "Funtastic Series",
    "yes",
    "з Expansion Pak; кольорові корпуси мають той самий порт"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Nintendo 64 accessories",
    "https://en.wikipedia.org/wiki/Nintendo_64_accessories"
   ]
  ]
 },
 "n64|Controller": {
  "desc": "Контролер NUS-005 1996 року: D-pad, десять кнопок (A, B, Start, чотири C, L, R і Z ззаду) та аналоговий стік. Знизу порт для Controller Pak, Rumble Pak або Transfer Pak.",
  "compat": [
   [
    "Порт знизу",
    "Controller Pak, Rumble Pak, Transfer Pak"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Nintendo 64 accessories",
    "https://en.wikipedia.org/wiki/Nintendo_64_accessories"
   ]
  ]
 },
 "snes|Super Famicom": {
  "desc": "Японський оригінал 1990 року (21 листопада) з кольоровими кнопками. Має композит, S-Video та RGB на 12-контактному мультивиході. Ранні плати SHVC-CPU-01 схильні до відмови мікросхем і витоку конденсаторів.",
  "spec": "Японія · 21.11.1990 · Ricoh 5A22 3,58 МГц",
  "specs": {
   "Рік": "1990 (21 листопада)",
   "Процесор": "Ricoh 5A22, 3,58 МГц",
   "Відео": "композит, S-Video, RGB",
   "Розширення": "порт розширення знизу",
   "Особливість": "ранні плати ненадійні"
  },
  "pros": [
   "RGB та S-Video на виході",
   "Сумісний із Satellaview"
  ],
  "cons": [
   "Ранні плати схильні до поломок",
   "Старий пластик жовтіє й тріскається"
  ],
  "market": null,
  "src": [
   [
    "ConsoleMods: SNES Buying Guide",
    "https://consolemods.org/wiki/SNES:Buying_Guide"
   ],
   [
    "Nintendo Wiki: SNES",
    "https://nintendo.miraheze.org/wiki/Super_Nintendo_Entertainment_System"
   ]
  ]
 },
 "snes|SNES": {
  "desc": "Американська версія, у продажу з 23 серпня 1991 року, з іншим корпусом і кольорами кнопок, ніж у Super Famicom. Картриджі не взаємозамінні без адаптерів. Відеовихід такий самий: композит, S-Video та RGB.",
  "spec": "США · 23.08.1991 · Ricoh 5A22 3,58 МГц",
  "specs": {
   "Рік": "1991 (23 серпня, США)",
   "Процесор": "Ricoh 5A22, 3,58 МГц",
   "Відео": "композит, S-Video, RGB",
   "Розширення": "порт розширення знизу",
   "Особливість": "інша форма картриджа, ніж у Super Famicom"
  },
  "pros": [
   "RGB та S-Video на виході",
   "Широка бібліотека ігор"
  ],
  "cons": [
   "Ранні плати ненадійні",
   "Жовтіючий пластик",
   "Блок живлення іншого типу, ніж у Super Famicom"
  ],
  "market": null,
  "src": [
   [
    "ConsoleMods: SNES Buying Guide",
    "https://consolemods.org/wiki/SNES:Buying_Guide"
   ],
   [
    "Nintendo Wiki: SNES",
    "https://nintendo.miraheze.org/wiki/Super_Nintendo_Entertainment_System"
   ]
  ]
 },
 "snes|SNES Jr. / SFC Jr.": {
  "desc": "Компактна редизайн-версія: у США з жовтня 1997 року, в Японії з січня 1998. Без кнопки виймання та без порту розширення; відео лише композит через мультивихід (S-Video і RGB прибрано). Зображення чітке, як у 1CHIP-моделей.",
  "spec": "1997–98 · менший корпус · лише композит · без порту розширення",
  "specs": {
   "Рік": "1997 (США), 1998 (Японія)",
   "Процесор": "Ricoh 5A22, 3,58 МГц",
   "Відео": "лише композит",
   "Розширення": "немає",
   "Особливість": "без кнопки виймання"
  },
  "pros": [
   "Компактний",
   "Чітке зображення (1CHIP)"
  ],
  "cons": [
   "Немає S-Video та RGB без модифікації",
   "Немає порту розширення",
   "Super Famicom Jr. приймає лише японські картриджі"
  ],
  "market": null,
  "src": [
   [
    "ConsoleMods: SNES Buying Guide",
    "https://consolemods.org/wiki/SNES:Buying_Guide"
   ],
   [
    "Nintendo Wiki: SNES",
    "https://nintendo.miraheze.org/wiki/Super_Nintendo_Entertainment_System"
   ]
  ]
 },
 "snes|SNES Classic Edition": {
  "desc": "Міні-консоль 2017 року із 21 попередньо встановленою грою, серед яких Star Fox 2, що раніше офіційно не виходила.",
  "spec": "2017 · міні-консоль · 21 гра",
  "specs": {
   "Рік": "2017",
   "Процесор": "не підтверджено джерелами",
   "Відео": "не підтверджено джерелами",
   "Розширення": "немає",
   "Особливість": "21 гра, зокрема Star Fox 2"
  },
  "pros": [
   "Star Fox 2 вперше офіційно",
   "Не потрібні картриджі"
  ],
  "cons": [
   "Фіксований набір ігор"
  ],
  "market": null,
  "src": [
   [
    "Nintendo Wiki: SNES",
    "https://nintendo.miraheze.org/wiki/Super_Nintendo_Entertainment_System"
   ]
  ]
 },
 "snes|Super Scope": {
  "desc": "Бездротовий світловий бластер із кнопками вогню, курсору та паузи. Його підтримує невелика кількість ігор.",
  "market": null,
  "src": [
   [
    "Nintendo Wiki: SNES",
    "https://nintendo.miraheze.org/wiki/Super_Nintendo_Entertainment_System"
   ]
  ]
 },
 "snes|SNES Mouse": {
  "desc": "Миша для окремих ігор. Початково йшла в комплекті з Mario Paint за $59,95.",
  "market": null,
  "src": [
   [
    "Nintendo Wiki: SNES",
    "https://nintendo.miraheze.org/wiki/Super_Nintendo_Entertainment_System"
   ]
  ]
 },
 "snes|Super Game Boy": {
  "desc": "Картриджний адаптер, що запускає ігри Game Boy і Game Boy Color на SNES.",
  "market": null,
  "src": [
   [
    "Nintendo Wiki: SNES",
    "https://nintendo.miraheze.org/wiki/Super_Nintendo_Entertainment_System"
   ]
  ]
 },
 "snes|Satellaview": {
  "desc": "Додатковий модуль лише для Японії до Super Famicom; один з перших ліцензованих способів завантажувати ігри. Не працює із Super Famicom Jr.",
  "compat": [
   [
    "Регіон",
    "лише Японія"
   ],
   [
    "Консолі",
    "Super Famicom; не працює з Super Famicom Jr."
   ]
  ],
  "fits": [
   [
    "Super Famicom",
    "yes",
    "Японія"
   ],
   [
    "SNES",
    "no",
    "модуль лише для Японії, джерело прямо не підтверджує"
   ],
   [
    "SNES Jr. / SFC Jr.",
    "no",
    "немає порту розширення; джерело прямо називає Super Famicom Jr."
   ]
  ],
  "market": null,
  "src": [
   [
    "Nintendo Wiki: SNES",
    "https://nintendo.miraheze.org/wiki/Super_Nintendo_Entertainment_System"
   ],
   [
    "ConsoleMods: SNES Buying Guide",
    "https://consolemods.org/wiki/SNES:Buying_Guide"
   ]
  ]
 },
 "snes|Super Nintendo Controller": {
  "desc": "Контролер, що додав до розкладки NES чотири кнопки та плечові L/R, із закругленішою формою. У американської версії інші кольори кнопок.",
  "market": null,
  "src": [
   [
    "Nintendo Wiki: SNES",
    "https://nintendo.miraheze.org/wiki/Super_Nintendo_Entertainment_System"
   ]
  ]
 },
 "switch|Nintendo Switch": {
  "desc": "Оригінальна гібридна консоль 3 березня 2017 року на Nvidia Tegra X1. Екран 6,2″ LCD 720p, 32 ГБ, автономність 2,5–6,5 години за довідкою Wikipedia; на сайті Nintendo зазначено 4,5–9 год для актуальної HAC-001.",
  "spec": "6,2″ LCD 720p · 32 ГБ · 297 г",
  "specs": {
   "Екран": "6,2″ LCD, 720p",
   "Пам'ять": "32 ГБ",
   "Батарея": "2,5–6,5 год",
   "Вага": "297 г",
   "Док / ТВ": "так"
  },
  "pros": [
   "Режим TV і портативний",
   "Слот microSD до 2 ТБ"
  ],
  "cons": [
   "Коротша батарея, ніж у нової ревізії"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Nintendo Switch",
    "https://en.wikipedia.org/wiki/Nintendo_Switch"
   ]
  ]
 },
 "switch|Switch (нова батарея)": {
  "desc": "Ревізія HAC-001(-01), оголошена 17 липня 2019. Тегра X1+ підвищила автономність до 4,5–9 годин; інших змін компонентів немає. Екран трохи яскравіший і тепліший, а антена Joy-Con перенесена; на коробці червоний фон.",
  "spec": "HAC-001(-01) · 4,5–9 год · Tegra X1+",
  "specs": {
   "Екран": "6,2″ LCD, 720p",
   "Пам'ять": "32 ГБ",
   "Батарея": "4,5–9 год",
   "Вага": "297 г",
   "Док / ТВ": "так"
  },
  "pros": [
   "Значно довша автономність, ніж в оригіналу"
  ],
  "cons": [
   "Дрейф стіків Joy-Con трапляється й тут"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Nintendo Switch",
    "https://en.wikipedia.org/wiki/Nintendo_Switch"
   ],
   [
    "iMore: Switch V2 vs original",
    "https://www.imore.com/how-new-nintendo-switch-compares-original-model"
   ]
  ]
 },
 "switch|Switch Lite": {
  "desc": "Суто портативна модель з вбудованими контролерами, 20 вересня 2019 за $199,99. Екран 5,5″ LCD 720p, без док-станції та виходу на ТВ.",
  "spec": "5,5″ LCD 720p · 32 ГБ · 277 г · без ТВ",
  "specs": {
   "Екран": "5,5″ LCD, 720p",
   "Пам'ять": "32 ГБ",
   "Батарея": "3–7 год",
   "Вага": "277 г",
   "Док / ТВ": "ні"
  },
  "pros": [
   "Найдешевша та найлегша",
   "Вбудовані контролери"
  ],
  "cons": [
   "Немає виходу на ТВ",
   "Менший екран"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Nintendo Switch",
    "https://en.wikipedia.org/wiki/Nintendo_Switch"
   ],
   [
    "Nintendo: tech specs",
    "https://www.nintendo.com/us/switch/tech-specs/"
   ]
  ]
 },
 "switch|Switch OLED": {
  "desc": "Модель 8 жовтня 2021 за $349,99 із 7-дюймовим OLED 720p, 64 ГБ, магнієвим корпусом, ширшою підставкою та док-станцією з портом LAN. Покращене аудіо.",
  "spec": "7″ OLED 720p · 64 ГБ · 319 г",
  "specs": {
   "Екран": "7″ OLED, 720p",
   "Пам'ять": "64 ГБ",
   "Батарея": "4,5–9 год (сайт Nintendo)",
   "Вага": "319 г",
   "Док / ТВ": "так, 1080p"
  },
  "pros": [
   "Яскравий OLED",
   "Ширша підставка",
   "Док із портом LAN"
  ],
  "cons": [
   "Дорожча за інші моделі"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Nintendo Switch",
    "https://en.wikipedia.org/wiki/Nintendo_Switch"
   ],
   [
    "Nintendo: tech specs",
    "https://www.nintendo.com/us/switch/tech-specs/"
   ]
  ]
 },
 "switch|Joy-Con": {
  "desc": "Знімні контролери Switch з акселерометром, гіроскопом, HD Rumble та Bluetooth; у правому — ІЧ-датчик і NFC. Батарея 525 мАг, не знімна. Дрейф стіків трапляється, Nintendo ремонтує за гарантією.",
  "compat": [
   [
    "Запуск",
    "3 березня 2017 разом із Switch"
   ],
   [
    "До одного пристрою",
    "до восьми Joy-Con"
   ],
   [
    "Switch Lite",
    "Lite має вбудовані контролери; сторонні підключаються бездротово"
   ]
  ],
  "fits": [
   [
    "Nintendo Switch",
    "yes",
    ""
   ],
   [
    "Switch (нова батарея)",
    "yes",
    ""
   ],
   [
    "Switch Lite",
    "partial",
    "не кріпляться, лише бездротово"
   ],
   [
    "Switch OLED",
    "yes",
    ""
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Joy-Con",
    "https://en.wikipedia.org/wiki/Joy-Con"
   ],
   [
    "Wikipedia: Nintendo Switch",
    "https://en.wikipedia.org/wiki/Nintendo_Switch"
   ]
  ]
 },
 "switch|Pro Controller": {
  "desc": "Окремий бездротовий контролер Switch: Bluetooth, зарядка через USB-C.",
  "compat": [
   [
    "Підключення",
    "Bluetooth, зарядка USB-C"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Nintendo Switch",
    "https://en.wikipedia.org/wiki/Nintendo_Switch"
   ]
  ]
 },
 "switch|Nintendo Labo": {
  "desc": "Картонні конструктори Toy-Con, що кріпляться до консолі та Joy-Con. Анонсовано в січні 2018. Не повністю підходять до Switch OLED.",
  "compat": [
   [
    "OLED",
    "не вписується в деякі конструкції Labo"
   ]
  ],
  "fits": [
   [
    "Nintendo Switch",
    "yes",
    ""
   ],
   [
    "Switch (нова батарея)",
    "yes",
    ""
   ],
   [
    "Switch Lite",
    "no",
    "Lite має вбудовані контролери; Labo потребує знімних Joy-Con"
   ],
   [
    "Switch OLED",
    "partial",
    "не підходить для частини конструкцій"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Nintendo Switch",
    "https://en.wikipedia.org/wiki/Nintendo_Switch"
   ],
   [
    "Nintendo: Switch compare",
    "https://nintendo.com/switch/compare"
   ]
  ]
 },
 "switch|Ring-Con": {
  "desc": "Гнучке пластикове кільце для Ring Fit Adventure (жовтень 2019), у яке вставляється Joy-Con; у грі є ремінь для ноги.",
  "compat": [
   [
    "Гра",
    "Ring Fit Adventure"
   ],
   [
    "Joy-Con",
    "потрібні знімні Joy-Con"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Nintendo Switch",
    "https://en.wikipedia.org/wiki/Nintendo_Switch"
   ]
  ]
 },
 "switch2|Standard": {
  "desc": "Сама консоль Switch 2, випуск 5 червня 2025. Має 7,9-дюймовий LCD 1080p до 120 кадр/с з HDR, 256 ГБ пам'яті; у режимі ТВ док дає до 4K у сумісних іграх.",
  "spec": "7,9″ LCD 1080p · 256 ГБ · до 4K у док-станції",
  "specs": {
   "Екран": "7,9″ LCD, 1080p, до 120 кадр/с",
   "Пам'ять": "256 ГБ",
   "TV-режим": "до 4K",
   "Випуск": "2025-06-05",
   "Вага": "не підтверджено джерелами"
  },
  "pros": [
   "Великий екран 7,9″ з HDR",
   "256 ГБ пам'яті"
  ],
  "cons": [
   "Нова екосистема контролерів"
  ],
  "market": null,
  "src": [
   [
    "Mario Wiki: Nintendo Switch 2",
    "https://mariowiki.com/Nintendo_Switch_2"
   ]
  ]
 },
 "switch2|Mario Kart World Bundle": {
  "desc": "Консоль Switch 2 у комплекті з грою Mario Kart World за $499,99 (за приміткою сайту). Апаратно збігається зі Standard.",
  "specs": {
   "Екран": "7,9″ LCD, 1080p, до 120 кадр/с",
   "Пам'ять": "256 ГБ",
   "TV-режим": "до 4K",
   "Випуск": "2025",
   "Вага": "не підтверджено джерелами"
  },
  "market": null,
  "src": [
   [
    "Mario Wiki: Nintendo Switch 2",
    "https://mariowiki.com/Nintendo_Switch_2"
   ]
  ]
 },
 "switch2|Joy-Con 2": {
  "desc": "Магнітні контролери, що від'єднуються кнопкою. Більші за оригінальні Joy-Con, мають оптичні сенсори збоку для керування як мишею; на правому нова кнопка C для GameChat, а ІЧ-сенсора немає.",
  "compat": [
   [
    "Кріплення",
    "магнітне, від'єднання кнопкою"
   ],
   [
    "Особливості",
    "оптичні сенсори (режим миші), кнопка C"
   ]
  ],
  "fits": [
   [
    "Standard",
    "yes",
    ""
   ],
   [
    "Mario Kart World Bundle",
    "yes",
    ""
   ]
  ],
  "market": null,
  "src": [
   [
    "Mario Wiki: Nintendo Switch 2",
    "https://mariowiki.com/Nintendo_Switch_2"
   ]
  ]
 },
 "switch2|Pro Controller": {
  "desc": "Схожий на Pro Controller для Switch, але додає кнопку C, програмовані GL і GR та аудіороз'єм. Акумулятор більше не замінюється користувачем.",
  "compat": [
   [
    "Нове",
    "кнопка C, GL/GR, аудіороз'єм"
   ]
  ],
  "fits": [
   [
    "Standard",
    "yes",
    ""
   ],
   [
    "Mario Kart World Bundle",
    "yes",
    ""
   ]
  ],
  "market": null,
  "src": [
   [
    "Mario Wiki: Nintendo Switch 2",
    "https://mariowiki.com/Nintendo_Switch_2"
   ]
  ]
 },
 "switch2|Camera": {
  "desc": "USB-C камера 1080p з ширококутним об'єктивом і шторкою конфіденційності для GameChat та сумісних ігор. HORI випустила в день запуску версію Piranha Plant, що підтримує лише 480p.",
  "compat": [
   [
    "Підключення",
    "USB-C"
   ],
   [
    "Якість",
    "1080p; версія HORI Piranha Plant лише 480p"
   ]
  ],
  "fits": [
   [
    "Standard",
    "yes",
    ""
   ],
   [
    "Mario Kart World Bundle",
    "yes",
    ""
   ]
  ],
  "market": null,
  "src": [
   [
    "Mario Wiki: Nintendo Switch 2",
    "https://mariowiki.com/Nintendo_Switch_2"
   ]
  ]
 },
 "wii|Wii": {
  "desc": "Оригінальна Wii (RVL-001, листопад 2006) має чотири порти контролерів GameCube та два слоти карт пам'яті під верхніми кришками, а отже, нативно грає GameCube. Є два USB, слот SD і щілинний дисковод.",
  "spec": "RVL-001 · 4 порти GC, 2 слоти карт · 2×USB · SD",
  "specs": {
   "Модель": "RVL-001",
   "Порти GameCube": "4 + 2 слоти карт",
   "USB": "2",
   "Слот SD": "так",
   "Онлайн": "так"
  },
  "pros": [
   "Сумісність з іграми й аксесуарами GameCube",
   "Два USB та слот SD"
  ],
  "cons": [
   "Положення вертикальне (за офіційним описом)"
  ],
  "market": null,
  "src": [
   [
    "Nintendo: Wii models",
    "https://en-americas-support.nintendo.com/app/answers/detail/a_id/2650/~/what-is-the-difference-between-the-models-of-wii-consoles"
   ],
   [
    "ConsoleMods: Wii Buying Guide",
    "https://consolemods.org/wiki/Wii:Buying_Guide"
   ]
  ]
 },
 "wii|Wii Family Edition": {
  "desc": "Модель RVL-101 (жовтень 2011) стоїть горизонтально. Без портів GameCube та слотів карт пам'яті, не запускає диски GameCube; деякі ігри Wii, що потребують цих портів, не працюють.",
  "spec": "RVL-101 · горизонтально · без GC · USB ×2, SD",
  "specs": {
   "Модель": "RVL-101",
   "Порти GameCube": "немає",
   "USB": "2",
   "Слот SD": "так",
   "Онлайн": "так"
  },
  "pros": [
   "Компактніша для горизонтального положення",
   "Зберігає два USB та SD"
  ],
  "cons": [
   "Немає сумісності з GameCube",
   "Частина ігор Wii з портами GC працює частково або не працює"
  ],
  "market": null,
  "src": [
   [
    "Nintendo: Wii models",
    "https://en-americas-support.nintendo.com/app/answers/detail/a_id/2650/~/what-is-the-difference-between-the-models-of-wii-consoles"
   ],
   [
    "ConsoleMods: Wii Buying Guide",
    "https://consolemods.org/wiki/Wii:Buying_Guide"
   ]
  ]
 },
 "wii|Wii Mini": {
  "desc": "Модель RVL-201 (кінець 2012) із завантаженням зверху. Немає GameCube, лише один USB, немає слота SD і кнопки скидання, а також Wi-Fi, тож в інтернет не вийти й оновлення не отримати. Відео лише композитне, до 480i.",
  "spec": "RVL-201 · без Wi-Fi · 1×USB · композит",
  "specs": {
   "Модель": "RVL-201",
   "Порти GameCube": "немає",
   "USB": "1",
   "Слот SD": "ні",
   "Онлайн": "ні"
  },
  "pros": [
   "Найкомпактніша модель"
  ],
  "cons": [
   "Без Wi-Fi й онлайну",
   "Лише композитне відео",
   "Немає слота SD",
   "Немає сумісності з GameCube"
  ],
  "market": null,
  "src": [
   [
    "Nintendo: Wii models",
    "https://en-americas-support.nintendo.com/app/answers/detail/a_id/2650/~/what-is-the-difference-between-the-models-of-wii-consoles"
   ],
   [
    "ConsoleMods: Wii Buying Guide",
    "https://consolemods.org/wiki/Wii:Buying_Guide"
   ]
  ]
 },
 "wii|Wii Remote": {
  "desc": "Рухомий контролер Wii (листопад 2006) з акселерометром і оптичним датчиком, спрямованим на Sensor Bar (до ~5 м). З'єднання по Bluetooth, до чотирьох контролерів на ~10 м; має динамік. Гіроскоп з'являється лише з MotionPlus або Wii Remote Plus.",
  "compat": [
   [
    "Живлення",
    "2×AA, ~60 год без вказування і ~25 год із ним"
   ],
   [
    "Wii U",
    "підтримується в іграх без GamePad; Wii Remote Plus перевипущено для Wii U у листопаді 2012"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Wii Remote",
    "https://en.wikipedia.org/wiki/Wii_Remote"
   ],
   [
    "Nintendo: Wii accessories on Wii U",
    "https://en-americas-support.nintendo.com/app/answers/detail/a_id/1441/~/compatible-wii-accessories"
   ]
  ]
 },
 "wii|Nunchuk": {
  "desc": "Додатковий контролер з аналоговим стіком, кнопками C і Z та власним акселерометром. Без вібрації, з'єднується шнуром довжиною близько 1–1,2 м, йшов у комплекті з Wii.",
  "compat": [
   [
    "Підключення",
    "до Wii Remote"
   ],
   [
    "Wii U",
    "підтримується (за довідкою Nintendo)"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Wii Remote",
    "https://en.wikipedia.org/wiki/Wii_Remote"
   ],
   [
    "Nintendo: Wii accessories on Wii U",
    "https://en-americas-support.nintendo.com/app/answers/detail/a_id/1441/~/compatible-wii-accessories"
   ]
  ]
 },
 "wii|Balance Board": {
  "desc": "Платформа-вага 2007 року для ігор на баланс. Дані про сенсори тут не підтверджено джерелами.",
  "compat": [
   [
    "Wii U",
    "підтримується (довідка Nintendo)"
   ]
  ],
  "market": null,
  "src": [
   [
    "Nintendo: Wii accessories on Wii U",
    "https://en-americas-support.nintendo.com/app/answers/detail/a_id/1441/~/compatible-wii-accessories"
   ]
  ]
 },
 "wii|MotionPlus": {
  "desc": "Насадка на Wii Remote (червень 2009) з двоосьовим камертонним та одноосьовим гіроскопами для точнішого руху; додає близько 4 см довжини. Wii Remote Plus із вбудованим MotionPlus вийшов у листопаді 2010.",
  "compat": [
   [
    "Підключення",
    "насадка на Wii Remote; потрібен довший чохол з комплекту"
   ],
   [
    "Обмеження",
    "не підходить до тісних аксесуарів (Wii Wheel, Zapper, гітари)"
   ],
   [
    "Wii U",
    "підтримується в іграх"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Wii MotionPlus",
    "https://en.wikipedia.org/wiki/Wii_MotionPlus"
   ]
  ]
 },
 "wiiu|Basic": {
  "desc": "Базовий набір Wii U з 8 ГБ внутрішньої пам'яті. Вийшов 18 листопада 2012 в США й Канаді, 30 листопада в Європі та Австралії, 8 грудня в Японії.",
  "spec": "8 ГБ · стартовий набір",
  "specs": {
   "Пам'ять": "8 ГБ",
   "Випуск": "2012",
   "GamePad": "у комплекті",
   "Колір": "білий (за примітками сайту)",
   "Набір": "Basic"
  },
  "pros": [
   "Дешевший за Deluxe"
  ],
  "cons": [
   "Лише 8 ГБ пам'яті"
  ],
  "market": null,
  "src": [
   [
    "Mario Wiki: Wii U",
    "https://mariowiki.com/Wii_U"
   ]
  ]
 },
 "wiiu|Deluxe / Premium": {
  "desc": "Набір Wii U із 32 ГБ внутрішньої пам'яті (чорна, за примітками сайту). Датами випуску збігається з Basic.",
  "spec": "32 ГБ · розширений набір",
  "specs": {
   "Пам'ять": "32 ГБ",
   "Випуск": "2012",
   "GamePad": "у комплекті",
   "Колір": "чорний (за примітками сайту)",
   "Набір": "Deluxe / Premium"
  },
  "pros": [
   "Вчетверо більше пам'яті, ніж у Basic"
  ],
  "cons": [
   "Дорожчий за Basic"
  ],
  "market": null,
  "src": [
   [
    "Mario Wiki: Wii U",
    "https://mariowiki.com/Wii_U"
   ]
  ]
 },
 "wiiu|Wii U GamePad": {
  "desc": "Стандартний контролер Wii U з 6,2-дюймовим резистивним сенсорним екраном 854×480, фронтальною камерою 1,3 Мп та NFC для amiibo. З консоллю зв'язується через модифікований Wi-Fi.",
  "compat": [
   [
    "Екран",
    "6,2″, 854×480, резистивний"
   ],
   [
    "Батарея",
    "1500 мАг, ~3–5 год; у Японії була акумулятор 2550 мАг (понад 8 год)"
   ],
   [
    "Камера",
    "1,3 Мп, фронтальна"
   ],
   [
    "Кількість",
    "один на консоль; окремо продавався з 24 листопада 2015"
   ]
  ],
  "fits": [
   [
    "Basic",
    "yes",
    ""
   ],
   [
    "Deluxe / Premium",
    "yes",
    ""
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Wii U GamePad",
    "https://en.wikipedia.org/wiki/Wii_U_GamePad"
   ]
  ]
 },
 "wiiu|Wii U Pro Controller": {
  "desc": "Класичний контролер 18 листопада 2012 з двома клікабельними стіками, D-pad і Bluetooth, акумулятор 1300 мАг до 80 годин. Наступник Wii Classic Controller.",
  "compat": [
   [
    "Батарея",
    "1300 мАг, до 80 год; заряджається через Mini USB B"
   ],
   [
    "Кількість",
    "до чотирьох одночасно (7 у Super Smash Bros. for Wii U)"
   ],
   [
    "Wii",
    "з іграми Wii несумісний"
   ]
  ],
  "fits": [
   [
    "Basic",
    "yes",
    ""
   ],
   [
    "Deluxe / Premium",
    "yes",
    ""
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Wii U Pro Controller",
    "https://en.wikipedia.org/wiki/Wii_U_Pro_Controller"
   ]
  ]
 }
});

Object.assign(VARDATA, {
 "xbox|Xbox": {
  "desc": "Перша консоль Microsoft (2001) на базі ПК-архітектури: процесор Intel Pentium III і графіка Nvidia NV2A, споріднена з GeForce 3. Саме на ній з'явилися Xbox Live і Halo.",
  "spec": "Pentium III 733 МГц · Nvidia NV2A 233 МГц",
  "specs": {
   "Процесор": "Pentium III 733 МГц (32-біт)",
   "Графіка": "NV2A 233 МГц (варіант GeForce 3)",
   "Рік": "2001"
  },
  "pros": [
   "Архітектура, близька до ПК, зручна для розробників",
   "Потужна графіка для свого часу"
  ],
  "cons": [
   "Об'ємний корпус і важкий оригінальний контролер",
   "Витрати на жорсткий диск і зношення приводу з роками"
  ],
  "market": {
   "loose": 90.0,
   "range": [
    50,
    159.99
   ],
   "date": "2026-10-09",
   "src": "https://www.pricecharting.com/game/xbox/xbox-system",
   "what": "Xbox System (лише консоль; без комплектів з контролером/грою та з несправним лотком)"
  },
  "src": [
   [
    "Wikipedia: Xbox technical specifications",
    "https://en.wikipedia.org/wiki/Xbox_technical_specifications"
   ],
   [
    "PriceCharting: Xbox System",
    "https://www.pricecharting.com/game/xbox/xbox-system"
   ]
  ]
 },
 "xbox|Лімітовані видання": {
  "desc": "Колекційні корпуси оригінальної Xbox (близько 2004 року, зокрема до Halo 2) з іншим забарвленням чи оформленням. Технічно це та сама консоль, відрізняється лише зовнішній вигляд і комплект."
 },
 "xbox|Controller S": {
  "desc": "Менший контролер для оригінальної Xbox (2002) з компактнішим корпусом порівняно з першим контролером консолі. Дротовий, підключається до порту контролера консолі.",
  "compat": [
   [
    "Консолі",
    "Оригінальна Xbox (дротовий)"
   ],
   [
    "Обмеження",
    "Дротове підключення через роз'єм консолі"
   ]
  ],
  "market": {
   "loose": 19.07,
   "range": [
    11.25,
    27.95
   ],
   "date": "2026-09-19",
   "src": "https://www.pricecharting.com/game/6093",
   "what": "Black S Type Controller (чорний, Controller S, 12 останніх продажів)"
  },
  "src": [
   [
    "PriceCharting: Black S Type Controller",
    "https://www.pricecharting.com/game/6093"
   ]
  ]
 },
 "xbox|DVD Movie Playback Kit": {
  "desc": "Набір із ІЧ-пульта й донгла, що підключається до порту контролера Xbox і дає змогу відтворювати DVD-фільми. Без нього оригінальна консоль не має програвача фільмів.",
  "fits": [
   [
    "Xbox",
    "yes",
    "донгл виглядає для консолі як USB-пристрій"
   ],
   [
    "Лімітовані видання",
    "yes",
    "це та сама консоль із іншим корпусом"
   ]
  ],
  "compat": [
   [
    "Консолі",
    "Оригінальна Xbox"
   ],
   [
    "Обмеження",
    "Версії донгла відрізняються апаратно та регіоном DVD (регіони 1-4); ІЧ-приймач фільтрує 56 кГц, тож чужі пульти, ймовірно, не працюватимуть"
   ]
  ],
  "src": [
   [
    "Xbox Dev Wiki: Xbox DVD Movie Playback Kit",
    "https://xboxdevwiki.net/Xbox_DVD_Movie_Playback_Kit"
   ]
  ]
 },
 "x360|Core / Premium": {
  "desc": "Перші версії Xbox 360 (2005). Core зовсім без жорсткого диска й з дротовим контролером, Premium (Pro) має диск 20, а згодом 60 ГБ; HDMI з'явився лише на пізніших моделях. Вбудованого Wi-Fi немає.",
  "spec": "2005 · Core без HDD, Premium 20/60 ГБ · без вбудованого Wi-Fi",
  "specs": {
   "Рік": "2005",
   "Накопичувач": "Core без диска; Premium 20 → 60 ГБ",
   "HDMI": "лише пізні моделі",
   "Вбудований Wi-Fi": "немає"
  },
  "pros": [
   "Доступніші за пізніші ревізії на вторинному ринку",
   "Premium має знімний жорсткий диск"
  ],
  "cons": [
   "Core без жорсткого диска",
   "Без вбудованого Wi-Fi",
   "Core без HDMI"
  ],
  "src": [
   [
    "Wikipedia: List of Xbox 360 retail configurations",
    "https://en.wikipedia.org/wiki/List_of_Xbox_360_retail_configurations"
   ]
  ],
  "market": null
 },
 "x360|Elite": {
  "desc": "Модель 2007 року з матовим чорним корпусом, жорстким диском 120 ГБ та виходом HDMI. Вбудованого Wi-Fi, як і в попередніх, немає.",
  "spec": "2007 · 120 ГБ · HDMI · без вбудованого Wi-Fi",
  "specs": {
   "Рік": "2007 (США)",
   "Накопичувач": "120 ГБ",
   "HDMI": "є",
   "Вбудований Wi-Fi": "немає"
  },
  "pros": [
   "HDMI з коробки",
   "Диск 120 ГБ"
  ],
  "cons": [
   "Без вбудованого Wi-Fi",
   "Лише 120 ГБ у стандартній комплектації"
  ],
  "src": [
   [
    "Wikipedia: List of Xbox 360 retail configurations",
    "https://en.wikipedia.org/wiki/List_of_Xbox_360_retail_configurations"
   ]
  ],
  "market": null
 },
 "x360|Xbox 360 S": {
  "desc": "Компактніша переробка 2010 року: 250 ГБ або 4 ГБ вбудованої пам'яті, вбудований Wi-Fi 802.11b/g/n, порт для Kinect та внутрішній відсік для диска. Споживає приблизно вдвічі менше енергії, ніж оригінал.",
  "spec": "2010 · 250 ГБ / 4 ГБ · HDMI · вбудований Wi-Fi",
  "specs": {
   "Рік": "2010",
   "Накопичувач": "250 ГБ або 4 ГБ",
   "HDMI": "є",
   "Вбудований Wi-Fi": "є (802.11b/g/n)"
  },
  "pros": [
   "Вбудований Wi-Fi",
   "Порт Kinect і більше USB",
   "Приблизно вдвічі менше енергоспоживання"
  ],
  "cons": [
   "Версія на 4 ГБ має мало вбудованої пам'яті",
   "Продажі на вторинному ринку часто йдуть із комплектами"
  ],
  "src": [
   [
    "Wikipedia: List of Xbox 360 retail configurations",
    "https://en.wikipedia.org/wiki/List_of_Xbox_360_retail_configurations"
   ],
   [
    "PriceCharting",
    "https://www.pricecharting.com/game/31403"
   ]
  ],
  "market": {
   "loose": 99.95,
   "range": [
    72.91,
    129.99
   ],
   "date": "2026-12-18",
   "src": "https://www.pricecharting.com/game/31403",
   "what": "Xbox 360 Slim Console 250GB (серед 12 останніх продажів є лоти з контролером/грою)"
  }
 },
 "x360|Xbox 360 E": {
  "desc": "Остаточний редизайн 2013 року з новим корпусом: 250 ГБ або 4 ГБ, менше USB-портів, прибрано S/PDIF і компонентне/S-video підключення. Вживана ціна окремо в PriceCharting не знайдена.",
  "spec": "2013 · 250 ГБ / 4 ГБ · HDMI · без S/PDIF",
  "specs": {
   "Рік": "2013",
   "Накопичувач": "250 ГБ або 4 ГБ (500 ГБ у бандлі)",
   "HDMI": "є",
   "Вбудований Wi-Fi": "немає даних"
  },
  "pros": [
   "Найновіший корпус серії",
   "HDMI й сучасні накопичувачі"
  ],
  "cons": [
   "Менше USB-портів",
   "Немає S/PDIF і компонентного виходу"
  ],
  "src": [
   [
    "Wikipedia: List of Xbox 360 retail configurations",
    "https://en.wikipedia.org/wiki/List_of_Xbox_360_retail_configurations"
   ]
  ],
  "market": null
 },
 "x360|Wireless Controller": {
  "desc": "Бездротовий геймпад Xbox 360 (2005), основний контролер покоління. Окремо від консолі продається в різних кольорах.",
  "compat": [
   [
    "Консолі",
    "Xbox 360"
   ]
  ],
  "market": {
   "loose": 19.95,
   "range": [
    7.0,
    34.79
   ],
   "date": "2026-08-20",
   "src": "https://www.pricecharting.com/game/xbox-360/black-xbox-360-wireless-controller",
   "what": "Black Xbox 360 Wireless Controller (без лота з кермом)"
  },
  "src": [
   [
    "PriceCharting: Black Xbox 360 Wireless Controller",
    "https://www.pricecharting.com/game/xbox-360/black-xbox-360-wireless-controller"
   ]
  ]
 },
 "x360|HD DVD Drive": {
  "desc": "Зовнішній HD DVD-привід для Xbox 360 (листопад 2006, $199 на старті). Підключається міні-USB, усю обробку відео й звуку виконує консоль. Знятий з виробництва у лютому 2008.",
  "fits": [
   [
    "Core / Premium",
    "yes",
    "випущений для оригінальних моделей"
   ],
   [
    "Elite",
    "yes",
    "випущений у ту ж епоху; сумісність зберігалася"
   ],
   [
    "Xbox 360 S",
    "partial",
    "джерело не називає S поіменно, лише що пізніші консолі та прошивки зберегли сумісність"
   ],
   [
    "Xbox 360 E",
    "partial",
    "джерело не називає E поіменно, лише що пізніші консолі та прошивки зберегли сумісність"
   ]
  ],
  "compat": [
   [
    "Підключення",
    "міні-USB; працює також як USB-хаб із двома портами"
   ],
   [
    "Статус",
    "знятий з виробництва 23 лютого 2008; після цього ціна впала до $49,99"
   ]
  ],
  "src": [
   [
    "Wikipedia: Xbox 360 HD DVD Player",
    "https://en.wikipedia.org/wiki/Xbox_360_HD_DVD_Player"
   ]
  ]
 },
 "xone|Xbox One": {
  "desc": "Оригінальна Xbox One (2013), яка продавалася разом із сенсором Kinect. Детальні характеристики в перевіреному джерелі не знайдені, тож тут лише базові відомості.",
  "market": null,
  "src": [
   [
    "PriceCharting: список Xbox One (Xbox One 500 GB Black Console, Loose $97.48 на момент перегляду; таблиці продажів не відкрито)",
    "https://www.pricecharting.com/console/xbox-one?view=table"
   ]
  ]
 },
 "xone|Xbox One S": {
  "desc": "Компактніша Xbox One (2016) з підтримкою HDR і 4K UHD Blu-ray. Відеоігри лишаються на рівні базового Xbox One, але процесор і графіка трохи швидші.",
  "spec": "8 ядер 1,75 ГГц · 1,23 TFLOPS · 8 ГБ DDR3",
  "specs": {
   "Процесор": "8 ядер AMD, 1,75 ГГц",
   "Графіка": "Radeon, 1,23 TFLOPS",
   "Пам'ять": "8 ГБ DDR3",
   "Накопичувач": "500 ГБ, 1 або 2 ТБ",
   "Дисковод": "4K UHD Blu-ray"
  },
  "pros": [
   "Підтримка HDR і 4K UHD Blu-ray",
   "Компактніший корпус"
  ],
  "cons": [
   "Ігри не в нативному 4K, лише відео",
   "Слабша за One X"
  ],
  "market": null,
  "src": [
   [
    "Windows Central: Xbox One X vs One S",
    "https://www.windowscentral.com/xbox-one-x-vs-xbox-one-s"
   ],
   [
    "PriceCharting: список Xbox One (Xbox One S 500 GB White Console, Loose $99.99; без таблиці продажів)",
    "https://www.pricecharting.com/console/xbox-one?view=table"
   ]
  ]
 },
 "xone|Xbox One X": {
  "desc": "Найпотужніша Xbox One (2017) з GPU на 6 TFLOPS, 12 ГБ GDDR5 і 1 ТБ. Орієнтована на нативний 4K і детальніші текстури, має 4K UHD Blu-ray.",
  "spec": "8 ядер 2,3 ГГц · 6 TFLOPS · 12 ГБ GDDR5",
  "specs": {
   "Процесор": "8 ядер, 2,3 ГГц",
   "Графіка": "6 TFLOPS, 1172 МГц, 40 CU",
   "Пам'ять": "12 ГБ GDDR5",
   "Накопичувач": "1 ТБ",
   "Дисковод": "4K UHD Blu-ray"
  },
  "pros": [
   "Нативний 4K",
   "Найпотужніша в поколінні"
  ],
  "cons": [
   "Дорожча за One S (на старті $499)"
  ],
  "market": null,
  "src": [
   [
    "Windows Central: Xbox One X vs One S",
    "https://www.windowscentral.com/xbox-one-x-vs-xbox-one-s"
   ],
   [
    "PriceCharting: список Xbox One (Xbox One X 1 TB Black Console, Loose $169.74; без таблиці продажів)",
    "https://www.pricecharting.com/console/xbox-one?view=table"
   ]
  ]
 },
 "xone|Elite Controller": {
  "desc": "Преміальний контролер (серія 1, 2015): сталева конструкція, змінні стіки й D-pad, задні пелюстки, блокування тригерів, два слоти профілів. Не має Bluetooth, на ПК бездротово потребує Xbox Wireless Adapter.",
  "fits": [
   [
    "Xbox One",
    "yes",
    "працює з усіма консолями Xbox One"
   ],
   [
    "Xbox One S",
    "yes",
    "працює з усіма консолями Xbox One"
   ],
   [
    "Xbox One X",
    "yes",
    "працює з усіма консолями Xbox One"
   ]
  ],
  "compat": [
   [
    "Консолі",
    "Xbox One, One S, One X і Series X|S"
   ],
   [
    "ПК",
    "Windows 10/11; бездротово лише через Xbox Wireless Adapter (Bluetooth немає)"
   ],
   [
    "Підключення",
    "Micro-USB або Xbox Wireless"
   ]
  ],
  "market": {
   "loose": 55.0,
   "range": [
    29.99,
    99.99
   ],
   "date": "2026-10-09",
   "src": "https://www.pricecharting.com/game/xbox-one/xbox-one-elite-wireless-controller",
   "what": "Xbox One Elite Wireless Controller (серія 1; без лота лише запчастин)"
  },
  "src": [
   [
    "Wikipedia: Xbox Wireless Controller",
    "https://en.wikipedia.org/wiki/Xbox_Wireless_Controller"
   ],
   [
    "PriceCharting: Xbox One Elite Wireless Controller",
    "https://www.pricecharting.com/game/xbox-one/xbox-one-elite-wireless-controller"
   ]
  ]
 },
 "xone|Adaptive Controller": {
  "desc": "Контролер для гравців з обмеженою рухливістю (вийшов 4 вересня 2018, $99,99): великі куполоподібні кнопки та 19 роз'ємів 3,5 мм для зовнішніх перемикачів. Підтримує три збережені профілі, має акумулятор і працює з Windows 10, Xbox One та Series X|S.",
  "compat": [
   [
    "Консолі",
    "Xbox One, Xbox Series X|S, Windows 10"
   ],
   [
    "Порти",
    "19 роз'ємів 3,5 мм, 2 USB-A для стіків, аудіо 3,5 мм"
   ],
   [
    "Підключення",
    "Xbox Wireless, Bluetooth, кабель USB"
   ]
  ],
  "src": [
   [
    "Wikipedia: Xbox Adaptive Controller",
    "https://en.wikipedia.org/wiki/Xbox_Adaptive_Controller"
   ]
  ],
  "fits": [
   [
    "Xbox One",
    "yes",
    "сумісний з Xbox One на рівні системи"
   ],
   [
    "Xbox One S",
    "yes",
    "сумісний з Xbox One на рівні системи"
   ],
   [
    "Xbox One X",
    "yes",
    "сумісний з Xbox One на рівні системи"
   ]
  ]
 },
 "xone|Xbox One Controller": {
  "desc": "Бездротовий геймпад Xbox One (2013). Пізніші ревізії додали роз'єм 3,5 мм (1697) та Bluetooth (1708); кнопки Share у цієї версії немає.",
  "fits": [
   [
    "Xbox One",
    "yes",
    "сумісний з усіма консолями Xbox One"
   ],
   [
    "Xbox One S",
    "yes",
    "сумісний з усіма консолями Xbox One"
   ],
   [
    "Xbox One X",
    "yes",
    "сумісний з усіма консолями Xbox One"
   ]
  ],
  "compat": [
   [
    "Консолі",
    "Xbox One, One S, One X; також Series X|S"
   ],
   [
    "Підключення",
    "Micro-USB або Xbox Wireless; Bluetooth лише в ревізії 1708 (2016+)"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Xbox Wireless Controller",
    "https://en.wikipedia.org/wiki/Xbox_Wireless_Controller"
   ]
  ]
 },
 "xsx|Series X": {
  "desc": "Старша консоль покоління з дисководом: 1 ТБ (Carbon Black), цифрова версія 1 ТБ (Robot White) або 2 ТБ (Galaxy Black). Важча й суттєво більша за Series S.",
  "spec": "15,1×15,1×30,1 см · 9,8 фунта (≈4,4 кг) · 1 ТБ",
  "specs": {
   "Розміри": "15,1×15,1×30,1 см",
   "Вага": "9,8 фунта (≈4,4 кг)",
   "Накопичувач": "1 ТБ (є версія 2 ТБ)",
   "Дисковод": "є (є й цифрова версія)",
   "Wi-Fi": "двосмуговий 802.11ac"
  },
  "pros": [
   "Підтримує 4K до 120 к/с у сумісних іграх",
   "Слот розширення сховища"
  ],
  "cons": [
   "Велика й важка",
   "Дорога на вторинному ринку"
  ],
  "market": null,
  "src": [
   [
    "Xbox: порівняння консолей",
    "https://www.xbox.com/en-us/consoles/compare"
   ],
   [
    "PriceCharting: список Series X (Xbox Series X 1TB Console, Loose $716.39; без таблиці продажів)",
    "https://www.pricecharting.com/console/xbox-series-x?view=table"
   ]
  ]
 },
 "xsx|Series S": {
  "desc": "Менша цифрова консоль без дисковода: 512 ГБ (Robot White) або 1 ТБ (Carbon Black / Robot White). Значно легша й компактніша, ніж Series X.",
  "spec": "6,5×15,1×27,5 см · 4,25 фунта (≈1,9 кг) · 512 ГБ",
  "specs": {
   "Розміри": "6,5×15,1×27,5 см",
   "Вага": "4,25 фунта (≈1,9 кг)",
   "Накопичувач": "512 ГБ або 1 ТБ",
   "Дисковод": "немає (цифрова)",
   "Wi-Fi": "двосмуговий 802.11ac"
  },
  "pros": [
   "Компактна й легка",
   "Дешевша за Series X"
  ],
  "cons": [
   "Без дисковода",
   "Менше сховища у базовій версії"
  ],
  "market": null,
  "src": [
   [
    "Xbox: порівняння консолей",
    "https://www.xbox.com/en-us/consoles/compare"
   ],
   [
    "PriceCharting: Xbox Series S (PAL-сторінка)",
    "https://www.pricecharting.com/game/1227838"
   ]
  ]
 },
 "xsx|Elite Series 2": {
  "desc": "Преміальний контролер 2019: три положення блокування тригерів, регульований опір стіків, подовжений хват, внутрішній акумулятор і кейс із док-станцією. Профільна кнопка замінює Share; аксесуари не взаємозамінні з серією 1. Є дешевша версія Core.",
  "fits": [
   [
    "Series X",
    "yes",
    "працює з усіма Xbox One та Series X|S"
   ],
   [
    "Series S",
    "yes",
    "те саме"
   ]
  ],
  "compat": [
   [
    "Консолі",
    "Xbox One, Series X|S, Windows 10/11"
   ],
   [
    "Підключення",
    "USB-C, Bluetooth"
   ],
   [
    "Обмеження",
    "Змінні деталі несумісні з Elite Series 1"
   ]
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Xbox Wireless Controller",
    "https://en.wikipedia.org/wiki/Xbox_Wireless_Controller"
   ]
  ]
 },
 "xsx|Adaptive Controller": {
  "desc": "Контролер для гравців з обмеженою рухливістю (вийшов 4 вересня 2018, $99,99): великі куполоподібні кнопки та 19 роз'ємів 3,5 мм для зовнішніх перемикачів. Підтримує три збережені профілі, має акумулятор і працює з Windows 10, Xbox One та Series X|S.",
  "compat": [
   [
    "Консолі",
    "Xbox One, Xbox Series X|S, Windows 10"
   ],
   [
    "Порти",
    "19 роз'ємів 3,5 мм, 2 USB-A для стіків, аудіо 3,5 мм"
   ],
   [
    "Підключення",
    "Xbox Wireless, Bluetooth, кабель USB"
   ]
  ],
  "src": [
   [
    "Wikipedia: Xbox Adaptive Controller",
    "https://en.wikipedia.org/wiki/Xbox_Adaptive_Controller"
   ]
  ],
  "fits": [
   [
    "Series X",
    "yes",
    "Wikipedia: Xbox One та Series X|S"
   ],
   [
    "Series S",
    "yes",
    "те саме"
   ]
  ]
 },
 "xsx|Xbox Wireless Controller": {
  "desc": "Контролер 2020 (модель 1914) з кнопкою Share, USB-C, дещо меншим корпусом і увігнутою хрестовиною. Працює по Bluetooth LE одночасно з Xbox та ще одним пристроєм.",
  "fits": [
   [
    "Series X",
    "yes",
    "рідна модель"
   ],
   [
    "Series S",
    "yes",
    "рідна модель"
   ]
  ],
  "compat": [
   [
    "Консолі",
    "Xbox Series X|S, Xbox One, Windows 10/11"
   ],
   [
    "Підключення",
    "USB-C, Bluetooth LE"
   ]
  ],
  "market": {
   "loose": 26.99,
   "range": [
    8.22,
    50.0
   ],
   "date": "2026-09-28",
   "src": "https://www.pricecharting.com/game/214278",
   "what": "Carbon Black Controller (змішано 1697/1914, 12 останніх продажів)"
  },
  "src": [
   [
    "Wikipedia: Xbox Wireless Controller",
    "https://en.wikipedia.org/wiki/Xbox_Wireless_Controller"
   ],
   [
    "PriceCharting: Carbon Black Controller",
    "https://www.pricecharting.com/game/214278"
   ]
  ]
 },
 "steamdeck|Steam Deck (LCD)": {
  "desc": "Перша Steam Deck (2022): 7-дюймовий IPS-екран 1280×800 до 60 Гц, батарея 40 Вт·год та APU AMD Zen 2 на 7 нм. Продавалася з сховищем 64, 256 або 512 ГБ.",
  "spec": "7″ IPS 60 Гц · 40 Вт·год · Wi-Fi 5",
  "specs": {
   "Екран": "7″ IPS, 1280×800, до 60 Гц",
   "Батарея": "40 Вт·год",
   "Вага": "≈649–669 г (джерело дає обидва значення)",
   "Сховище": "64, 256 або 512 ГБ",
   "APU": "7 нм AMD Zen 2, 4 ядра/8 потоків",
   "Wi-Fi / Bluetooth": "Wi-Fi 5, Bluetooth 5.0"
  },
  "pros": [
   "Дешевша за OLED",
   "Той самий рівень продуктивності, що й в OLED"
  ],
  "cons": [
   "Менша батарея та екран, ніж в OLED",
   "Wi-Fi 5 замість Wi-Fi 6E"
  ],
  "market": null,
  "src": [
   [
    "Windows Central: Steam Deck OLED vs LCD",
    "https://www.windowscentral.com/gaming/steam-deck-oled-vs-steam-deck-lcd-what-are-the-differences"
   ]
  ]
 },
 "steamdeck|Steam Deck OLED": {
  "desc": "Оновлення 2023 року: 7,4-дюймовий HDR OLED до 90 Гц, батарея 50 Вт·год, APU на 6 нм і Wi-Fi 6E. Продуктивність така сама, як у LCD-моделі; сховище 512 ГБ або 1 ТБ.",
  "spec": "7,4″ OLED 90 Гц · 50 Вт·год · Wi-Fi 6E",
  "specs": {
   "Екран": "7,4″ HDR OLED, 1280×800, до 90 Гц",
   "Батарея": "50 Вт·год",
   "Вага": "≈640–669 г (джерело дає обидва значення)",
   "Сховище": "512 ГБ або 1 ТБ",
   "APU": "6 нм AMD, ті самі характеристики",
   "Wi-Fi / Bluetooth": "Wi-Fi 6E, Bluetooth 5.3"
  },
  "pros": [
   "Яскравіший HDR OLED з 90 Гц",
   "Більша батарея й Wi-Fi 6E"
  ],
  "cons": [
   "Дорожча за LCD",
   "Продуктивність APU не змінилася"
  ],
  "market": {
   "loose": 643.73,
   "range": [
    599.0,
    719.99
   ],
   "date": "2026-10-04",
   "src": "https://www.pricecharting.com/game/6076393",
   "what": "Steam Deck OLED 512 ГБ (12 останніх продажів; багато з кейсом/зарядкою; лот із відкритою коробкою $719,99)"
  },
  "src": [
   [
    "Windows Central: Steam Deck OLED vs LCD",
    "https://www.windowscentral.com/gaming/steam-deck-oled-vs-steam-deck-lcd-what-are-the-differences"
   ],
   [
    "PriceCharting: Steam Deck 512GB OLED",
    "https://www.pricecharting.com/game/6076393"
   ]
  ]
 },
 "steamdeck|Docking Station": {
  "desc": "Офіційний док Valve ($89): 3 USB 3.1 Gen 1 Type-A, гігабітний Ethernet, DisplayPort 1.4, HDMI 2.0 та живлення. Підключається до Deck несніманим кабелем USB-C; у комплекті зарядка 45 Вт.",
  "fits": [
   [
    "Steam Deck (LCD)",
    "partial",
    "джерело прямо не називає LCD, лише згадує синю OLED-версію"
   ],
   [
    "Steam Deck OLED",
    "yes",
    "огляд стосується синього OLED-дока"
   ]
  ],
  "compat": [
   [
    "Відео",
    "HDMI 2.0 до 4K/60 Гц або 1440p/120 Гц; FreeSync тоді не підтримувався"
   ],
   [
    "Обмеження",
    "Док не додає графічної потужності й не вмикає зарядку/зображення автоматично"
   ]
  ],
  "market": null,
  "src": [
   [
    "Tom's Hardware: Steam Deck Docking Station",
    "https://www.tomshardware.com/uk/reviews/steam-deck-docking-station"
   ]
  ]
 },
 "steammachine|Alienware Steam Machine": {
  "desc": "Версія Steam Machine від Alienware (листопад 2015). За GameSpot була базова модель за $450 (Core i3, 4 ГБ, GeForce GTX 2 ГБ) та преміальна за $750 (Core i7, 8 ГБ, GeForce GTX 2 ГБ). Перше покоління Steam Machines Valve визнала комерційно невдалим.",
  "spec": "Core i3/i7 · 4/8 ГБ · GeForce GTX 2 ГБ · $450/$750",
  "specs": {
   "Процесор": "Core i3 (базова) / Core i7 (преміум)",
   "ОЗП": "4 ГБ / 8 ГБ",
   "Графіка": "GeForce GTX, 2 ГБ GDDR5",
   "Ціна на старті": "$450 / $750"
  },
  "pros": [
   "Готовий ПК у форматі приставки",
   "SteamOS з бібліотекою Steam"
  ],
  "cons": [
   "Мало ігор для Linux на 2015 рік",
   "Комерційно невдала"
  ],
  "market": null,
  "src": [
   [
    "GameSpot: First Three Steam Machines Released",
    "https://www.gamespot.com/articles/first-three-steam-machines-released-prices-and-spe/1100-6432187/"
   ],
   [
    "Valve Developer Community: Steam Machine",
    "https://developer.valvesoftware.com/wiki/Steam_Machine"
   ]
  ]
 },
 "rog|ROG Ally (Z1 Extreme)": {
  "desc": "Оригінальна ROG Ally (2023) на AMD Ryzen Z1 Extreme, Windows 11 і ціною $699,99 (США). Ally X пізніше отримала більшу батарею й більше пам'яті на тому ж процесорі.",
  "spec": "Ryzen Z1 Extreme",
  "specs": {
   "Процесор": "Ryzen Z1 Extreme",
   "Батарея": "менша, ніж в Ally X (80 Вт·год)",
   "ОЗП": "немає даних",
   "Сховище": "немає даних",
   "Вага": "легша за Ally X приблизно на 11,5%"
  },
  "pros": [
   "Легша за Ally X",
   "Топовий Z1 Extreme"
  ],
  "cons": [
   "Менша батарея, ніж в Ally X"
  ],
  "market": null,
  "src": [
   [
    "ASUS ROG: ROG Ally vs ROG Ally X",
    "https://rog.asus.com/us/articles/rog-ally/rog-ally-vs-rog-ally-x-all-the-improvements-in-the-new-rog-handheld/"
   ]
  ]
 },
 "rog|ROG Ally (Z1)": {
  "desc": "Бюджетна версія 2024 року з AMD Ryzen Z1 замість Z1 Extreme. Докладних характеристик у відкритих джерелах не знайдено.",
  "market": null,
  "src": []
 },
 "rog|ROG Ally X": {
  "desc": "Покращена версія 2024 року ($799,99): батарея 80 Вт·год, 24 ГБ LPDDR5X-7500 і 1 ТБ SSD, процесор той самий Z1 Extreme. Має другий порт USB-C (USB4/Thunderbolt), приблизно на 11,5% важча й на 4,5 мм товща за оригінал.",
  "spec": "Z1 Extreme · 24 ГБ · 1 ТБ · 80 Вт·год",
  "specs": {
   "Процесор": "Ryzen Z1 Extreme",
   "Батарея": "80 Вт·год",
   "ОЗП": "24 ГБ LPDDR5X-7500",
   "Сховище": "1 ТБ",
   "Вага": "приблизно на 11,5% важча за оригінал"
  },
  "pros": [
   "Значно більша батарея",
   "24 ГБ пам'яті та 1 ТБ",
   "Другий порт USB4"
  ],
  "cons": [
   "Важча й товща за оригінал",
   "Дорожча"
  ],
  "market": null,
  "src": [
   [
    "ASUS ROG: ROG Ally vs ROG Ally X",
    "https://rog.asus.com/us/articles/rog-ally/rog-ally-vs-rog-ally-x-all-the-improvements-in-the-new-rog-handheld/"
   ]
  ]
 },
 "legion|Legion Go": {
  "desc": "Оригінальна Legion Go (2023): великий 8,8-дюймовий екран 2560×1600 до 144 Гц і знімні контролери зі стіками. Лише з Windows 11.",
  "spec": "8,8″ 2560×1600 144 Гц · Z1 Extreme · 49,2 Вт·год · 854 г",
  "specs": {
   "Екран": "8,8″, 2560×1600, 144 Гц",
   "Процесор": "Ryzen Z1 Extreme",
   "ОЗП": "16 ГБ",
   "Батарея": "49,2 Вт·год",
   "Вага": "854 г",
   "ОС": "Windows 11"
  },
  "pros": [
   "Чіткіший і швидший екран",
   "Знімні контролери"
  ],
  "cons": [
   "Важча за Go S",
   "Менша батарея, ніж в Go S"
  ],
  "market": null,
  "src": [
   [
    "TechRadar: Legion Go vs Legion Go S",
    "https://www.techradar.com/computing/gaming-computers/lenovo-legion-go-vs-lenovo-legion-go-s-both-handhelds-compared"
   ]
  ]
 },
 "legion|Legion Go S": {
  "desc": "Компактніша й легша (2025) версія без знімних контролерів: екран 8,8″ 1920×1200 до 120 Гц, батарея 55,5 Вт·год. Продається з Windows 11 або SteamOS; SteamOS-модель стартує від $499.",
  "spec": "8,8″ 1920×1200 120 Гц · 55,5 Вт·год · 740 г",
  "specs": {
   "Екран": "8,8″, 1920×1200, 120 Гц",
   "Процесор": "Z1 Extreme (SteamOS) або Ryzen Z2 Go",
   "ОЗП": "16 ГБ (одна модель 32 ГБ)",
   "Батарея": "55,5 Вт·год",
   "Вага": "740 г",
   "ОС": "Windows 11 або SteamOS"
  },
  "pros": [
   "Легша й дешевша",
   "Більша батарея",
   "Варіант із SteamOS"
  ],
  "cons": [
   "Без знімних контролерів",
   "Екран менш чіткий і швидкий, ніж в Go"
  ],
  "market": null,
  "src": [
   [
    "TechRadar: Legion Go vs Legion Go S",
    "https://www.techradar.com/computing/gaming-computers/lenovo-legion-go-vs-lenovo-legion-go-s-both-handhelds-compared"
   ]
  ]
 },
 "claw|Claw A1M": {
  "desc": "Перша MSI Claw (2024) на Intel Core Ultra (Meteor Lake) з 7-дюймовим екраном 1080p 120 Гц і Windows 11. Notebookcheck наводить для моделі A1M-036 Core Ultra 5 135H.",
  "spec": "7″ 1080p 120 Гц · Core Ultra 5 135H · 53 Вт·год · 675 г",
  "specs": {
   "Екран": "7″, 1920×1080, 120 Гц",
   "Процесор": "Core Ultra 5 135H",
   "ОЗП": "16 ГБ LPDDR5",
   "Сховище": "512 ГБ",
   "Батарея": "53 Вт·год",
   "Вага": "675 г"
  },
  "pros": [
   "Легша за Claw 8 AI+",
   "Wi-Fi 7"
  ],
  "cons": [
   "Менша батарея й слабша ефективність, ніж у Lunar Lake"
  ],
  "market": null,
  "src": [
   [
    "Notebookcheck: MSI Claw A1M-036",
    "https://www.notebookcheck.net/MSI-Claw-A1M-036-Reviews-and-Specs.1329244.0.html"
   ]
  ]
 },
 "claw|Claw 8 AI+": {
  "desc": "Модель 2025 року на Intel Lunar Lake (Core Ultra 7 258V) з 8-дюймовим екраном 1920×1200 120 Гц, батареєю 80 Вт·год і 32 ГБ ОЗП. Кращий за A1M в ефективності й часі роботи, але вища ціна: $899,99 у США.",
  "spec": "8″ 1200p 120 Гц · Core Ultra 7 258V · 80 Вт·год · 793 г",
  "specs": {
   "Екран": "8″ IPS, 1920×1200, 120 Гц",
   "Процесор": "Core Ultra 7 258V",
   "ОЗП": "32 ГБ LPDDR5x-8533",
   "Сховище": "512 ГБ–1 ТБ",
   "Батарея": "80 Вт·год",
   "Вага": "793 г"
  },
  "pros": [
   "Більша батарея й екран",
   "Краща ефективність і продуктивність",
   "Два порти USB4/Thunderbolt 4"
  ],
  "cons": [
   "Дорога ($899,99)",
   "Важча за A1M",
   "Нижча багатоядерна продуктивність, ніж у A1M"
  ],
  "market": null,
  "src": [
   [
    "Notebookcheck: MSI Claw 8 AI+ review",
    "https://www.notebookcheck.net/MSI-Claw-8-AI-review-The-best-gaming-handheld-thanks-to-Intel-Lunar-Lake.974004.0.html"
   ]
  ]
 }
});

Object.assign(VARDATA, {
 "genesis|Genesis": {
  "desc": "Північноамериканська назва Mega Drive (1989), у ранніх ревізіях Model 1 є 9-контактний порт EXT, вихід на навушники з регулятором гучності й порт A/V OUT. За оцінкою GameTechWiki, такі консолі мають найкращий звук з усіх Genesis.",
  "market": {
   "loose": 71,
   "range": [
    37,
    109.99
   ],
   "date": "2026-12-10",
   "src": "https://www.pricecharting.com/game/sega-genesis/sega-genesis-model-1-console",
   "what": "Genesis Model 1 (без ігор у лоті; виключено «reads only», комплекти з іграми та з двома джойстиками)"
  },
  "src": [
   [
    "ConsoleMods: Genesis Buying Guide",
    "https://consolemods.org/wiki/Genesis:Buying_Guide"
   ]
  ],
  "specs": {
   "Форм-фактор": "прямокутний (Model 1)",
   "Навушники": "є, з регулятором гучності",
   "Порт розширення": "є (Sega CD, 32X, Power Base Converter)",
   "Звук": "стерео через вихід навушників / A/V"
  },
  "spec": "Прямокутний корпус Model 1 · навушники · порт розширення",
  "pros": [
   "Найкращий звук серед ревізій (за GameTechWiki)",
   "Підтримує Sega CD, 32X і Power Base Converter"
  ],
  "cons": [
   "Ревізії плат різняться якістю звуку й відео",
   "Ранні версії об’ємніші за Model 2"
  ]
 },
 "genesis|Genesis Model 2": {
  "desc": "Компактніша квадратна ревізія без виходу на навушники, з єдиним мультивиходом для відео й звуку (стерео в Північній Америці). У США та Європі має червоний індикатор живлення, у японської версії індикатора немає, а живлення вмикає повзунок.",
  "src": [
   [
    "ConsoleMods: Genesis Buying Guide",
    "https://consolemods.org/wiki/Genesis:Buying_Guide"
   ],
   [
    "PriceCharting: Genesis Model 2",
    "https://www.pricecharting.com/nl/game/sega-genesis/sega-genesis-model-2-console"
   ]
  ],
  "specs": {
   "Форм-фактор": "квадратний, компактніший",
   "Навушники": "немає",
   "Порт розширення": "є (Sega CD, 32X)",
   "Звук": "стерео через мультивихід (залежить від плати)"
  },
  "spec": "Квадратний корпус · без навушників · один мультивихід",
  "pros": [
   "Компактний і легкий у розміщенні",
   "Працює з Sega CD (тісно прилягає)"
  ],
  "cons": [
   "Якість звуку залежить від плати (VA0–VA1.8 слабкі)",
   "Деякі плати мають проблеми з 32X"
  ],
  "market": {
   "loose": 59.51,
   "range": [
    34.95,
    85
   ],
   "date": "2026-11-10",
   "src": "https://www.pricecharting.com/nl/game/sega-genesis/sega-genesis-model-2-console",
   "what": "Genesis Model 2 (бувають з джойстиком і шнурами; виключено нетестовані, мод-версії та без кабелів)"
  }
 },
 "genesis|Power Base Converter": {
  "desc": "Перехідник для запуску картриджів Master System на Mega Drive/Genesis. Працює з контролерами Master System і Genesis.",
  "fits": [
   [
    "Mega Drive",
    "partial",
    "японська й північноамериканська версії підходять лише до Model 1; для Model 2 була окрема європейська версія"
   ],
   [
    "Genesis",
    "partial",
    "північноамериканська версія підходить лише до Model 1"
   ],
   [
    "Genesis Model 2",
    "no",
    "північноамериканська й японська версії не підходять; для Європи випускали версію для Model 2"
   ]
  ],
  "src": [
   [
    "GameTechWiki: Sega Mega Drive/Genesis",
    "https://www.gametechwiki.com/w/index.php/Sega_Mega_Drive/Genesis"
   ],
   [
    "ConsoleMods: Genesis Buying Guide",
    "https://consolemods.org/wiki/Genesis:Buying_Guide"
   ],
   [
    "PriceCharting: Power Base Converter",
    "https://www.pricecharting.com/game/46409"
   ]
  ],
  "market": {
   "loose": 105.76,
   "range": [
    50,
    149.99
   ],
   "date": "2026-08-05",
   "src": "https://www.pricecharting.com/game/46409",
   "what": "Power Base Converter (модель 1620, лише адаптер; виключено комплекти з консоллю та продажі до 2024 р.)"
  },
  "compat": [
   [
    "Підтримувані консолі",
    "Master System і Genesis контролери працюють з адаптером"
   ],
   [
    "Обмеження",
    "Genesis Model 3, Nomad не мають порту розширення — не підходять"
   ]
  ]
 },
 "genesis|Mega Drive": {
  "desc": "Оригінальна японська версія 16-бітної консолі Sega (1988), відома в Америці як Genesis. Для Японії це ревізія типу Model 1; з нею працюють додатки Mega-CD і 32X (залежно від ревізії плати).",
  "src": [
   [
    "ConsoleMods: Genesis Buying Guide",
    "https://consolemods.org/wiki/Genesis:Buying_Guide"
   ]
  ]
 },
 "genesis|Genesis Nomad": {
  "desc": "Портативна версія Genesis (жовтень 1995, лише Північна Америка) з 3,25″ кольоровим LCD з підсвіткою, процесором Motorola 68000 і живленням від шести батарей AA. Грає в картриджі Genesis, але має єдиний окремий порт джойстика, який працює як гравець 2.",
  "spec": "Екран 3,25″ · шість АА · 2–4 год",
  "specs": {
   "Екран": "3,25″ кольоровий LCD",
   "Живлення": "6 × AA",
   "Робота від батареї": "2–4 год",
   "Процесор": "Motorola 68000",
   "Порт джойстика": "один (як гравець 2)",
   "Регіон": "лише Північна Америка"
  },
  "pros": [
   "Запускає звичайні картриджі Genesis",
   "Портативна 16-бітна бібліотека"
  ],
  "cons": [
   "Не підтримує Sega CD, 32X і Power Base Converter",
   "Висока витрата батарей"
  ],
  "market": {
   "loose": 349.57,
   "range": [
    279.99,
    575
   ],
   "date": "2026-12-17",
   "src": "https://www.pricecharting.com:443/game/sega-genesis/sega-nomad",
   "what": "Sega Nomad (виключено з несправним екраном, моди IPS, без звуку та комплекти з грою)"
  },
  "src": [
   [
    "Wikipedia: Genesis Nomad",
    "https://en.wikipedia.org/wiki/Genesis_Nomad"
   ],
   [
    "PriceCharting: Sega Nomad",
    "https://www.pricecharting.com:443/game/sega-genesis/sega-nomad"
   ]
  ]
 },
 "genesis|Mega Drive Mini": {
  "desc": "Міні-консоль Sega 2019 року з вбудованим набором ігор Mega Drive (Genesis); окремі картриджі не потрібні.",
  "src": [],
  "market": {
   "loose": 99.81,
   "range": [
    64.95,
    119.98
   ],
   "date": "2026-12-18",
   "src": "https://www.pricecharting.com/game/sega-genesis/sega-genesis-mini",
   "what": "Genesis Mini 2019 (MK-16000, чорна; виключено 30th Anniversary, відкриті коробки та нестандартні комплекти)"
  }
 },
 "genesis|Sega CD / Mega-CD": {
  "desc": "CD-приставка 1991 року, що підключається до порту розширення Mega Drive/Genesis і додає ігри на дисках. Модель 1 ставиться під Model 1 консоль, Model 2 також сумісна.",
  "market": {
   "loose": 399.99,
   "range": [
    299.99,
    510
   ],
   "date": "2026-12-11",
   "src": "https://www.pricecharting.com/game/sega-cd/sega-cd-model-1-console",
   "what": "Sega CD Model 1 (лише привід; виключено комплекти з Genesis, несправні та без диска)"
  },
  "fits": [
   [
    "Mega Drive",
    "yes",
    "через порт розширення (залежить від ревізії плати)"
   ],
   [
    "Genesis",
    "yes",
    "Model 1 та Model 2 працюють з Sega CD"
   ],
   [
    "Genesis Model 2",
    "yes",
    "Model 1 CD прилягає тісно"
   ],
   [
    "Genesis Nomad",
    "no",
    "не сумісна"
   ]
  ],
  "compat": [
   [
    "Genesis 3",
    "не підтримує Sega CD (немає порту розширення)"
   ]
  ],
  "src": [
   [
    "ConsoleMods: Genesis Buying Guide",
    "https://consolemods.org/wiki/Genesis:Buying_Guide"
   ],
   [
    "PriceCharting: Sega CD Model 1",
    "https://www.pricecharting.com/game/sega-cd/sega-cd-model-1-console"
   ]
  ]
 },
 "genesis|Menacer": {
  "desc": "Бездротовий інфрачервоний світловий пістолет (1992) із трьох знімних частин: пістолет, подвійний приціл і плечовий упор. Сенсор підключається до другого порту джойстика і вмикається на верхівці телевізора; працює на шести AAA на відстані приблизно 4–12 футів.",
  "compat": [
   [
    "Ігри",
    "шестиігровий картридж у комплекті й близько 7 інших ігор (T2: The Arcade Game, Mad Dog McCree, Body Count)"
   ],
   [
    "Екран",
    "працює з ЕПТ, бо рахує рядки розгортки"
   ]
  ],
  "fits": [
   [
    "Mega Drive",
    "yes",
    "порт джойстика 2"
   ],
   [
    "Genesis",
    "yes",
    "порт джойстика 2"
   ],
   [
    "Genesis Model 2",
    "yes",
    "порт джойстика 2"
   ]
  ],
  "src": [
   [
    "Wikipedia: Menacer",
    "https://en.wikipedia.org/wiki/Menacer"
   ]
  ]
 },
 "genesis|32X": {
  "desc": "Розширення (1994), що додає 32-бітну графіку для Genesis. Підключається через порт розширення, тому не працює з Genesis 3 і Nomad.",
  "fits": [
   [
    "Mega Drive",
    "partial",
    "залежить від ревізії плати; деякі плати Model 1 потребують сервісного виправлення"
   ],
   [
    "Genesis",
    "partial",
    "VA4–VA6.8 потребують виправлення"
   ],
   [
    "Genesis Model 2",
    "partial",
    "VA2.3 і VA4 мають проблеми, VA4 глючить на оригінальних картриджах"
   ],
   [
    "Genesis Nomad",
    "no",
    "не сумісний"
   ]
  ],
  "src": [
   [
    "ConsoleMods: Genesis Buying Guide",
    "https://consolemods.org/wiki/Genesis:Buying_Guide"
   ]
  ]
 },
 "genesis|3-Button Controller": {
  "desc": "Стандартний контролер Mega Drive/Genesis (1988) із трьома кнопками дії.",
  "src": []
 },
 "genesis|6-Button Controller": {
  "desc": "Шестикнопковий контролер (1993) для файтингів. Японські Model 2 поставлялися з шестикнопковим контролером.",
  "market": {
   "loose": 26.7,
   "range": [
    16.4,
    30
   ],
   "date": "2026-09-27",
   "src": "https://www.pricecharting.com/game/sega-genesis/sega-genesis-6-button-controller",
   "what": "оригінальний MK-1653 (виключено Saturn, сторонні та MK-1470 з турбо)"
  },
  "src": [
   [
    "GameTechWiki: Sega Mega Drive/Genesis",
    "https://www.gametechwiki.com/w/index.php/Sega_Mega_Drive/Genesis"
   ],
   [
    "PriceCharting: 6 Button Controller",
    "https://www.pricecharting.com/game/sega-genesis/sega-genesis-6-button-controller"
   ]
  ]
 },
 "saturn|Saturn (Model 1)": {
  "desc": "Оригінальна 32-бітна консоль Sega (Японія 22.11.1994, США 11.05.1995, Європа 08.07.1995). Має два процесори Hitachi SH-2, швидкісний CD-привід і слот для картриджів розширення. Має овальні кнопки живлення й скидання з глянцевою рамкою та індикатор «Access» диска.",
  "spec": "2 × SH-2 28,6 МГц · 16 Мбіт RAM · 2× CD-ROM",
  "specs": {
   "Процесори": "2 × Hitachi SH-2 28,6 МГц",
   "Розміри": "260 × 230 × 83 мм",
   "Кнопки живлення": "овальні, глянцева рамка",
   "Індикатор диска": "є («Access»)",
   "Колір": "чорний (Японія й Азія — коричнево-сірий із синіми кнопками)"
  },
  "pros": [
   "Два процесори й слот розширення для картриджів",
   "Індикатор доступу до диска"
  ],
  "cons": [
   "Складна двопроцесорна архітектура",
   "Початкова ціна $399 була вищою за конкурентів"
  ],
  "market": null,
  "src": [
   [
    "ConsoleMods: Saturn Model Differences",
    "https://consolemods.org/wiki/Saturn:Saturn_Model_Differences"
   ],
   [
    "Wikipedia: Sega Saturn",
    "https://en.wikipedia.org/wiki/Sega_Saturn"
   ]
  ]
 },
 "saturn|Hi-Saturn / V-Saturn": {
  "desc": "Сторонні версії Saturn: Hitachi Hi-Saturn (менший корпус із функцією автомобільної навігації) та JVC V-Saturn. Існують для обох ревізій; Model 1 Hi-Saturn має номер MMP-1, V-Saturn — RG-JX1, V-Saturn має матову рамку кнопок. Model 2 Hi-Saturn зустрічається лише на платі VA9.",
  "spec": "Японія · Hitachi / JVC",
  "specs": {
   "Процесори": "2 × Hitachi SH-2 28,6 МГц",
   "Розміри": "Hi-Saturn — менший корпус",
   "Кнопки живлення": "V-Saturn: матова рамка",
   "Індикатор диска": "залежить від ревізії (Model 1/2)",
   "Колір": "залежить від ревізії"
  },
  "market": null,
  "src": [
   [
    "ConsoleMods: Saturn Model Differences",
    "https://consolemods.org/wiki/Saturn:Saturn_Model_Differences"
   ],
   [
    "Wikipedia: Sega Saturn",
    "https://en.wikipedia.org/wiki/Sega_Saturn"
   ]
  ]
 },
 "saturn|Saturn Model 2": {
  "desc": "Здешевлена ревізія (1996) із тими самими розмірами й портами. Має кругле кнопки живлення без рамки, не має індикатора «Access». У Японії випускалась світло-сірою (офіційно білою) за ¥20 000, у США й Європі — чорною.",
  "spec": "Дешевша ревізія · круглі кнопки",
  "specs": {
   "Процесори": "2 × Hitachi SH-2 28,6 МГц",
   "Розміри": "260 × 230 × 83 мм (як Model 1)",
   "Кнопки живлення": "круглі, без рамки",
   "Індикатор диска": "немає",
   "Колір": "Японія — світло-сірий; США, Європа, Корея — чорний"
  },
  "pros": [
   "Дешевша",
   "Єдиний контролер у всьому світі"
  ],
  "cons": [
   "Немає індикатора Access",
   "Спрощена конструкція"
  ],
  "market": null,
  "src": [
   [
    "ConsoleMods: Saturn Model Differences",
    "https://consolemods.org/wiki/Saturn:Saturn_Model_Differences"
   ],
   [
    "Wikipedia: Sega Saturn",
    "https://en.wikipedia.org/wiki/Sega_Saturn"
   ]
  ]
 },
 "saturn|3D Control Pad": {
  "desc": "Контролер (1996), створений для Nights into Dreams: звичайний пад із аналоговим стіком для напрямків.",
  "market": {
   "loose": 85.28,
   "range": [
    64.99,
    94.99
   ],
   "date": "2026-09-13",
   "src": "https://www.pricecharting.com/game/40398",
   "what": "Saturn 3D Controller MK-80117 (виключено нерозпаковані/в коробці та продажі «read description»)"
  },
  "compat": [
   [
    "Ігри",
    "Nights into Dreams та інші ігри з аналоговою підтримкою"
   ]
  ],
  "fits": [
   [
    "Saturn (Model 1)",
    "yes",
    "порт контролера Saturn"
   ],
   [
    "Hi-Saturn / V-Saturn",
    "yes",
    "порт контролера Saturn"
   ],
   [
    "Saturn Model 2",
    "yes",
    "порт контролера Saturn"
   ]
  ],
  "src": [
   [
    "Wikipedia: Sega Saturn",
    "https://en.wikipedia.org/wiki/Sega_Saturn"
   ],
   [
    "PriceCharting: Saturn 3D Controller",
    "https://www.pricecharting.com/game/40398"
   ]
  ]
 },
 "saturn|NetLink": {
  "desc": "Модем 28,8 кбіт/с, що вставляється в слот картриджів Saturn: для прямого дозвону в мультиплеєрі, веб-перегляду й чату. Підтримували Daytona USA, Duke Nukem 3D, Saturn Bomberman, Sega Rally та Virtual On.",
  "compat": [
   [
    "Підключення",
    "слот для картриджів"
   ],
   [
    "Ігри",
    "Daytona USA, Duke Nukem 3D, Saturn Bomberman, Sega Rally, Virtual On"
   ]
  ],
  "fits": [
   [
    "Saturn (Model 1)",
    "yes",
    "слот картриджів"
   ],
   [
    "Hi-Saturn / V-Saturn",
    "partial",
    "джерело не уточнює"
   ],
   [
    "Saturn Model 2",
    "yes",
    "слот картриджів"
   ]
  ],
  "src": [
   [
    "Wikipedia: Sega Saturn",
    "https://en.wikipedia.org/wiki/Sega_Saturn"
   ]
  ]
 },
 "saturn|Control Pad": {
  "desc": "Стандартний контролер Saturn (1994) із шістьма кнопками й двома плечовими. Для Model 1 поза Японією постачався інший дизайн, а у Model 2 по всьому світу пішов японський.",
  "src": [
   [
    "ConsoleMods: Saturn Model Differences",
    "https://consolemods.org/wiki/Saturn:Saturn_Model_Differences"
   ]
  ]
 },
 "dc|Dreamcast": {
  "desc": "Остання консоль Sega (Японія 27.11.1998, США 09.09.1999, Європа 14.10.1999) із процесором Hitachi SH-4 200 МГц і графікою NEC PowerVR2. Диски GD-ROM. Модем у японської моделі та всіх PAL-консолей 33,6 кбіт/с, у США й японських після 09.09.1999 — 56 кбіт/с. Регіональне блокування.",
  "spec": "SH-4 200 МГц · 16 МБ RAM · GD-ROM 12× · ~1,5 кг",
  "specs": {
   "Процесор": "Hitachi SH-4 200 МГц",
   "Пам’ять": "16 МБ + 8 МБ відео + 2 МБ звук",
   "Носій": "GD-ROM 12×",
   "Модем": "33,6 кбіт/с (Японія 1998, PAL) / 56 кбіт/с (США)",
   "Вага": "≈1,5 кг",
   "Регіональне блокування": "так"
  },
  "pros": [
   "Вбудований модем",
   "Потужна на свій час графіка PowerVR2"
  ],
  "cons": [
   "Регіональне блокування",
   "Короткий життєвий цикл консолі"
  ],
  "market": {
   "loose": 149.97,
   "range": [
    100,
    199.99
   ],
   "date": "2026-12-21",
   "src": "https://www.pricecharting.com/game/13193",
   "what": "Dreamcast NTSC-U HKT-3020 (виключено комплекти з іграми, 4 контролерами, Sports Edition, нетестовані й без деталей)"
  },
  "src": [
   [
    "Wikipedia: Dreamcast",
    "https://www.wikiwand.com/en/articles/Dreamcast"
   ],
   [
    "PriceCharting: Dreamcast",
    "https://www.pricecharting.com/game/13193"
   ]
  ]
 },
 "dc|VMU": {
  "desc": "Карта пам’яті на 128 кБ із маленьким LCD, хрестовиною й чотирма кнопками: зберігає збереження ігор і може працювати як мінімальна портативна гра.",
  "compat": [
   [
    "Слот",
    "вставляється у слот контролера Dreamcast"
   ]
  ],
  "fits": [
   [
    "Dreamcast",
    "yes",
    "слоти контролера Dreamcast"
   ]
  ],
  "src": [
   [
    "Wikipedia: Dreamcast",
    "https://www.wikiwand.com/en/articles/Dreamcast"
   ]
  ]
 },
 "dc|Jump Pack": {
  "desc": "Офіційний вібромодуль Sega для віддачі; вставляється в слот розширення контролера. Сторонньою альтернативою був Tremor Pack від Performance.",
  "compat": [
   [
    "Слот",
    "слот розширення контролера (замість VMU)"
   ]
  ],
  "fits": [
   [
    "Dreamcast",
    "yes",
    "слот розширення контролера"
   ]
  ],
  "src": [
   [
    "Wikipedia: Dreamcast",
    "https://www.wikiwand.com/en/articles/Dreamcast"
   ]
  ]
 },
 "dc|Controller": {
  "desc": "Контролер на основі 3D-пада Saturn: аналоговий стік, хрестовина, чотири кнопки дії, Start і два аналогові тригери. Консоль має чотири порти й постачається з одним контролером.",
  "market": {
   "loose": 24.89,
   "range": [
    15,
    25
   ],
   "date": "2026-11-16",
   "src": "https://www.pricecharting.com/game/19255",
   "what": "Dreamcast Controller HKT-7700 (виключено кольорові/прозорі, light gun, пакети по два та нетестовані)"
  },
  "fits": [
   [
    "Dreamcast",
    "yes",
    "стандартний комплект консолі"
   ]
  ],
  "src": [
   [
    "Wikipedia: Dreamcast",
    "https://www.wikiwand.com/en/articles/Dreamcast"
   ],
   [
    "PriceCharting: Dreamcast Controller",
    "https://www.pricecharting.com/game/19255"
   ]
  ]
 },
 "sg1000|SC-3000": {
  "desc": "Комп’ютерна версія SG-1000 (15.07.1983) із вбудованою клавіатурою chiclet і 2 КБ ОЗП (в SG-1000 — 1 КБ). Має ті самі Z80A 3,58 МГц; до неї підключали касетний магнітофон, принтер і дисковод. Продано близько 300 000 штук у світі.",
  "spec": "Z80A 3,58 МГц · 2 КБ ОЗП · клавіатура",
  "specs": {
   "Процесор": "Z80A 3,58 МГц",
   "ОЗП": "2 КБ",
   "Клавіатура": "вбудована (chiclet)",
   "Контролери": "джерело не уточнює",
   "Випуск": "15.07.1983, Японія"
  },
  "pros": [
   "Вбудована клавіатура: можна програмувати",
   "Підтримка касети, принтера, дисковода"
  ],
  "cons": [
   "Лише 2 КБ ОЗП",
   "Продавалась переважно в Японії"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: SG-1000",
    "https://en.wikipedia.org/wiki/SG-1000"
   ]
  ]
 },
 "sg1000|SG-1000 II": {
  "desc": "Переробка SG-1000 (31.07.1984, ¥15 000): замість приєднаного джойстика з’явилися два знімні джойпади. Процесор і ОЗП за даними Wikipedia не змінилися. Периферія SK-1100 підключається через слот розширення.",
  "spec": "Z80A 3,58 МГц · 1 КБ ОЗП · два знімні пади",
  "specs": {
   "Процесор": "Z80A 3,58 МГц",
   "ОЗП": "1 КБ",
   "Клавіатура": "немає (SK-1100 опційно)",
   "Контролери": "два знімні джойпади",
   "Випуск": "31.07.1984, Японія"
  },
  "pros": [
   "Знімні контролери",
   "Та сама бібліотека SG-1000"
  ],
  "cons": [
   "Лише 1 КБ ОЗП",
   "Лише RF-вихід на телевізор"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: SG-1000",
    "https://en.wikipedia.org/wiki/SG-1000"
   ]
  ]
 },
 "sms|Mark III": {
  "desc": "Японська версія (жовтень 1985, ¥15 000) з слотом Sega Card, опційним вбудованим FM-чипом і опційним RF-передавачем. Для SegaScope 3-D потрібен додатковий конвертер. Корпус найменший: 318 × 145 × 52 мм.",
  "spec": "Z80A · слот Sega Card · 318 × 145 × 52 мм",
  "specs": {
   "Процесор": "Zilog Z80A",
   "Слот Sega Card": "є",
   "3-D окуляри": "через окремий конвертер",
   "FM-звук": "опційно",
   "Розміри": "318 × 145 × 52 мм"
  },
  "pros": [
   "Слот для Sega Card",
   "Опційний FM-звук"
  ],
  "cons": [
   "Для 3-D окулярів потрібен конвертер",
   "Лише в Японії"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Master System",
    "https://en.wikipedia.org/wiki/Master_System"
   ]
  ]
 },
 "sms|Master System": {
  "desc": "Mark III, перепаковані для Заходу (Північна Америка 1986, Європа 1987): апаратно майже ідентичні. Корпус більший (365 × 170 × 70 мм). Західні моделі з AV-портом виводили композит або RGB. Японська Master System (жовтень 1987) додала FM-чип, перемикач автострільби й порт для 3-D окулярів.",
  "spec": "Z80A · Sega Card · 365 × 170 × 70 мм",
  "specs": {
   "Процесор": "Zilog Z80A",
   "Слот Sega Card": "є",
   "3-D окуляри": "підтримує",
   "FM-звук": "лише японська Master System",
   "Розміри": "365 × 170 × 70 мм"
  },
  "pros": [
   "Підтримка 3-D окулярів і Light Phaser",
   "AV-порт у деяких версіях"
  ],
  "cons": [
   "Громіздкіша за Mark III",
   "Звичайно без FM-звуку в західних версіях"
  ],
  "market": {
   "loose": 150,
   "range": [
    89.99,
    149.98
   ],
   "date": "2026-12-05",
   "src": "https://www.pricecharting.com/game/19068",
   "what": "Master System NTSC-U (лише консоль із 1 контролером або без; виключено комплекти з Power Base, Light Phaser, іграми, нетестовані та несправні)"
  },
  "src": [
   [
    "Wikipedia: Master System",
    "https://en.wikipedia.org/wiki/Master_System"
   ]
  ]
 },
 "sms|Master System II": {
  "desc": "Здешевлений редизайн (1990, Північна Америка, Австралазія, Європа): прибрано слот Sega Card, кнопку скидання, індикатор живлення, порт розширення, стартову заставку. У більшості регіонів лишився лише RF-вихід. Працює лише з картриджами й несумісна з 3-D окулярами.",
  "spec": "Z80A · лише картриджі · RF",
  "specs": {
   "Процесор": "Zilog Z80A",
   "Слот Sega Card": "немає",
   "3-D окуляри": "несумісна",
   "FM-звук": "немає",
   "Розміри": "джерело не уточнює"
  },
  "pros": [
   "Дешева й проста",
   "Працює з більшістю картриджів"
  ],
  "cons": [
   "Немає слота Sega Card",
   "Несумісна з 3-D окулярами",
   "Лише RF-вихід у більшості регіонів"
  ],
  "market": null,
  "src": [
   [
    "Wikipedia: Master System",
    "https://en.wikipedia.org/wiki/Master_System"
   ]
  ]
 },
 "sms|Light Phaser": {
  "desc": "Світловий пістолет Master System (1986), наступником якого став Menacer.",
  "compat": [
   [
    "Консоль",
    "Master System; Master System II — частково не уточнено"
   ]
  ],
  "fits": [
   [
    "Mark III",
    "partial",
    "джерело не уточнює"
   ],
   [
    "Master System",
    "yes",
    "світловий пістолет для консолі"
   ],
   [
    "Master System II",
    "partial",
    "джерело не уточнює"
   ]
  ],
  "src": [
   [
    "Wikipedia: Menacer (згадка про Light Phaser як попередника)",
    "https://en.wikipedia.org/wiki/Menacer"
   ]
  ]
 },
 "sms|3-D Glasses": {
  "desc": "Стереоокуляри SegaScope 3-D (1987). Для Mark III потрібен додатковий конвертер, у японської Master System є окремий порт, а Master System II з ними несумісна.",
  "fits": [
   [
    "Mark III",
    "partial",
    "потрібен окремий конвертер"
   ],
   [
    "Master System",
    "yes",
    "японська Master System має спеціальний порт"
   ],
   [
    "Master System II",
    "no",
    "несумісна"
   ]
  ],
  "src": [
   [
    "Wikipedia: Master System",
    "https://en.wikipedia.org/wiki/Master_System"
   ]
  ]
 },
 "sms|Controller": {
  "desc": "Стандартний контролер Master System (1985): хрестовина й дві кнопки. Контролери й світловий пістолет — спільні аксесуари для різних моделей.",
  "fits": [
   [
    "Mark III",
    "yes",
    "спільні контролери"
   ],
   [
    "Master System",
    "yes",
    "стандартний комплект"
   ],
   [
    "Master System II",
    "yes",
    "стандартний комплект"
   ]
  ],
  "src": [
   [
    "Wikipedia: Master System",
    "https://en.wikipedia.org/wiki/Master_System"
   ]
  ]
 },
 "gg|Game Gear Micro": {
  "desc": "Мініатюрна версія Game Gear (Японія, 2020), випущена до 60-річчя Sega. Це ретро-консоль із вбудованими іграми, а не відтворення портативної консолі 1990 року в оригінальному розмірі.",
  "src": []
 },
 "tg16|PC Engine": {
  "desc": "Японська PC Engine (1987): мала біла консоль з міні-DIN портом контролера, лише RF-виходом і великим портом розширення. Грає в HuCard, але не сумісна напряму з TG-16 карткам.",
  "spec": "біла · RF · порт розширення",
  "specs": {
   "Відеовихід": "лише RF",
   "Порт розширення": "великий",
   "Порт контролера": "міні-DIN",
   "CD-привід": "через додаток CD-ROM²",
   "Колір": "білий"
  },
  "pros": [
   "Компактний корпус",
   "Порт розширення для CD-ROM²"
  ],
  "cons": [
   "Лише RF-вихід",
   "Картки HuCard не взаємозамінні з TG-16"
  ],
  "market": null,
  "src": [
   [
    "ConsoleMods: TG16 Model Differences",
    "https://consolemods.org/wiki/TG16:TurboGrafx-16_Model_Differences"
   ]
  ]
 },
 "tg16|PC Engine Duo": {
  "desc": "Модель із вбудованим CD-приводом (Японія вересень 1991, США жовтень 1992 як TurboDuo): підтримує Super CD-ROM², 256 КБ ОЗП замість 64 КБ, 5-контактний AV-вихід і роз’єм навушників. Порту розширення немає. Типова проблема — витікання конденсаторів.",
  "spec": "вбудований CD · 256 КБ ОЗП · AV · навушники",
  "specs": {
   "Відеовихід": "5-контактний DIN AV",
   "Порт розширення": "немає",
   "Порт контролера": "див. джерело",
   "CD-привід": "вбудований, Super CD-ROM²",
   "Колір": "залежить від ревізії (TurboDuo чорний)"
  },
  "pros": [
   "Все в одному: HuCard + CD",
   "AV-вихід і навушники"
  ],
  "cons": [
   "Витікання конденсаторів; часто потрібен ремонт плати",
   "Немає порту розширення"
  ],
  "market": {
   "loose": 679.45,
   "range": [
    400,
    1099.99
   ],
   "date": "2026-11-07",
   "src": "https://www.pricecharting.com/game/32768",
   "what": "TurboDuo (США, не японська PC Engine Duo); виключено Analogue Duo, TurboGrafx-CD із докстанцією, комплекти з іграми й без звуку; великий розкид цін"
  },
  "src": [
   [
    "ConsoleMods: TG16 Model Differences",
    "https://consolemods.org/wiki/TG16:TurboGrafx-16_Model_Differences"
   ]
  ]
 },
 "tg16|PC Engine GT / TurboExpress": {
  "desc": "Портативна версія (1990) із кольоровим екраном, що запускає HuCard. Опційно мала ТВ-тюнер; живлення від шести батарей AA (2–3 години), товщина близько 1,8 дюйма. Часта проблема — витікання конденсаторів.",
  "spec": "кольоровий екран · 6 × AA · 2–3 год",
  "specs": {
   "Екран": "кольоровий",
   "Живлення": "6 × AA",
   "Робота від батарей": "2–3 год",
   "Носій": "HuCard",
   "Додатково": "ТВ-тюнер"
  },
  "pros": [
   "Портативна з кольоровим екраном",
   "Опційний ТВ-тюнер"
  ],
  "cons": [
   "Мала автономність",
   "Витікання конденсаторів"
  ],
  "market": null,
  "src": [
   [
    "ConsoleMods: TG16 Model Differences",
    "https://consolemods.org/wiki/TG16:TurboGrafx-16_Model_Differences"
   ]
  ]
 },
 "tg16|CD-ROM² / TurboGrafx-CD": {
  "desc": "CD-приставка: PC Engine CD (Японія, грудень 1988) = інтерфейс IFU-30 + привід CDR-30, дає RCA AV, 64 КБ кеша й збереження. TurboGrafx-CD (США, кінець 1989) має інший корпус. Японські й американські приводи взаємозамінні, ігри не мають регіонального блоку.",
  "compat": [
   [
    "Системні картки",
    "японські системні картки не працюють на TG-16 і навпаки"
   ],
   [
    "Проблеми",
    "CDR-30: розбухає центральна шестерня, витікають конденсатори"
   ]
  ],
  "fits": [
   [
    "PC Engine",
    "yes",
    "через порт розширення"
   ],
   [
    "PC Engine Duo",
    "no",
    "привід вбудований, порту розширення немає"
   ],
   [
    "PC Engine GT / TurboExpress",
    "no",
    "портативна, без порту розширення"
   ]
  ],
  "src": [
   [
    "ConsoleMods: TG16 Model Differences",
    "https://consolemods.org/wiki/TG16:TurboGrafx-16_Model_Differences"
   ]
  ]
 },
 "tg16|Controller": {
  "desc": "Стандартний контролер (1987): дві кнопки дії, Run і Select. У PC Engine міні-DIN порт, у TG-16 — повнорозмірний DIN.",
  "fits": [
   [
    "PC Engine",
    "yes",
    "міні-DIN порт"
   ],
   [
    "PC Engine Duo",
    "partial",
    "джерело не уточнює"
   ],
   [
    "PC Engine GT / TurboExpress",
    "no",
    "портативна консоль без порту"
   ]
  ],
  "src": [
   [
    "ConsoleMods: TG16 Model Differences",
    "https://consolemods.org/wiki/TG16:TurboGrafx-16_Model_Differences"
   ]
  ]
 },
 "neogeo|MVS": {
  "desc": "Аркадна система Multi Video System (Японія 16.04.1990, США 22.08.1990) у варіантах на 1, 2, 4 і 6 слотів для картриджів. Апаратно ідентична AES, але картриджі фізично не взаємозамінні. Продано близько мільйона одиниць.",
  "spec": "1/2/4/6 слотів · апаратно як AES",
  "specs": {
   "Слоти": "1, 2, 4 або 6",
   "Апаратна основа": "як AES",
   "Картриджі": "не взаємозамінні з AES",
   "Випуск": "1990",
   "Продажі": "≈1 млн"
  },
  "market": null,
  "src": [
   [
    "Wikipedia: Neo Geo",
    "https://en.wikipedia.org/wiki/Neo_Geo"
   ]
  ]
 },
 "neogeo|Neo Geo CD": {
  "desc": "Дискова версія (Японія 09.09.1994, Європа 03.12.1994, США 15.01.1996, $399) із Motorola 68000 12 МГц і Z80 4 МГц. Моделі: front-loader (лише Японія, ≈25 000), top-loader (найпоширеніша), CDZ (Японія, подвійна швидкість). Довге завантаження 30–60 с. Регіональне блокування немає; приймає контролери AES.",
  "spec": "68000 12 МГц · 7 МБ ОЗП · завантаження 30–60 с",
  "specs": {
   "Процесор": "Motorola 68000 12 МГц + Z80 4 МГц",
   "ОЗП": "56 Мбіт (7 МБ)",
   "Носій": "CD",
   "Час завантаження": "30–60 с",
   "Регіональне блокування": "ні"
  },
  "pros": [
   "Дешеві CD-ігри порівняно з картриджами",
   "Відтворює аудіо-CD"
  ],
  "cons": [
   "Довге завантаження",
   "Одношвидкісний привід у США"
  ],
  "market": {
   "loose": 506,
   "range": [
    412,
    599.99
   ],
   "date": "2026-07-13",
   "src": "https://www.pricecharting.com/game/45812",
   "what": "Neo Geo CD top-loader (мало продажів: лише 5 за весь час, у діапазоні 2 останні; 599.99 — модифікована плата)"
  },
  "src": [
   [
    "Wikipedia: Neo Geo CD",
    "https://en.wikipedia.org/wiki/Neo_Geo_CD"
   ]
  ]
 },
 "neogeo|Arcade Stick": {
  "desc": "Оригінальний аркадний джойстик Neo Geo (1990) з тією самою розкладкою з чотирьох кнопок, що й кабінет MVS. Сучасний Neo Geo Arcade Stick Pro (2019) — окремий продукт.",
  "fits": [
   [
    "MVS",
    "partial",
    "кабінет має свою розкладку; джерело не уточнює"
   ],
   [
    "Neo Geo CD",
    "yes",
    "приймає контролери AES"
   ]
  ],
  "src": [
   [
    "Wikipedia: Neo Geo",
    "https://en.wikipedia.org/wiki/Neo_Geo"
   ],
   [
    "Wikipedia: Neo Geo CD",
    "https://en.wikipedia.org/wiki/Neo_Geo_CD"
   ]
  ]
 },
 "3do|Panasonic FZ-1": {
  "desc": "Перша модель 3DO (1993) від Panasonic: 32-бітний ARM60 12,5 МГц, 2 МБ ОЗП, 1 МБ VRAM, CD-ROM, графіка 320×240 / 384×288. Журнал Time назвав її Product of the Year 1993. Дані порівняння з FZ-10 у джерелі відсутні.",
  "spec": "ARM60 12,5 МГц · 2 МБ ОЗП + 1 МБ VRAM · CD-ROM",
  "specs": {
   "Процесор": "ARM60 12,5 МГц",
   "Пам’ять": "2 МБ + 1 МБ VRAM",
   "Носій": "CD-ROM",
   "Графіка": "320×240 / 384×288",
   "Звук": "16-біт стерео 44,1 кГц"
  },
  "market": {
   "loose": 269.43,
   "range": [
    164.99,
    271
   ],
   "date": "2026-08-08",
   "src": "https://www.pricecharting.com/game/5040492",
   "what": "3DO FZ-1 (лише консоль із 1 контролером; виключено комплекти з коробкою, ODE-модами та іграми) (мало продажів)"
  },
  "src": [
   [
    "Wikipedia: 3DO Interactive Multiplayer",
    "https://wikiwand.com/en/3DO_Interactive_Multiplayer"
   ]
  ]
 },
 "3do|Panasonic FZ-10": {
  "desc": "Компактніша модель 3DO від Panasonic (1994). Джерело в моїй вибірці не містило деталей відмінностей від FZ-1.",
  "src": []
 },
 "3do|Controller": {
  "desc": "Контролер 3DO (1993) із гніздом для підключення другого контролера.",
  "fits": [
   [
    "Panasonic FZ-1",
    "yes",
    "стандартний контролер 3DO"
   ],
   [
    "Panasonic FZ-10",
    "yes",
    "стандартний контролер 3DO"
   ]
  ],
  "src": []
 }
});
