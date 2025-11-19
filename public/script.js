// /public/script.js

// --- 1. Referencias DOM y Variables de Estado ---
const gamesGrid = document.getElementById('games-grid');
const loadingIndicator = document.getElementById('loading-indicator');
const errorMessage = document.getElementById('error-message');
const noResultsMessage = document.getElementById('no-results-message');
const loadMoreButton = document.getElementById('load-more-button');

// Modal de detalle
const detailModal = document.getElementById('detail-modal');
const closeModalButton = document.getElementById('close-modal-button');
const modalTitle = document.getElementById('modal-title');
const modalImage = document.getElementById('modal-image');
const modalNormalPrice = document.getElementById('modal-normal-price');
const modalSalePrice = document.getElementById('modal-sale-price');
const modalStoreLink = document.getElementById('modal-store-link');
const modalStoreName = document.getElementById('modal-store-name');

// Controles de interacción
const searchInput = document.getElementById('search-input');
const searchButton = document.getElementById('search-button');
const storeFilter = document.getElementById('store-filter');
const priceSort = document.getElementById('price-sort');

// Configuración de la API y Estado
const API_BASE_URL = 'https://www.cheapshark.com/api/1.0';
const PAGE_SIZE = 20; // Obtener al menos 12 videojuegos
let currentPage = 0;
let currentStoreId = 1; 
let currentTitle = '';
let currentSortBy = 'SalePrice'; 
let lastDealsLoaded = 0;

// Mapa de IDs de tienda para mostrar el nombre en el modal
const STORE_NAMES = {
    '1': 'Steam',
    '7': 'GOG',
    '11': 'Humble Store',
    '25': 'Epic Games Store'
};

// --- 2. Indicadores Visuales y Manejo de Errores ---

/** Muestra el indicador de carga (spinner) y limpia los contenedores */
function showLoading(append = false) {
    if (!append) {
        gamesGrid.innerHTML = '';
        noResultsMessage.classList.add('hidden');
    }
    loadingIndicator.classList.remove('hidden'); 
    errorMessage.classList.add('hidden');
    loadMoreButton.classList.add('hidden');
}

/** Oculta todos los indicadores de estado */
function hideStatusIndicators() {
    loadingIndicator.classList.add('hidden');
    errorMessage.classList.add('hidden');
    noResultsMessage.classList.add('hidden');
}

/** Muestra el mensaje de error si la API no responde */
function showError(message = 'Error: La API no respondió. Intenta nuevamente más tarde.') {
    hideStatusIndicators();
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden'); 
}

// --- 3. Renderizado Dinámico de Tarjetas (Grid de videojuegos) ---

/**
 * Genera el HTML de una tarjeta de videojuego.
 */
function createGameCard(deal) {
    const card = document.createElement('div');
    card.className = 'bg-gray-card rounded-lg shadow-xl overflow-hidden hover:shadow-red-glow transition duration-300';
    
    const salePrice = parseFloat(deal.salePrice);
    const normalPrice = parseFloat(deal.normalPrice);
    const savings = ((normalPrice - salePrice) / normalPrice) * 100;
    const isDiscounted = savings > 0;

    // Tarjeta con imagen, título, precio y descuento
    card.innerHTML = `
        <img src="${deal.thumb}" alt="${deal.title}" class="w-full h-48 object-cover">
        <div class="p-4">
            <h3 class="text-xl font-semibold truncate text-red-accent">${deal.title}</h3>
            <div class="flex items-center justify-between mt-2">
                <div>
                    ${isDiscounted ? 
                        `<p class="text-sm text-gray-400 line-through">Normal: $${normalPrice.toFixed(2)}</p>
                         <p class="text-2xl font-bold text-green-price">Oferta: $${salePrice.toFixed(2)}</p>` 
                        : 
                        `<p class="text-2xl font-bold text-light-text">Precio: $${normalPrice.toFixed(2)}</p>`
                    }
                </div>
                ${isDiscounted ? 
                    `<div class="bg-red-accent text-white text-xs font-bold px-3 py-1 rounded-full">
                        -${savings.toFixed(0)}%
                    </div>`
                    : ''
                }
            </div>
            <button class="view-detail-btn mt-4 w-full bg-blue-button hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition duration-150" 
                    data-dealid="${deal.dealID}" data-gameid="${deal.gameID}">
                Ver detalle
            </button>
        </div>
    `;

    return card;
}

/**
 * Añade las tarjetas al grid. (Buen manejo del DOM)
 */
