const fs = require('fs/promises');
const path = require('path');
const cheerio = require('cheerio');

const API_URL = 'https://rucoy-online.fandom.com/api.php';

const itemSources = [
  { page: 'Sword List', type: 'weapon', slot: 'weapon', vocation: 'melee', table: 1 },
  { page: 'Bow List', type: 'weapon', slot: 'weapon', vocation: 'distance', table: 1 },
  { page: 'Wand List', type: 'weapon', slot: 'weapon', vocation: 'magic', table: 1 },
  { page: 'Armor List', type: 'armor', slot: 'armor', vocation: 'melee' },
  { page: 'Light Armor List', type: 'light_armor', slot: 'armor', vocation: 'distance' },
  { page: 'Robes List', type: 'robe', slot: 'armor', vocation: 'magic' },
  { page: 'Helmet List', type: 'helmet', slot: 'head', vocation: 'melee' },
  { page: 'Hoods List', type: 'hood', slot: 'head', vocation: 'distance' },
  { page: 'Hats List', type: 'hat', slot: 'head', vocation: 'magic' },
  { page: 'Legs List', type: 'legs', slot: 'legs', vocation: 'all' },
  { page: 'Boots List', type: 'boots', slot: 'feet', vocation: 'all' },
  { page: 'Shield List', type: 'shield', slot: 'shield', vocation: 'melee' },
  { page: 'Rings List', type: 'ring', slot: 'ring', vocation: 'all' },
  { page: 'Pendants List', type: 'amulet', slot: 'amulet', vocation: 'all' },
  { page: 'Potions List', type: 'potion', slot: 'consumable', vocation: 'all' }
];

