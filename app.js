let allRolesData = [];
let currentFilter = 'Todos';
let currentSearch = '';
let rolesDisplayCount = 10;
let currentFilteredRoles = [];

// Function to fetch roles data
async function fetchRoles() {
    const grid = document.getElementById('roles-grid');
    grid.innerHTML = Array(8).fill(createSkeletonCard()).join('');

    try {
        const response = await fetch('roles.json');
        allRolesData = await response.json();
        renderRoles();
    } catch (error) {
        console.error('Error fetching roles data:', error);
    }
}

/**
 * Crea una tarjeta de esqueleto en HTML
 */
function createSkeletonCard() {
    return `
        <div class="role-card skeleton h-48"></div>
    `;
}

/**
 * Crea una tarjeta de rol en HTML
 */
function createRoleCard(role) {
    let typeColor;

    if (role.type.includes('Animada') || role.type.includes('Anime') || role.type.includes('Serie Animada')) {
        typeColor = 'bg-indigo-600';
    } else if (role.type.includes('Live Action') || role.type.includes('Miniserie') || role.type.includes('TV Movie') || role.type.includes('Serie Live Action')) {
        typeColor = 'bg-red-600';
    } else if (role.type.includes('Videojuego') || role.type.includes('Publicidad')) {
        typeColor = 'bg-green-600';
    } else {
        typeColor = 'bg-gray-600';
    }

    const characterText = role.character.includes("Voces adicionales") ? "Voz Adicional (Varios)" : `como ${role.character}`;

    return `
        <div class="role-card" onclick="showRoleDetail(this, '${role.character}', '${role.title}', '${role.year}', '${role.studio}')">
            <div class="card-title">${role.title}</div>
            <div class="card-character">${characterText}</div>
            <p class="text-sm text-neutral-400">${role.studio}</p>
            <div class="card-footer-info">
                <span class="text-xs font-semibold text-neutral-400">${role.year}</span>
                <span class="badge-type ${typeColor} text-white">${role.type}</span>
            </div>
        </div>
    `;
}

/**
 * Filtra y renderiza la galería de roles
 */
function renderRoles(isLoadMore = false) {
    const grid = document.getElementById('roles-grid');
    const countDisplay = document.getElementById('result-count');

    currentFilteredRoles = allRolesData.filter(role => {
        let matchesType = false;
        if (currentFilter === 'Todos') {
            matchesType = true;
        } else if (currentFilter === 'Animacion') {
            matchesType = role.type.includes('Animada') || role.type.includes('Anime') || role.type.includes('Serie Animada');
        } else if (currentFilter === 'LiveAction') {
            matchesType = role.type.includes('Live Action') || role.type.includes('Miniserie') || role.type.includes('TV Movie') || role.type.includes('Serie Live Action');
        } else if (currentFilter === 'Otro') {
            matchesType = role.type.includes('Videojuego') || role.type.includes('Publicidad') || role.type.includes('Documental') || role.type.includes('Drama') || role.type.includes('Especial') || role.type.includes('Reality Show');
        }

        const searchLower = currentSearch.toLowerCase();
        const matchesSearch = !searchLower ||
                              role.character.toLowerCase().includes(searchLower) ||
                              role.title.toLowerCase().includes(searchLower) ||
                              role.studio.toLowerCase().includes(searchLower);

        return matchesType && matchesSearch;
    });

    currentFilteredRoles.sort((a, b) => parseInt(b.year.substring(0, 4)) - parseInt(a.year.substring(0, 4)));

    if (!isLoadMore) {
        rolesDisplayCount = 10;
    }

    if (currentFilteredRoles.length > 0) {
        const rolesToDisplay = currentFilteredRoles.slice(0, rolesDisplayCount);
        let html = rolesToDisplay.map(createRoleCard).join('');

        if (currentFilteredRoles.length > rolesDisplayCount) {
            html += `
                <div class="col-span-full flex justify-center mt-16 mb-8">
                    <button onclick="loadMoreRoles()" class="relative px-12 py-6 bg-gradient-to-r from-accent-fuchsia via-accent-blue to-accent-fuchsia text-white font-bold text-xl rounded-2xl hover:shadow-2xl hover:shadow-accent-fuchsia/80 transition-all transform hover:scale-110 active:scale-95 border-4 border-accent-fuchsia animate-bounce">
                        <span style="display: block; font-size: 2rem; margin-bottom: 8px;">🎬</span>
                        VER MAS ROLES
                        <br/>
                        <span class="text-sm font-normal">⭐ ${currentFilteredRoles.length - rolesDisplayCount} mas disponibles ⭐</span>
                    </button>
                </div>
            `;
        }

        grid.innerHTML = html;
        countDisplay.textContent = `Mostrando ${Math.min(rolesDisplayCount, currentFilteredRoles.length)} de ${currentFilteredRoles.length} roles encontrados.`;
    } else {
        grid.innerHTML = `
            <div class="col-span-full text-center py-10">
                <svg class="w-16 h-16 mx-auto text-neutral-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                <p class="text-xl font-semibold text-white/80">No se encontraron roles.</p>
                <p class="text-neutral-400">Intenta con otro filtro o término de búsqueda.</p>
            </div>
        `;
        countDisplay.textContent = `No se encontraron roles.`;
    }
}

