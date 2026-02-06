/**
 * Item Modal System
 * Handles displaying item details in a modal
 */

const RARITY_COLORS = {
    "Common": "#b8b8b8",
    "Uncommon": "#4ecdc4",
    "Rare": "#4a90e2",
    "Epic": "#9b59b6",
    "Legendary": "#f39c12"
};

// Show item modal
async function showItemModal(itemName) {
    const modal = document.getElementById('itemModal');
    const modalBody = document.getElementById('itemModalBody');
    
    if (!modal || !modalBody) {
        console.error('Modal elements not found');
        return;
    }
    
    // Show loading state
    modalBody.innerHTML = '<div style="text-align: center; padding: 2rem;">Carregando...</div>';
    modal.classList.add('active');
    
    try {
        // Load item details from JSON
        const response = await fetch('data/items.json');
        const items = await response.json();
        const item = items[itemName];
        
        if (!item) {
            modalBody.innerHTML = `
                <div class="item-modal-header">
                    <div class="item-modal-icon"><i class="fas fa-question-circle"></i></div>
                    <h3 class="item-modal-title">${itemName}</h3>
                </div>
                <div class="item-modal-body">
                    <p>Informações sobre este item não estão disponíveis no momento.</p>
                </div>
            `;
        } else {
            modalBody.innerHTML = `
                <div class="item-modal-header">
                    <div class="item-modal-icon"><i class="fas fa-box"></i></div>
                    <h3 class="item-modal-title">${itemName}</h3>
                </div>
                <div class="item-modal-body">
                    <div class="item-info-row">
                        <span class="item-info-label">Tipo:</span>
                        <span class="item-info-value">${item.type}</span>
                    </div>
                    <div class="item-info-row">
                        <span class="item-info-label">Raridade:</span>
                        <span class="item-info-value" style="color: ${RARITY_COLORS[item.rarity] || '#b8b8b8'}">${item.rarity}</span>
                    </div>
                    <div class="item-description">
                        <strong>Descrição:</strong><br>
                        ${item.description}
                    </div>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading item details:', error);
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

// Close modal
function closeItemModal() {
    const modal = document.getElementById('itemModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// Initialize modal event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Close modal on X click
    const closeBtn = document.querySelector('.item-modal-close');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeItemModal);
    }
    
    // Close modal on outside click
    const modal = document.getElementById('itemModal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeItemModal();
            }
        });
    }
    
    // Close modal on ESC key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeItemModal();
        }
    });
});