function slugify(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function cleanText(value) {
  return String(value || '')
    .replace(/\s+/g, ' ')
    .replace(/\s+,/g, ',')
    .trim();
}

function normalizeImage(url) {
  if (!url) return '';
  if (url.startsWith('//')) return `https:${url}`;
  return url;
}

function rarityForName(name) {
  const text = name.toLowerCase();
  if (/(golden|mythic|devourer|zarron|cerberus|royal|queen|king|lord|goliath|drakon)/.test(text)) {
    return ['legendary', 'rarity-yellow'];
  }
  if (/(dragon|demon|ice|lava|warden|krinok|vampire|soul|recovery|healer)/.test(text)) {
    return ['epic', 'rarity-purple'];
  }
  if (/(drow|lizard|minotaur|captain|shaman|assassin|stone|heavy)/.test(text)) {
    return ['rare', 'rarity-blue'];
  }
  if (/(iron|soldier|studded|reinforced|life|distance|magic|defense)/.test(text)) {
    return ['uncommon', 'rarity-green'];
  }
  return ['common', 'rarity-white'];
}

async function fetchWikiPage(page) {
  const url = `${API_URL}?action=parse&page=${encodeURIComponent(page)}&prop=text&format=json`;
  const response = await fetch(url);
  const data = await response.json();
  if (data.error) {
    throw new Error(`${page}: ${data.error.info}`);
  }
  return cheerio.load(data.parse.text['*']);
}

function rowImage($, row) {
  const img = $(row).find('img').first();
  return normalizeImage(img.attr('data-src') || img.attr('src') || '');
}

function rowCells($, row) {
  return $(row)
    .find('th,td')
    .map((_, cell) => cleanText($(cell).text()))
    .get();
}

function parseStandardItemTable($, source) {
  const table = $('table.article-table').eq(source.table || 0);
  const rows = table.find('tr').toArray().slice(1);
  const items = [];

  for (const row of rows) {
    const cells = rowCells($, row);
    if (cells.length < 2) continue;

    const image = rowImage($, row);
    const name = cleanText(cells[1] || cells[0])
      .replace(/\s+Lv\s+\d+$/i, '')
      .replace(/\s+Lvl\s+\d+$/i, '');

    if (!name || /name:?$/i.test(name)) continue;

    const [rarity, rarityColor] = rarityForName(name);
    const item = {
      id: slugify(name),
      name,
      rarity,
      rarityColor,
      type: source.type,
      slot: source.slot,
      vocation: source.vocation,
      sourceCategory: source.page,
      image,
      attributes: '-',
      sellPrice: '-',
      buyPrice: '-',
      droppedBy: [],
      description: ''
    };

    if (source.type === 'weapon') {
      item.attributes = cells[2] ? `Damage: ${cells[2]}` : '-';
      item.buyPrice = cells[3] || '-';
      item.sellPrice = cells[4] || '-';
      item.droppedBy = splitDrops(cells[5]);
    } else if (source.type === 'ring' || source.type === 'amulet') {
      item.attributes = cells[3] || '-';
      item.level = cells[2] || '-';
    } else if (source.type === 'potion') {
      item.attributes = cells[2] ? `Effect: ${cells[2]}` : '-';
      item.buyPrice = cells[3] || '-';
      item.sellPrice = cells[4] || '-';
      item.description = cells[2] || '';
    } else {
      item.attributes = cells[2] ? `Defense: ${cells[2]}` : '-';
      item.buyPrice = cells[3] || '-';
      item.sellPrice = cells[4] || '-';
      item.droppedBy = splitDrops(cells[5]);
    }

    items.push(item);
  }

  return items;
}

function splitDrops(value) {
  if (!value || /^(no|n\/a|-)/i.test(value)) return [];
  return cleanText(value)
    .split(/,\s*|\s{2,}/)
    .map(cleanText)
    .filter(Boolean);
}

function parseBossTable($, tableIndex) {
  return $('table.article-table')
    .eq(tableIndex)
    .find('tr')
    .toArray()
    .slice(1)
    .map((row) => {
      const cells = rowCells($, row);
      const name = cleanText(cells[1] || '');
      if (!name) return null;
      return {
        id: slugify(name),
        name,
        hp: cells[2] || '-',
        exp: cells[3] || '-',
        image: rowImage($, row),
        drops: []
      };
    })
    .filter(Boolean);
}

async function enhanceCreatures(existingCreatures) {
  const enhanced = [];

  for (const creature of existingCreatures) {
    try {
      const $ = await fetchWikiPage(creature.name);
      const values = $('.pi-data-value.pi-font').map((_, el) => cleanText($(el).text())).get();
      const image = normalizeImage($('.image.image-thumbnail').attr('href') || $('img').first().attr('data-src') || $('img').first().attr('src') || '');

      enhanced.push({
        ...creature,
        id: slugify(creature.name),
        level: values[0] && values[0] !== 'none' ? values[0] : creature.level,
        hp: values[1] || creature.hp,
        exp: values[2] || creature.exp,
        spawn: values[3] || creature.spawn || '',
        image
      });
    } catch {
      enhanced.push({
        ...creature,
        id: slugify(creature.name),
        image: creature.image || ''
      });
    }
  }

  return enhanced;
}

async function main() {
  const root = path.resolve(__dirname, '..');
  const dataDir = path.join(root, 'data');
  const existingCreatures = JSON.parse(await fs.readFile(path.join(dataDir, 'monsters.json'), 'utf8'));
  const existingBosses = await readJsonIfExists(path.join(dataDir, 'bosses.json'), []);
  const existingEventBosses = await readJsonIfExists(path.join(dataDir, 'bosses-evento.json'), []);

  const itemsById = new Map();
  for (const source of itemSources) {
    const $ = await fetchWikiPage(source.page);
    for (const item of parseStandardItemTable($, source)) {
      itemsById.set(item.id, item);
    }
  }

  const bossesPage = await fetchWikiPage('Bosses');
  const bosses = preserveDrops(parseBossTable(bossesPage, 0), existingBosses);
  const eventBosses = preserveDrops(parseBossTable(bossesPage, 1), existingEventBosses);
  const monsters = await enhanceCreatures(existingCreatures);

  await fs.writeFile(path.join(dataDir, 'items.json'), JSON.stringify(Object.fromEntries(itemsById), null, 2) + '\n');
  await fs.writeFile(path.join(dataDir, 'monsters.json'), JSON.stringify(monsters, null, 2) + '\n');
  await fs.writeFile(path.join(dataDir, 'bosses.json'), JSON.stringify(bosses, null, 2) + '\n');
  await fs.writeFile(path.join(dataDir, 'bosses-evento.json'), JSON.stringify(eventBosses, null, 2) + '\n');

  console.log(`Imported ${itemsById.size} items, ${monsters.length} monsters, ${bosses.length} bosses, ${eventBosses.length} event bosses.`);
}

async function readJsonIfExists(file, fallback) {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8'));
  } catch {
    return fallback;
  }
}

function preserveDrops(importedRows, existingRows) {
  const existingByName = new Map(existingRows.map((row) => [row.name, row]));
  return importedRows.map((row) => {
    const existing = existingByName.get(row.name);
    if (existing && Array.isArray(existing.drops) && existing.drops.length) {
      return { ...row, drops: existing.drops };
    }
    return row;
  });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