window.loadMoreRoles = function() {
    rolesDisplayCount += 10;
    renderRoles(true);
}

window.handleTypeFilter = function(type) {
    currentFilter = type;

    document.querySelectorAll('.chip').forEach(chip => {
        chip.classList.remove('chip-active');
        chip.setAttribute('aria-pressed', 'false');
    });
    const activeChip = document.getElementById(`filter-${type.toLowerCase().replace(/\s/g, '')}`);
    activeChip.classList.add('chip-active');
    activeChip.setAttribute('aria-pressed', 'true');

    renderRoles();
}

window.handleSearchInput = function(value) {
    currentSearch = value;
    renderRoles();
}

window.showRoleDetail = function(element, character, title, year, studio) {
    document.querySelectorAll('.role-card').forEach(card => card.style.borderColor = 'rgba(61, 90, 254, 0.2)');
    element.style.borderColor = 'var(--color-accent-fuchsia)';
    console.log(`Detalle del Rol - Título: ${title} | Personaje: ${character} | Año: ${year} | Estudio: ${studio}`);
}

function showTimelineDetail(year) {
    const detailPanel = document.getElementById('timeline-detail');
    const yearText = document.getElementById('timeline-year');
    const contentText = document.getElementById('timeline-content');

    const details = {
        '2015': { title: 'Inicio Formal en Doblaje', content: 'Tras formación intensiva en locución y doblaje, Victoria inicia sus primeros trabajos en voces de ambiente y personajes secundarios infantiles en estudios pequeños, consolidando su técnica en cabina.' },
        '2019': { title: 'Consolidación en Proyectos Disney (Zombies, Enredados, Bluey)', content: 'Marca un punto de inflexión con la obtención de roles recurrentes y secundarios importantes en series y películas de Disney Channel, incluyendo su primera participación en la franquicia ZOMBIES. Inicia como voz de Muffin en Bluey.' },
        '2022': { title: 'Expansión a Sci-Fi, Marvel y HBO Max', content: 'Comienza a ser llamada para producciones de alto perfil en géneros más complejos, como Star Wars (Princesa Leia niña), Marvel (Moon Knight, Hawkeye) y series de HBO, demostrando versatilidad en el drama y la ciencia ficción.' },
        '2024': { title: 'Roles Protagónicos de Alto Impacto y Anime', content: 'Obtiene protagónicos en importantes largometrajes cinematográficos (ABIGAIL, MAXXXINE) y series limitadas (THE ACOLYTE), estableciéndose firmemente en el rango vocal juvenil de prestigio. Expande su trabajo en Anime.' },
        '2025': { title: 'Proyectos Futuros y Franquicias en Curso', content: 'Lanza grandes proyectos como ZOMBIES 4, Depredador: Cazador de Asesinos y Naruto Shippuden. Continúa con la expansión del rango vocal y roles jugables en Videojuegos.' }
    };

    const detail = details[year];
    if (detail) {
        yearText.textContent = `Hito: ${detail.title} (${year})`;
        contentText.textContent = detail.content;
        detailPanel.classList.remove('hidden');
        detailPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}
window.showTimelineDetail = showTimelineDetail;
function setupHamburgerMenu() {
    const hamburger = document.getElementById('hamburger-menu');
    const mobileMenu = document.getElementById('navbar-menu-mobile');

    if (hamburger) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            mobileMenu.classList.toggle('active');
        });
    }

    const mobileMenuLinks = mobileMenu.querySelectorAll('a');
    mobileMenuLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            mobileMenu.classList.remove('active');
        });
    });
}
function setupScrollToTop() {
    const scrollToTopButton = document.getElementById('scroll-to-top');

    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
            scrollToTopButton.classList.remove('hidden');
        } else {
            scrollToTopButton.classList.add('hidden');
        }
    });

    scrollToTopButton.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}
document.addEventListener('DOMContentLoaded', () => {
    fetchRoles();
    showTimelineDetail('2024');
    setupHamburgerMenu();
    setupScrollToTop();
    const contactForm = document.getElementById('contact-form');
    const formMessage = document.getElementById('form-message');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;

            formMessage.innerHTML = `<p class="text-green-400 font-semibold">¡Gracias ${name}! Tu mensaje ha sido enviado correctamente. Me pondré en contacto pronto.</p>`;
            formMessage.classList.remove('hidden');

            contactForm.reset();

            setTimeout(() => {
                formMessage.classList.add('hidden');
            }, 5000);
        });
    }
});
