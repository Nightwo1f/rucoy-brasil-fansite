/**
 * Reusable Render Functions
 * Functions to render monsters, bosses, and items consistently
 */

// Render a monster row
function renderMonsterRow(monster) {
    const row = document.createElement('tr');
    
    const spriteCell = document.createElement('td');
    spriteCell.innerHTML = `<div class="monster-sprite" aria-label="${monster.name} sprite">${monster.sprite}</div>`;
    
    const nameCell = document.createElement('td');
    nameCell.innerHTML = `<span class="monster-name">${monster.name}</span>`;
    
    const levelCell = document.createElement('td');
    levelCell.innerHTML = `<span class="monster-level">${monster.level}</span>`;
    
    const hpCell = document.createElement('td');
    hpCell.innerHTML = `<span class="monster-hp">${formatNumber(monster.hp)}</span>`;
    
    const expCell = document.createElement('td');
    expCell.innerHTML = `<span class="monster-exp">${formatNumber(monster.exp)}</span>`;
    
    const goldCell = document.createElement('td');
    goldCell.innerHTML = `<span class="monster-gold">${monster.gold} Gold</span>`;
    
    const dropsCell = document.createElement('td');
    dropsCell.appendChild(renderDrops(monster.drops || []));
    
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
    spriteCell.innerHTML = `<div class="monster-sprite" aria-label="${boss.name} sprite">${boss.sprite}</div>`;
    
    const nameCell = document.createElement('td');
    nameCell.innerHTML = `<span class="monster-name">${boss.name}</span>`;
    
    const hpCell = document.createElement('td');
    hpCell.innerHTML = `<span class="monster-hp">${formatNumber(boss.hp)}</span>`;
    
    const expCell = document.createElement('td');
    expCell.innerHTML = `<span class="monster-exp">${formatNumber(boss.exp)}</span>`;
    
    const dropsCell = document.createElement('td');
    dropsCell.appendChild(renderDrops(boss.drops || []));
    
    row.appendChild(spriteCell);
    row.appendChild(nameCell);
    row.appendChild(hpCell);
    row.appendChild(expCell);
    row.appendChild(dropsCell);
    
    return row;
}

// Render drops container
function renderDrops(drops) {
    const container = document.createElement('div');
    container.className = 'drop-items';
    
    if (drops.length === 0) {
        container.innerHTML = '<span class="no-drop">Nenhum drop conhecido</span>';
        return container;
    }
    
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
    if (typeof num === 'string') return num;
    return num.toLocaleString();
}