function renderGames(deals, append = false) {
    hideStatusIndicators();
    lastDealsLoaded = deals.length;

    if (!append) {
        gamesGrid.innerHTML = ''; 
    }

    if (deals.length === 0 && !append) {
        noResultsMessage.classList.remove('hidden');
        return;
    }

    deals.forEach(deal => {
        gamesGrid.appendChild(createGameCard(deal));
    });

    // Paginación o botón "Ver más"
    if (lastDealsLoaded === PAGE_SIZE) {
        loadMoreButton.classList.remove('hidden');
    } else {
        loadMoreButton.classList.add('hidden');
    }
}

// --- 4. Lógica de Llamadas a la API (Uso de async/await y try...catch) ---

/**
 * Función principal para obtener ofertas (carga inicial, paginación, filtro, ordenamiento, búsqueda).
 */
async function fetchDeals(append = false) { // Uso de async/await
    if (!append) {
        currentPage = 0;
        showLoading();
    } else {
        currentPage++;
    }

    // Construir la URL con filtros y ordenamiento
    const params = new URLSearchParams({
        storeID: currentStoreId,
        pageSize: PAGE_SIZE,
        pageNumber: currentPage,
        sortBy: currentSortBy
    });
    
    let url = `${API_BASE_URL}/deals?${params.toString()}`;
    if (currentTitle) {
        url = `${API_BASE_URL}/deals?title=${currentTitle}&${params.toString()}`;
    }

    try {
        const response = await fetch(url); 

        if (!response.ok) {
            throw new Error(`La API no respondió con éxito. Código: ${response.status}`);
        }

        const deals = await response.json();
        renderGames(deals, append);

    } catch (error) { // Uso de try...catch
        console.error('Error al obtener ofertas:', error);
        showError('Error al cargar la lista de videojuegos. Por favor, revisa tu conexión.'); 
    }
}

/**
 * Obtiene el detalle de una oferta específica para el modal.
 */
async function fetchDealDetail(dealId) { 
    const url = `${API_BASE_URL}/deals?id=${dealId}`;
    try {
        showLoading(true); 
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`No se pudo obtener el detalle de la oferta. Código: ${response.status}`);
        }

        const data = await response.json();
        hideStatusIndicators();
        return data.info; 
        
    } catch (error) { 
        console.error('Error al obtener detalle:', error);
        hideStatusIndicators();
        alert('No se pudo cargar el detalle del videojuego. Intenta nuevamente.');
        return null;
    }
}

// --- 5. Lógica del Modal de Detalle ---

function showModal(dealInfo) {
    const storeId = dealInfo.storeID;
    const storeName = STORE_NAMES[storeId] || 'Tienda Desconocida';
    
    // Llenar el modal
    modalTitle.textContent = dealInfo.title;
    modalImage.src = dealInfo.thumb;
    modalImage.alt = dealInfo.title;
    modalNormalPrice.textContent = `$${parseFloat(dealInfo.retailPrice).toFixed(2)}`;
    modalSalePrice.textContent = `$${parseFloat(dealInfo.salePrice).toFixed(2)}`;
    modalStoreName.textContent = storeName;
    modalStoreLink.href = `https://www.cheapshark.com/redirect?dealID=${dealInfo.dealID}`;

    detailModal.classList.remove('hidden');
    detailModal.focus(); 
}

function closeModal() {
    detailModal.classList.add('hidden');
}

// --- 6. Event Listeners (Control de Interacción) ---

// Búsqueda funcional
searchButton.addEventListener('click', () => {
    currentTitle = searchInput.value.trim();
    currentStoreId = storeFilter.value || 1; 
    currentSortBy = priceSort.value || 'SalePrice';
    fetchDeals(false); 
});

// Filtrado por tienda
storeFilter.addEventListener('change', () => {
    currentStoreId = storeFilter.value || 1; 
    currentTitle = searchInput.value.trim(); 
    fetchDeals(false);
});

// Ordenamiento por precio
priceSort.addEventListener('change', () => {
    currentSortBy = priceSort.value;
    fetchDeals(false);
});

// Paginación o botón "Ver más"
loadMoreButton.addEventListener('click', () => {
    fetchDeals(true); 
});

// Event listener para abrir el modal
gamesGrid.addEventListener('click', async (e) => {
    const detailButton = e.target.closest('.view-detail-btn');
    if (detailButton) {
        const dealId = detailButton.dataset.dealid;
        const dealInfo = await fetchDealDetail(dealId); 
        if (dealInfo) {
            showModal(dealInfo);
        }
    }
});

// Cerrar modal
closeModalButton.addEventListener('click', closeModal);
detailModal.addEventListener('click', (e) => {
    if (e.target.id === 'detail-modal') {
        closeModal();
    }
});
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !detailModal.classList.contains('hidden')) {
        closeModal();
    }
});

// --- 7. Carga Inicial al Cargar el DOM ---
document.addEventListener('DOMContentLoaded', () => {
    fetchDeals(false); // Inicia la carga inicial de videojuegos
});