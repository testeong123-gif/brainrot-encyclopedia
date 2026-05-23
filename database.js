const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'brainrots.db'));

db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS brainrots (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    rarity TEXT NOT NULL,
    base_price REAL
  );

  CREATE TABLE IF NOT EXISTS mutations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    multiplier REAL,
    type TEXT NOT NULL CHECK(type IN ('normal','event')),
    chance TEXT,
    description TEXT
  );
`);

const brainrots = [
  [1,'Noobini Pizzanini','Common',2],[2,'Lirili Larila','Common',3],[3,'Tim Cheese','Common',3],
  [4,'Talpa Di Fero','Common',4],[5,'Svinina Bombardino','Common',5],[6,'Pipi Kiwi','Common',6],
  [7,'Trippi Troppi','Common',7],[8,'Fluriflura','Common',7],
  [9,'Gangster Footera','Rare',15],[10,'Bandito Bobritto','Rare',17],[11,'Boneca Ambalabu','Rare',17],
  [12,'Ta Ta Ta Ta Sahur','Rare',18],[13,'Ballerina Cappuccina','Rare',19],[14,'Cappuccino Assassino','Rare',22],
  [15,'Brr Brr Patapim','Rare',22],[16,'Cacto Hipopotamo','Rare',26],
  [17,'Garamaramam','Epic',40],[18,'Madung','Epic',44],[19,'Waterdino','Epic',50],[20,'Pesto Mortioni','Epic',52],
  [21,'Pannaburro','Epic',62],[22,'Mangolini Parrocini','Epic',64],[23,'Orcalero','Epic',64],
  [24,'John Pork','Epic',72],[25,'Gattatino Nyanino','Epic',76],
  [26,'Chimpanzini Bananini','Legendary',100],[27,'Plan Red','Legendary',130],[28,'Plan Blue','Legendary',140],
  [29,'Capi Taco','Legendary',150],[30,'Trulimero Trulicina','Legendary',160],
  [31,'Bambini Crostini','Legendary',160],[32,'Elefantucci Bananucci','Legendary',170],
  [33,'Bananita Dolphinita','Legendary',210],[34,'Salamino Penguino','Legendary',229],
  [35,'Penguino Cocosino','Mythic',450],[36,'67','Mythic',500],[37,'Burbaloni Luliloli','Mythic',550],
  [38,'Chef Crabracadabra','Mythic',600],[39,'Capybara Eggplant','Mythic',650],[40,'Bangello','Mythic',725],
  [41,'Elefanto Frigo','Mythic',775],[42,'Rinooccio Verdini','Mythic',880],[43,'Glorbo Fruttodrilo','Mythic',919],
  [44,'Udin Din Din Dun','Godly',1800],[45,'Pandaccini Bananini','Godly',2000],
  [46,'Octopusini Bluberini','Godly',2100],[47,'Strawberrelli Flamingelli','Godly',2300],
  [48,'Sigma Boy','Godly',2400],[49,'Frigo Camelo','Godly',2600],[50,'Orangutini Ananasini','Godly',2700],
  [51,'Rhino Toasterino','Godly',2900],[52,'Bombardiro Crocodilo','Godly',3100],
  [53,'Bombini Gusini','Secret',4700],[54,'Castlino Fortini','Secret',5000],[55,'Tuff Toucan','Secret',5300],
  [56,'Fryuro','Secret',5800],[57,'Burguro','Secret',6200],[58,'Guest666','Secret',7000],
  [59,'Zibra Zubra Zibralini','Secret',7700],[60,'Cavallo Virtuoso','Secret',8500],
  [61,'Gorillo Watermelondrillo','Secret',9500],[62,'Cocofanto Elefanto','Secret',10000],
  [63,'Bambu Sahur','Secret',13000],
  [64,'WL','Divine',15000],[65,'Girafa Celeste','Divine',17000],[66,'Tralalero Tralala','Divine',18000],
  [67,'Tralalerita Tralala','Divine',18000],[68,'Peant Jarro','Divine',20000],
  [69,'Dipperi Chiperini','Divine',20000],[70,'Rexosaurus','Divine',23000],[71,'1x1x1x1','Divine',23000],
  [72,'Matteo','Divine',25000],[73,'Espresso Signora','Divine',28000],
  [74,'Alessio','Hacked',28000],[75,'Tripi Tropi Tropa Tripa','Hacked',28000],
  [76,'Swag Soda','Hacked',29000],[77,'Stoppo Luminino','Hacked',30000],
  [78,'Torrtuginni Dragonfrutini','Hacked',32000],[79,'Tictac Sahur','Hacked',38000],
  [80,'Cactus Pingu','Hacked',45000],[81,'Los Primos Blue','Hacked',45000],
  [82,'La Vacca Saturno Saturnita','Hacked',50000],[83,'Agarrini La Palini','Hacked',54000],
  [84,'Karkerkar Kurkur','OG',120000],[85,'Blackhole Goat','OG',125000],
  [86,'Compactaroni Diskaloni','OG',135000],[87,'Cappuccino Clownino','OG',135000],
  [88,'Nuclearo Dinossauro','OG',150000],[89,'Los Noo My Hotspotsitos','OG',160000],
  [90,'Crazylone Pizalone','OG',175000],[91,'Corn Sahur','OG',185000],[92,'Meowl','OG',200000],
  [93,'Chillin Chilli','OG',220000],[94,'Strawberry Elephant','OG',220000],
  [95,'Dragonfrutina Dolphinita','Celestial',350000],[96,'Guerriro Digitale','Celestial',380000],
  [97,'Chicleteira Bicicleteira','Celestial',400000],[98,'Pot Hotspot','Celestial',430000],
  [99,'Krupuk Pagi Pagi','Celestial',460000],[100,'Beluga Beluga','Celestial',500000],
  [101,'Tralaledon','Celestial',550000],[102,'Anpali Babel','Celestial',600000],
  [103,'Ketchuru e Musturu','Celestial',650000],[104,'Los Primos','Celestial',700000],
  [105,'Mastodontico Telepiedone','Celestial',800000],
  [106,'Ketupat Kepat','Eternal',900000],[107,'Professora 67','Eternal',1000000],
  [108,'Astro Tim','Eternal',1100000],[109,'Baba Yaga','Eternal',1200000],
  [110,'Kicky','Eternal',1400000],
  [111,'Spaghetti Toilet','Exclusive',null],[112,'Dragon Cannelloni','Exclusive',null],
  [113,'Esok Sekolah','Exclusive',null],[114,'Rocky','Exclusive',null],
];

const mutations = [
  ['Normal',1,'normal','Sempre','Sem bônus'],
  ['Gold',1.5,'normal','1 em 10','Multiplicador x1.5'],
  ['Diamond',2,'normal','1 em 25','Multiplicador x2'],
  ['Plasma',4,'normal','1 em 100','Multiplicador x4'],
  ['Molten',6,'normal','1 em 300','Multiplicador x6'],
  ['Radioactive',8,'normal','1 em 800','Multiplicador x8'],
  ['Shadow',12,'normal','1 em 2.000','Multiplicador x12'],
  ['Electrified',16,'normal','1 em 5.000','Multiplicador x16'],
  ['Rainbow',30,'normal','1 em 20.000','Multiplicador x30'],
  ['Astral',null,'event','Evento','Multiplicador não confirmado'],
  ['Virus',10,'event','0.1%','Multiplicador x10'],
  ['Void',10,'event','Evento','Multiplicador x10'],
  ['Enchanted',12,'event','Evento','Multiplicador x12'],
  ['Wet',16,'event','Evento','Multiplicador x16'],
  ['Alien',22,'event','Evento','Multiplicador x22'],
  ['Bacon',30,'event','Admin Abuse','Multiplicador x30'],
  ['Phantom',35,'event','Evento','Multiplicador x35 (mais forte!)'],
];

const insertBrainrot = db.prepare(
  'INSERT OR REPLACE INTO brainrots (id, name, rarity, base_price) VALUES (?, ?, ?, ?)'
);
const insertMutation = db.prepare(
  'INSERT OR IGNORE INTO mutations (name, multiplier, type, chance, description) VALUES (?, ?, ?, ?, ?)'
);

const seed = db.transaction(() => {
  for (const b of brainrots) insertBrainrot.run(...b);
  for (const m of mutations) insertMutation.run(...m);
});
seed();

module.exports = db;