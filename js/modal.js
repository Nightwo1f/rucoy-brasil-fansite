/**
 * Item Modal System
 * Handles displaying item details in a modal with caching
 */

// Cache for items data (loaded once)
let itemsCache = null;
let itemsCachePromise = null;

// Load items data with caching
async function loadItemsData() {
    if (itemsCache) {
        return itemsCache;
    }
    
    if (itemsCachePromise) {
        return itemsCachePromise;
    }
    
    // Relative path: works on GitHub Pages, Live Server and file://
    itemsCachePromise = fetch('./data/items.json')
        .then(response => {
            if (!response.ok) throw new Error(`Failed to load items: ${response.status}`);
            return response.json();
        })
        .then(data => {
            itemsCache = data;
            return data;
        })
        .catch(error => {
            itemsCachePromise = null;
            throw error;
        });
    
    return itemsCachePromise;
}

// Cache for monsters/bosses data
let monstersCache = null;
let bossesCache = null;
let eventBossesCache = null;

// Load monsters data
async function loadMonstersData() {
    if (monstersCache) return monstersCache;
    try {
        const response = await fetch('./data/monsters.json');
        if (!response.ok) throw new Error(`Failed to load monsters: ${response.status}`);
        monstersCache = await response.json();
        return monstersCache;
    } catch (error) {
        return [];
    }
}

// Load bosses data
async function loadBossesData() {
    if (bossesCache) return bossesCache;
    try {
        const response = await fetch('./data/bosses.json');
        if (!response.ok) throw new Error(`Failed to load bosses: ${response.status}`);
        bossesCache = await response.json();
        return bossesCache;
    } catch (error) {
        return [];
    }
}

// Load event bosses data
async function loadEventBossesData() {
    if (eventBossesCache) return eventBossesCache;
    try {
        const response = await fetch('./data/bosses-evento.json');
        if (!response.ok) throw new Error(`Failed to load event bosses: ${response.status}`);
        eventBossesCache = await response.json();
        return eventBossesCache;
    } catch (error) {
        return [];
    }
}

// Convert monster ID to name
function nameToId(name) {
    return name.toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^\w\s]/g, '')
        .replace(/\s+/g, '_')
        .replace(/_+/g, '_')
        .trim();
}

// Get monster name from ID
async function getMonsterName(monsterId) {
    const [monsters, bosses, eventBosses] = await Promise.all([
        loadMonstersData(),
        loadBossesData(),
        loadEventBossesData()
    ]);
    
    // Search in monsters
    for (const monster of monsters) {
        if (nameToId(monster.name) === monsterId) {
            return monster.name;
        }
    }
    
    // Search in bosses
    for (const boss of bosses) {
        if (nameToId(boss.name) === monsterId) {
            return boss.name;
        }
    }
    
    // Search in event bosses
    for (const boss of eventBosses) {
        if (nameToId(boss.name) === monsterId) {
            return boss.name;
        }
    }
    
    return monsterId; // Fallback to ID if not found
}

// Get item by ID or name (backward compatibility)
async function getItem(itemIdOrName) {
    const items = await loadItemsData();
    
    // Try as ID first
    if (items[itemIdOrName]) {
        return items[itemIdOrName];
    }
    
    const normalizedSearch = String(itemIdOrName || '').replace(/_/g, ' ').toLowerCase();

    // Try to find by name
    for (const item of Object.values(items)) {
        if (item.name === itemIdOrName || item.name.toLowerCase() === normalizedSearch) {
            return item;
        }
    }
    
    return null;
}

function renderModalItemImageMarkup(item) {
    if (item.image) {
        return `
            <img src="${item.image}" alt="${item.name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
            <div class="item-image-placeholder" style="display: none;">
                <i class="fas fa-box"></i>
            </div>
        `;
    }

    return `
        <div class="item-image-placeholder">
            <i class="fas fa-box"></i>
        </div>
    `;
}

