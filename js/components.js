/**
 * Component Loader
 * Header + Sidebar + Footer
 * Versão estabilizada para mobile, JSON fetch e GitHub Pages
 */

async function loadComponent(path, position) {
    try {
        const response = await fetch(path.startsWith('./') ? path : `./${path}`);
        if (!response.ok) throw new Error(`Erro ao carregar ${path}`);

        const html = await response.text();
        const wrapper = document.createElement('div');
        wrapper.innerHTML = html;

        const nodes = Array.from(wrapper.children);

        if (position === 'prepend') {
            nodes.reverse().forEach(node => {
                document.body.insertBefore(node, document.body.firstChild);
            });
        } else {
            nodes.forEach(node => document.body.appendChild(node));
        }
    } catch (err) {
        console.error(err);
    }
}

function initNavigation() {
    const currentPage =
        window.location.pathname.split('/').pop() || 'index.html';

    // ===== ATIVO NO MENU =====
    document.querySelectorAll('[data-nav]').forEach(link => {
        if (link.getAttribute('href') === currentPage) {
            link.classList.add('active');
        }
    });

    document.querySelectorAll('[data-sidebar]').forEach(link => {
        if (link.getAttribute('href') === currentPage) {
            link.classList.add('active');
        }
    });

    // ===== MOBILE MENU =====
    const toggle = document.getElementById('mobileMenuToggle');
    const sidebar = document.querySelector('.sidebar');

    if (!toggle || !sidebar) return;
    if (toggle.dataset.ready) return;

    toggle.dataset.ready = 'true';

    toggle.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        sidebar.classList.toggle('active');
        toggle.setAttribute(
            'aria-expanded',
            sidebar.classList.contains('active')
        );
    });

    // Fecha sidebar clicando fora (somente mobile)
    document.addEventListener('click', e => {
        if (window.innerWidth > 1024) return;
        if (!sidebar.classList.contains('active')) return;

        if (
            !sidebar.contains(e.target) &&
            !toggle.contains(e.target)
        ) {
            sidebar.classList.remove('active');
            toggle.setAttribute('aria-expanded', 'false');
        }
    });

    // NÃO impedir navegação normal
    sidebar.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 1024) {
                sidebar.classList.remove('active');
                toggle.setAttribute('aria-expanded', 'false');
            }
        });
    });
}

document.addEventListener('DOMContentLoaded', async () => {
    await loadComponent('./components/header.html', 'prepend');
    await loadComponent('./components/footer.html', 'append');

    initNavigation();
});
