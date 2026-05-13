/**
 * Items Page Script
 * Loads items data from JSON and renders filterable grid
 */

// Cache for items data
let itemsDataCache = null;

// Load items data
async function loadItemsData() {
    if (itemsDataCache) {
        return itemsDataCache;
    }
    
    try {
        const response = await fetch('./data/items.json');
        if (!response.ok) throw new Error(`Failed to load items: ${response.status}`);
        itemsDataCache = await response.json();
        return itemsDataCache;
    } catch (error) {
        throw error;
    }
}

// Supported item types (filter categories); items with unknown type fall under "other"
var ITEM_TYPES = ['weapon', 'armor', 'light_armor', 'robe', 'helmet', 'hood', 'hat', 'legs', 'boots', 'shield', 'ring', 'amulet', 'potion', 'other'];

function getItemsConfig() {
    const grid = document.getElementById('itemsGrid');
    if (!grid) {
        return {
            category: 'all',
            search: '',
            hideFilters: false
        };
    }

    return {
        category: grid.getAttribute('data-category') || 'all',
        types: (grid.getAttribute('data-types') || '').split(',').map(function(type) {
            return type.trim();
        }).filter(Boolean),
        vocation: grid.getAttribute('data-vocation') || '',
        slot: grid.getAttribute('data-slot') || '',
        search: (grid.getAttribute('data-search') || '').trim().toLowerCase(),
        hideFilters: grid.getAttribute('data-hide-filters') === 'true'
    };
}

// Normalize item type: ensure string, fallback to "other"
function normalizeItemType(item) {
    var t = item && item.type;
    if (t === undefined || t === null || typeof t !== 'string') return 'other';
    t = t.trim().toLowerCase();
    return t || 'other';
}

function renderItemImageMarkup(item) {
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

// Render items grid
function renderItemsGrid(items, category = 'all', search = '', options = {}) {
    const grid = document.getElementById('itemsGrid');
    
    if (!grid) {
        return;
    }
    
    // Filter items by category; items without a known type show under "other"
    let filteredItems = Object.values(items);
    if (options.types && options.types.length) {
        filteredItems = filteredItems.filter(function(item) {
            return options.types.indexOf(normalizeItemType(item)) >= 0;
        });
    } else if (category !== 'all') {
        if (category === 'other') {
            filteredItems = filteredItems.filter(function(item) {
                var t = normalizeItemType(item);
                return t === 'other' || ITEM_TYPES.indexOf(t) < 0;
            });
        } else {
            filteredItems = filteredItems.filter(function(item) {
                return normalizeItemType(item) === category;
            });
        }
    }

    if (options.vocation) {
        filteredItems = filteredItems.filter(function(item) {
            return item.vocation === options.vocation || item.vocation === 'all';
        });
    }

    if (options.slot) {
        filteredItems = filteredItems.filter(function(item) {
            return item.slot === options.slot;
        });
    }

    if (search) {
        filteredItems = filteredItems.filter(function(item) {
            const name = item.name ? item.name.toLowerCase() : '';
            const id = item.id ? item.id.toLowerCase() : '';
            const type = item.type ? item.type.toLowerCase() : '';
            const vocation = item.vocation ? item.vocation.toLowerCase() : '';
            const attributes = item.attributes ? item.attributes.toLowerCase() : '';
            return name.includes(search) || id.includes(search) || type.includes(search) || vocation.includes(search) || attributes.includes(search);
        });
    }
    
    // Sort by rarity (mythic > legendary > epic > rare > uncommon > common)
    const rarityOrder = {
        'mythic': 6,
        'legendary': 5,
        'epic': 4,
        'rare': 3,
        'uncommon': 2,
        'common': 1
    };
    
    filteredItems.sort((a, b) => {
        const rarityA = rarityOrder[a.rarity] || 0;
        const rarityB = rarityOrder[b.rarity] || 0;
        if (rarityB !== rarityA) {
            return rarityB - rarityA;
        }
        return a.name.localeCompare(b.name);
    });
    
    // Clear grid
    grid.innerHTML = '';
    
    if (filteredItems.length === 0) {
        grid.innerHTML = '<div class="items-empty">Nenhum item encontrado nesta categoria.</div>';
        return;
    }
    
    // Render each item
    filteredItems.forEach(item => {
        const itemCard = document.createElement('div');
        itemCard.className = 'item-card';
        itemCard.setAttribute('data-item-id', item.id);
        itemCard.setAttribute('role', 'button');
        itemCard.setAttribute('tabindex', '0');
        itemCard.setAttribute('aria-label', `Ver detalhes de ${item.name}`);
        
        itemCard.innerHTML = `
            <div class="item-card-image">
                ${renderItemImageMarkup(item)}
            </div>
            <div class="item-card-info">
                <h3 class="item-card-name ${item.rarityColor}">${item.name}</h3>
                <div class="item-card-meta">
                    <span class="item-card-type">${item.type}</span>
                    <span class="item-card-rarity ${item.rarityColor}">${item.rarity.toUpperCase()}</span>
                </div>
            </div>
        `;
        
        // Add click handler
        itemCard.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (typeof showItemModal === 'function') {
                showItemModal(item.id);
            }
        });
        
        // Add keyboard handler
        itemCard.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                if (typeof showItemModal === 'function') {
                    showItemModal(item.id);
                }
            }
        });
        
        grid.appendChild(itemCard);
    });
}

