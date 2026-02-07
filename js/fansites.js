/**
 * Fansites Page Script
 * Loads and displays fansites list
 */

async function loadFansites() {
    const container = document.getElementById('fansitesList');
    
    if (!container) {
        return;
    }
    
    try {
        container.style.opacity = '0.5';
        
        var dataPath = typeof getDataPath === 'function' ? getDataPath() : './';
        const response = await fetch(dataPath + 'data/fansites.json');
        if (!response.ok) throw new Error(`Failed to load fansites: ${response.status}`);
        
        const fansites = await response.json();
        
        container.innerHTML = '';
        
        if (fansites.length === 0) {
            container.innerHTML = '<p class="no-fansites">Nenhum fansite disponível no momento.</p>';
            return;
        }
        
        fansites.forEach(fansite => {
            const item = document.createElement('div');
            item.className = 'fansite-item';
            
            item.innerHTML = `
                <h3><a href="${fansite.url}" target="_blank" rel="noopener noreferrer">${fansite.name}</a></h3>
                <p>${fansite.description}</p>
            `;
            
            container.appendChild(item);
        });
        
        container.style.opacity = '1';
    } catch (error) {
        container.innerHTML = '<p class="error-message">Erro ao carregar lista de fansites.</p>';
        container.style.opacity = '1';
    }
}

document.addEventListener('DOMContentLoaded', loadFansites);