// Show item modal
async function showItemModal(itemIdOrName) {
    const modal = document.getElementById('itemModal');
    const modalBody = document.getElementById('itemModalBody');
    
    if (!modal || !modalBody) {
        return;
    }
    
    // Show loading state
    modalBody.innerHTML = '<div style="text-align: center; padding: 2rem;">Carregando...</div>';
    modal.classList.add('active');
    
    try {
        const item = await getItem(itemIdOrName);
        
        if (!item) {
            modalBody.innerHTML = `
                <div class="item-modal-header">
                    <div class="item-modal-icon"><i class="fas fa-question-circle"></i></div>
                    <h3 class="item-modal-title">${humanizeItemId(itemIdOrName)}</h3>
                </div>
                <div class="item-modal-body">
                    <p>Informações sobre este item não estão disponíveis no momento.</p>
                </div>
            `;
        } else {
            // Format sell price
            let sellPriceText = 'Não vendável';
            if (typeof item.sellPrice === 'number' && item.sellPrice > 0) {
                sellPriceText = `${item.sellPrice.toLocaleString()} Gold`;
            } else if (item.sellPrice && item.sellPrice !== '-' && !isNaN(item.sellPrice)) {
                const price = parseFloat(item.sellPrice);
                if (price > 0) {
                    sellPriceText = `${price.toLocaleString()} Gold`;
                }
            }
            
            // Format attributes
            const attributesText = (item.attributes && item.attributes !== '-') 
                ? item.attributes 
                : 'Nenhum atributo especial';
            
            // Get monster names for droppedBy
            let droppedByList = '';
            if (item.droppedBy && item.droppedBy.length > 0) {
                const monsterNames = await Promise.all(
                    item.droppedBy.map(id => getMonsterName(id))
                );
                droppedByList = monsterNames.join(', ');
            } else {
                droppedByList = 'Nenhum monstro conhecido';
            }
            
            modalBody.innerHTML = `
                <div class="item-modal-header">
                    <div class="item-modal-image">
                        ${renderModalItemImageMarkup(item)}
                    </div>
                    <div class="item-modal-title-wrapper">
                        <h3 class="item-modal-title ${item.rarityColor}">${item.name}</h3>
                        <span class="item-modal-rarity ${item.rarityColor}">${item.rarity.toUpperCase()}</span>
                    </div>
                </div>
                <div class="item-modal-body">
                    <div class="item-info-row">
                        <span class="item-info-label">Tipo:</span>
                        <span class="item-info-value">${item.type}</span>
                    </div>
                    ${item.slot ? `
                    <div class="item-info-row">
                        <span class="item-info-label">Slot:</span>
                        <span class="item-info-value">${item.slot}</span>
                    </div>
                    ` : ''}
                    ${item.vocation ? `
                    <div class="item-info-row">
                        <span class="item-info-label">Vocacao:</span>
                        <span class="item-info-value">${item.vocation}</span>
                    </div>
                    ` : ''}
                    <div class="item-info-row">
                        <span class="item-info-label">Raridade:</span>
                        <span class="item-info-value ${item.rarityColor}">${item.rarity.toUpperCase()}</span>
                    </div>
                    ${attributesText !== 'Nenhum atributo especial' ? `
                    <div class="item-info-row">
                        <span class="item-info-label">Atributos:</span>
                        <span class="item-info-value">${attributesText}</span>
                    </div>
                    ` : ''}
                    <div class="item-info-row">
                        <span class="item-info-label">Valor de Venda:</span>
                        <span class="item-info-value">${sellPriceText}</span>
                    </div>
                    ${item.buyPrice && item.buyPrice !== '-' ? `
                    <div class="item-info-row">
                        <span class="item-info-label">Valor de Compra:</span>
                        <span class="item-info-value">${item.buyPrice}</span>
                    </div>
                    ` : ''}
                    <div class="item-info-row">
                        <span class="item-info-label">Dropado por:</span>
                        <span class="item-info-value">${droppedByList}</span>
                    </div>
                    ${item.description && item.description !== '-' ? `
                    <div class="item-description">
                        <strong>Descrição:</strong><br>
                        ${item.description}
                    </div>
                    ` : ''}
                </div>
            `;
        }
    } catch (error) {
        if (modalBody) {
            modalBody.innerHTML = `
            <div class="item-modal-header">
                <div class="item-modal-icon"><i class="fas fa-exclamation-triangle"></i></div>
                <h3 class="item-modal-title">Erro</h3>
            </div>
            <div class="item-modal-body">
                <p>Erro ao carregar informações do item.</p>
            </div>
        `;
        }
    }
}

// Close modal
function closeItemModal() {
    const modal = document.getElementById('itemModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// Initialize modal event listeners (runs when DOM is ready)
function initItemModal() {
    // Close modal on X click
    const closeBtn = document.querySelector('.item-modal-close');
    if (closeBtn) {
        closeBtn.removeEventListener('click', closeItemModal); // Remove if exists
        closeBtn.addEventListener('click', closeItemModal);
    }
    
    // Close modal on outside click
    const modal = document.getElementById('itemModal');
    if (modal) {
        modal.removeEventListener('click', modalOutsideClickHandler); // Remove if exists
        modal.addEventListener('click', modalOutsideClickHandler);
    }
    
    // Close modal on ESC key (only add once globally)
    if (!window.itemModalEscHandler) {
        window.itemModalEscHandler = function(e) {
            if (e.key === 'Escape') {
                closeItemModal();
            }
        };
        document.addEventListener('keydown', window.itemModalEscHandler);
    }
}

// Handler for outside click
function modalOutsideClickHandler(e) {
    if (e.target === this) {
        closeItemModal();
    }
}

function humanizeItemId(value) {
    return String(value || '')
        .replace(/_/g, ' ')
        .replace(/\b\w/g, function(letter) {
            return letter.toUpperCase();
        });
}

// Initialize on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initItemModal);
} else {
    initItemModal();
}
