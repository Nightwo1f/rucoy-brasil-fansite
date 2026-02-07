/**
 * Utility Functions
 * Shared utility functions used across the site
 */

// Resolve base URL for current document (works on GitHub Pages, Live Server, file://)
function getDataPath() {
    var loc = window.location;
    var path = loc.pathname.replace(/\/[^/]*$/, '/') || '/';
    return loc.origin + path;
}

// Format number with locale string
function formatNumber(num) {
    if (typeof num === 'string') return num;
    return num.toLocaleString();
}

// Get current page name
function getCurrentPage() {
    return window.location.pathname.split('/').pop() || 'index.html';
}

// Set active navigation item
function setActiveNav() {
    const currentPage = getCurrentPage();
    
    // Main nav
    document.querySelectorAll('[data-nav]').forEach(link => {
        const linkPage = link.getAttribute('href').split('/').pop();
        if (linkPage === currentPage) {
            link.classList.add('active');
            link.setAttribute('aria-current', 'page');
        }
    });
    
    // Sidebar nav
    document.querySelectorAll('[data-sidebar]').forEach(link => {
        const linkPage = link.getAttribute('href').split('/').pop();
        if (linkPage === currentPage) {
            link.classList.add('active');
        }
    });
}

// Initialize mobile menu
// NOTE: This is now handled by components.js after components are loaded
// This function is kept for backwards compatibility but does nothing
function initMobileMenu() {
    // Mobile menu initialization is handled in components.js::initNavigation()
    // after header/sidebar components are loaded via fetch()
}

// Smooth scroll for anchor links
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Initialize all utilities
document.addEventListener('DOMContentLoaded', function() {
    // Note: setActiveNav() and initMobileMenu() are handled by components.js
    // after components are loaded. Only init smooth scroll here.
    initSmoothScroll();
});
