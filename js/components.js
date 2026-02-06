/**
 * Component Loader
 * Loads header and footer components dynamically
 */

// Load component from HTML file
async function loadComponent(componentPath, position) {
    try {
        const response = await fetch(componentPath.startsWith('./') ? componentPath : `./${componentPath}`);
        if (!response.ok) throw new Error(`Failed to load ${componentPath}`);
        const html = await response.text();
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = html;
        
        // Insert all elements (header.html contains both header and sidebar)
        const elements = Array.from(tempDiv.children);
        
        if (position === 'prepend') {
            elements.forEach((element, index) => {
                document.body.insertBefore(element, document.body.firstChild);
            });
        } else if (position === 'append') {
            elements.forEach(element => {
                document.body.appendChild(element);
            });
        }
        
        // Initialize component-specific functionality after load
        if (componentPath.includes('header')) {
            initNavigation();
        }
    } catch (error) {
        // Component load failed; navigation may be incomplete
    }
}

// Initialize navigation active states
function initNavigation() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    // Main navigation
    document.querySelectorAll('[data-nav]').forEach(link => {
        const linkPage = link.getAttribute('href').split('/').pop();
        if (linkPage === currentPage) {
            link.classList.add('active');
            link.setAttribute('aria-current', 'page');
        }
    });
    
    // Sidebar navigation
    document.querySelectorAll('[data-sidebar]').forEach(link => {
        const linkPage = link.getAttribute('href').split('/').pop();
        if (linkPage === currentPage) {
            link.classList.add('active');
        }
    });
    
    // Mobile menu toggle - initialize only once
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const sidebar = document.querySelector('.sidebar');
    
    if (mobileMenuToggle && sidebar && !mobileMenuToggle.dataset.initialized) {
        // Mark as initialized to prevent duplicate handlers
        mobileMenuToggle.dataset.initialized = 'true';
        
        // Toggle sidebar on button click
        mobileMenuToggle.addEventListener('click', function(e) {
            e.stopPropagation(); // Prevent event bubbling to document
            e.preventDefault(); // Prevent any default behavior
            const isExpanded = sidebar.classList.toggle('active');
            mobileMenuToggle.setAttribute('aria-expanded', isExpanded);
        });
        
        // Close sidebar when clicking outside (only on mobile)
        // Store handler reference to allow removal if needed
        if (!window.mobileMenuOutsideClickHandler) {
            window.mobileMenuOutsideClickHandler = function(event) {
                if (window.innerWidth <= 1024 && sidebar && mobileMenuToggle) {
                    if (!sidebar.contains(event.target) && 
                        !mobileMenuToggle.contains(event.target) && 
                        sidebar.classList.contains('active')) {
                        sidebar.classList.remove('active');
                        mobileMenuToggle.setAttribute('aria-expanded', 'false');
                    }
                }
            };
            // Use capture phase to ensure it fires before other click handlers
            document.addEventListener('click', window.mobileMenuOutsideClickHandler, true);
        }
    }
}

// Load all components on page load
document.addEventListener('DOMContentLoaded', async function() {
    // Load header (includes sidebar) at the beginning
    await loadComponent('components/header.html', 'prepend');
    
    // Load footer at the end
    await loadComponent('components/footer.html', 'append');
    
    // Initialize navigation immediately after components are inserted
    // No timeout needed - components are already in DOM after await
    initNavigation();
});
