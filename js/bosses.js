/**
 * Normal Bosses Page Script
 * Loads bosses data from JSON and renders table using shared render functions
 */

// Load and render bosses table
async function populateBossesTable() {
    const tbody = document.getElementById('bossesTableBody');
    
    if (!tbody) {
        console.warn('Bosses table body not found');
        return;
    }
    
    try {
        // Show loading state
        tbody.style.opacity = '0.5';
        
        const response = await fetch('data/bosses.json');
        if (!response.ok) throw new Error(`Failed to load bosses data: ${response.status}`);
        
        const bossesData = await response.json();
        
        // Clear existing content
        tbody.innerHTML = '';
        
        // Render each boss using shared render function
        bossesData.forEach(boss => {
            const row = renderBossRow(boss);
            tbody.appendChild(row);
        });
        
        // Restore opacity
        tbody.style.opacity = '1';
    } catch (error) {
        console.error('Error loading bosses data:', error);
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-secondary);">Erro ao carregar dados dos bosses.</td></tr>';
        tbody.style.opacity = '1';
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    populateBossesTable();
});
