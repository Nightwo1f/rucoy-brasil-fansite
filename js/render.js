/**
 * Reusable Render Functions
 * Functions to render monsters, bosses, and items consistently
 */

// Cache local deste modulo para evitar conflito com modal.js no escopo global.
let renderItemsCache = null;
let renderItemsCachePromise = null;

// Load items data with caching
async function loadRenderItemsData() {
    if (renderItemsCache) {
        return renderItemsCache;
    }
    
    if (renderItemsCachePromise) {
        return renderItemsCachePromise;
    }
    
    // Relative path: works on GitHub Pages, Live Server and file://
    renderItemsCachePromise = fetch('./data/items.json')
        .then(response => {
            if (!response.ok) throw new Error(`Failed to load items: ${response.status}`);
            return response.json();
        })
        .then(data => {
            renderItemsCache = data;
            return data;
        })
        .catch(error => {
            renderItemsCachePromise = null;
            throw error;
        });
    
    return renderItemsCachePromise;
}

// Get item by ID
async function getItemById(itemId) {
    const items = await loadRenderItemsData();
    return items[itemId] || null;
}

// Render a monster row
function renderMonsterRow(monster) {
    const row = document.createElement('tr');
    
    const spriteCell = document.createElement('td');
    const monsterName = monster.name != null ? String(monster.name) : '-';
    const monsterSprite = monster.sprite != null ? String(monster.sprite) : '';
    spriteCell.innerHTML = renderCreatureImage(monster.image, monsterName, monsterSprite);
    
    const nameCell = document.createElement('td');
    nameCell.innerHTML = `<span class="monster-name">${monsterName}</span>`;
    
    const levelCell = document.createElement('td');
    levelCell.innerHTML = `<span class="monster-level">${monster.level != null ? monster.level : '-'}</span>`;
    
    const hpCell = document.createElement('td');
    hpCell.innerHTML = `<span class="monster-hp">${formatNumber(monster.hp)}</span>`;
    
    const expCell = document.createElement('td');
    expCell.innerHTML = `<span class="monster-exp">${formatNumber(monster.exp)}</span>`;
    
    const goldCell = document.createElement('td');
    const goldText = monster.gold != null && monster.gold !== '' ? `${monster.gold} Gold` : '-';
    goldCell.innerHTML = `<span class="monster-gold">${goldText}</span>`;
    
    const dropsCell = document.createElement('td');
    dropsCell.innerHTML = '<div class="drop-items"><span class="no-drop">Carregando...</span></div>';
    // Render drops asynchronously
    renderDropsAsync(monster.drops || []).then(container => {
        dropsCell.innerHTML = '';
        dropsCell.appendChild(container);
    });
    
    row.appendChild(spriteCell);
    row.appendChild(nameCell);
    row.appendChild(levelCell);
    row.appendChild(hpCell);
    row.appendChild(expCell);
    row.appendChild(goldCell);
    row.appendChild(dropsCell);
    
    return row;
}

// Render a boss row (without level/gold columns)
function renderBossRow(boss) {
    const row = document.createElement('tr');
    
    const spriteCell = document.createElement('td');
    const bossName = boss.name != null ? String(boss.name) : '-';
    const bossSprite = boss.sprite != null ? String(boss.sprite) : '';
    spriteCell.innerHTML = renderCreatureImage(boss.image, bossName, bossSprite);
    
    const nameCell = document.createElement('td');
    nameCell.innerHTML = `<span class="monster-name">${bossName}</span>`;
    
    const hpCell = document.createElement('td');
    hpCell.innerHTML = `<span class="monster-hp">${formatNumber(boss.hp)}</span>`;
    
    const expCell = document.createElement('td');
    expCell.innerHTML = `<span class="monster-exp">${formatNumber(boss.exp)}</span>`;
    
    const dropsCell = document.createElement('td');
    dropsCell.innerHTML = '<div class="drop-items"><span class="no-drop">Carregando...</span></div>';
    // Render drops asynchronously
    renderDropsAsync(boss.drops || []).then(container => {
        dropsCell.innerHTML = '';
        dropsCell.appendChild(container);
    });
    
    row.appendChild(spriteCell);
    row.appendChild(nameCell);
    row.appendChild(hpCell);
    row.appendChild(expCell);
    row.appendChild(dropsCell);
    
    return row;
}

// Render drops container asynchronously (with item data)
async function renderDropsAsync(itemIds) {
    const container = document.createElement('div');
    container.className = 'drop-items';
    
    if (itemIds.length === 0) {
        container.innerHTML = '<span class="no-drop">Nenhum drop conhecido</span>';
        return container;
    }
    
    try {
        const items = await loadRenderItemsData();
        
        itemIds.forEach(itemId => {
            const item = items[itemId];
            const dropItem = document.createElement('span');
            dropItem.className = `drop-item ${item ? item.rarityColor : ''}`;
            dropItem.textContent = item ? item.name : humanizeId(itemId);
            dropItem.setAttribute('data-item', itemId);
            dropItem.setAttribute('role', 'button');
            dropItem.setAttribute('tabindex', '0');
            dropItem.setAttribute('aria-label', `Ver detalhes de ${item ? item.name : humanizeId(itemId)}`);
            
            dropItem.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                showItemModal(itemId);
            });
            
            dropItem.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    e.stopPropagation();
                    showItemModal(itemId);
                }
            });
            
            container.appendChild(dropItem);
        });
    } catch (error) {
        // Fallback: render as plain text
        itemIds.forEach(itemId => {
            const dropItem = document.createElement('span');
            dropItem.className = 'drop-item';
            dropItem.textContent = itemId;
            container.appendChild(dropItem);
        });
    }
    
    return container;
}

// Render drops container (legacy synchronous version for backward compatibility)
function renderDrops(drops) {
    const container = document.createElement('div');
    container.className = 'drop-items';
    
    if (drops.length === 0) {
        container.innerHTML = '<span class="no-drop">Nenhum drop conhecido</span>';
        return container;
    }
    
    // If drops are item IDs, render asynchronously
    if (typeof drops[0] === 'string' && drops[0].includes('_')) {
        renderDropsAsync(drops).then(result => {
            container.innerHTML = result.innerHTML;
        });
        return container;
    }
    
    // Legacy: render as plain text
    drops.forEach(drop => {
        const dropItem = document.createElement('span');
        dropItem.className = 'drop-item';
        dropItem.textContent = drop;
        dropItem.setAttribute('data-item', drop);
        dropItem.setAttribute('role', 'button');
        dropItem.setAttribute('tabindex', '0');
        dropItem.setAttribute('aria-label', `Ver detalhes de ${drop}`);
        dropItem.addEventListener('click', () => showItemModal(drop));
        dropItem.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                showItemModal(drop);
            }
        });
        container.appendChild(dropItem);
    });
    
    return container;
}

// Format number helper
function formatNumber(num) {
    if (num === undefined || num === null) return '-';
    if (typeof num === 'string') return num;
    if (typeof num.toLocaleString !== 'function') return String(num);
    return num.toLocaleString();
}

function renderCreatureImage(image, name, fallback) {
    if (image) {
        return `
            <div class="monster-sprite" aria-label="${name} sprite">
                <img src="${image}" alt="${name}" loading="lazy" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
                <span style="display:none;">${fallback || ''}</span>
            </div>
        `;
    }

    return `<div class="monster-sprite" aria-label="${name} sprite">${fallback || ''}</div>`;
}

function humanizeId(value) {
    return String(value || '')
        .replace(/_/g, ' ')
        .replace(/\b\w/g, function(letter) {
            return letter.toUpperCase();
        });
}