// Initialize category filters
function initCategoryFilters() {
    const categoryButtons = document.querySelectorAll('.category-btn');
    const grid = document.getElementById('itemsGrid');
    
    if (!categoryButtons.length || !grid) {
        return;
    }

    const config = getItemsConfig();
    if (config.hideFilters) {
        const categories = document.getElementById('itemsCategories');
        if (categories) {
            categories.style.display = 'none';
        }
        return;
    }
    
    categoryButtons.forEach(button => {
        button.addEventListener('click', async function() {
            // Update active state
            categoryButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Get category
            const category = this.getAttribute('data-category');
            
            // Show loading
            grid.innerHTML = '<div class="items-loading"><i class="fas fa-spinner fa-spin"></i> Carregando...</div>';
            
            // Load and render items
            try {
                const items = await loadItemsData();
                renderItemsGrid(items, category);
    } catch (error) {
        grid.innerHTML = '<div class="items-error">Erro ao carregar itens. Tente novamente mais tarde.</div>';
    }
        });
    });
}

function initItemsSearch() {
    const grid = document.getElementById('itemsGrid');
    if (!grid || document.getElementById('itemSearch')) {
        return;
    }

    const searchWrapper = document.createElement('div');
    searchWrapper.className = 'items-search';
    searchWrapper.innerHTML = `
        <label for="itemSearch">Buscar item</label>
        <input id="itemSearch" type="search" placeholder="Digite o nome, tipo, vocacao ou atributo">
    `;
    grid.parentNode.insertBefore(searchWrapper, grid);

    const input = document.getElementById('itemSearch');
    input.addEventListener('input', async function() {
        try {
            const items = await loadItemsData();
            const config = getItemsConfig();
            const search = this.value.trim().toLowerCase() || config.search;
            renderItemsGrid(items, config.category, search, config);
        } catch (error) {
            grid.innerHTML = '<div class="items-error">Erro ao buscar itens.</div>';
        }
    });
}

// Initialize page
async function initItemsPage() {
    const grid = document.getElementById('itemsGrid');
    
    if (!grid) {
        return;
    }
    
    try {
        // Show loading state
        grid.innerHTML = '<div class="items-loading"><i class="fas fa-spinner fa-spin"></i> Carregando itens...</div>';
        
        // Load items
        const items = await loadItemsData();
        
        if (!items || typeof items !== 'object' || Object.keys(items).length === 0) {
            grid.innerHTML = '<div class="items-empty">Nenhum item cadastrado no momento.</div>';
            return;
        }
        
        const config = getItemsConfig();

        // Render initial grid, optionally scoped by page-level data attributes
        renderItemsGrid(items, config.category, config.search, config);
        
        // Initialize category filters
        initCategoryFilters();
        initItemsSearch();
    } catch (error) {
        grid.innerHTML = '<div class="items-error">Erro ao carregar itens. Tente novamente mais tarde.</div>';
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initItemsPage();
});
