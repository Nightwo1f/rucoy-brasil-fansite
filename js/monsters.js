/**
 * Monsters Page Script
 * Loads monsters data from JSON and renders table using shared render functions
 */

// Load and render monsters table
async function populateMonstersTable() {
    const tbody = document.getElementById('monstersTableBody');
    
    if (!tbody) {
        console.warn('Monsters table body not found');
        return;
    }
    
    try {
        // Show loading state
        tbody.style.opacity = '0.5';
        
        const response = await fetch('data/monsters.json');
        if (!response.ok) throw new Error(`Failed to load monsters data: ${response.status}`);
        
        const monstersData = await response.json();
        
        // Clear existing content
        tbody.innerHTML = '';
        
        // Render each monster using shared render function
        monstersData.forEach(monster => {
            const row = renderMonsterRow(monster);
            tbody.appendChild(row);
        });
        
        // Restore opacity
        tbody.style.opacity = '1';
    } catch (error) {
        console.error('Error loading monsters data:', error);
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: var(--text-secondary);">Erro ao carregar dados dos monstros.</td></tr>';
        tbody.style.opacity = '1';
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    populateMonstersTable();
});
