/**
 * Event Bosses Page Script
 * Loads event bosses data from JSON and renders table using shared render functions
 */

// Load and render event bosses table
async function populateEventBossesTable() {
    const tbody = document.getElementById('eventBossesTableBody');
    
    if (!tbody) {
        return;
    }
    
    try {
        // Show loading state
        tbody.style.opacity = '0.5';
        // Relative path: works on GitHub Pages, Live Server and file://
        const response = await fetch('./data/bosses-evento.json');
        if (!response.ok) throw new Error(`Failed to load event bosses data: ${response.status}`);
        
        const eventBossesData = await response.json();
        
        // Clear existing content
        tbody.innerHTML = '';
        
        if (!Array.isArray(eventBossesData) || eventBossesData.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-secondary);">Nenhum boss de evento cadastrado no momento.</td></tr>';
            tbody.style.opacity = '1';
            return;
        }
        
        // Render each boss using shared render function
        eventBossesData.forEach(boss => {
            const row = renderBossRow(boss);
            tbody.appendChild(row);
        });
        
        // Restore opacity
        tbody.style.opacity = '1';
    } catch (error) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-secondary);">Erro ao carregar dados dos bosses de evento.</td></tr>';
        tbody.style.opacity = '1';
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    populateEventBossesTable();
});
