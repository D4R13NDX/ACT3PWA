// Aplicación PWA - JavaScript principal
class PWAApp {
    constructor() {
        this.currentView = 'home';
        this.products = [];
        this.offers = [];
        this.isOnline = navigator.onLine;
        
        this.init();
    }

    init() {
        // Registrar Service Worker
        this.registerServiceWorker();
        
        // Configurar eventos
        this.setupEventListeners();
        
        // Cargar datos iniciales
        this.loadInitialData();
        
        // Configurar instalación de PWA
        this.setupPWAInstall();
        
        // Monitorear estado de conexión
        this.setupConnectionMonitoring();
    }

    // Registrar Service Worker
    async registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                // CORRECCIÓN: usar navigator.serviceWorker.register
                const registration = await navigator.serviceWorker.register('/sw.js', {
                    scope: '/'
                });
                console.log('Service Worker registrado correctamente:', registration);
                
                // Verificar si hay una nueva versión del Service Worker
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    console.log('Nueva versión del Service Worker encontrada:', newWorker);
                });
                
            } catch (error) {
                console.error('Error al registrar Service Worker:', error);
            }
        } else {
            console.warn('Service Worker no soportado en este navegador');
        }
    }

    // Configurar event listeners
    setupEventListeners() {
        // Navegación
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const view = e.target.getAttribute('data-view');
                this.switchView(view);
            });
        });

        // Menú toggle para móviles
        document.getElementById('menuToggle').addEventListener('click', () => {
            document.getElementById('sidebar').classList.toggle('active');
        });

        // Botón de actualizar productos
        document.getElementById('refreshProducts').addEventListener('click', () => {
            this.loadProducts();
        });

        // Cerrar menú al hacer clic fuera de él en móviles
        document.addEventListener('click', (e) => {
            const sidebar = document.getElementById('sidebar');
            const menuToggle = document.getElementById('menuToggle');
            
            if (window.innerWidth <= 768 && 
                sidebar.classList.contains('active') &&
                !sidebar.contains(e.target) && 
                !menuToggle.contains(e.target)) {
                sidebar.classList.remove('active');
            }
        });
    }

    // Cambiar vista
    switchView(viewName) {
        // Ocultar todas las vistas
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });

        // Remover clase active de todos los enlaces
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });

        // Mostrar vista seleccionada
        document.getElementById(`${viewName}View`).classList.add('active');
        
        // Activar enlace correspondiente
        document.querySelector(`[data-view="${viewName}"]`).classList.add('active');

        // Cerrar menú en móviles
        if (window.innerWidth <= 768) {
            document.getElementById('sidebar').classList.remove('active');
        }

        this.currentView = viewName;

        // Cargar datos específicos de la vista si es necesario
        if (viewName === 'products' && this.products.length === 0) {
            this.loadProducts();
        } else if (viewName === 'offers' && this.offers.length === 0) {
            this.loadOffers();
        } else if (viewName === 'home') {
            this.displayFeaturedProducts();
        }
    }

    // Cargar datos iniciales
    async loadInitialData() {
        // No usar await para que cargue más rápido
        this.loadProducts();
        this.loadOffers();
    }

    // Cargar productos
    async loadProducts() {
        this.showLoading(true);
        
        try {
            // Intentar cargar desde la API/JSON (pero usar datos mock por defecto)
            console.log('Intentando cargar productos...');
            
            // Simular una llamada a API con timeout
            const mockProducts = await this.getMockProducts();
            this.products = mockProducts;
            
            this.displayProducts(this.products, 'productsList');
            this.displayFeaturedProducts();
            this.showStatusMessage('Productos cargados correctamente', 'info');
            
        } catch (error) {
            console.warn('Error al cargar productos:', error);
            
            // Usar datos de ejemplo como fallback
            this.useSampleProducts();
        } finally {
            this.showLoading(false);
        }
    }

    // Datos mock para productos
    async getMockProducts() {
        // Simular delay de red
        await new Promise(resolve => setTimeout(resolve, 500));
        
        return [
            {
                id: 1,
                name: "Laptop Gaming Pro",
                description: "Laptop de alto rendimiento para gaming y trabajo con procesador i7 y GPU RTX",
                price: 1299.99,
                category: "Tecnología",
                image: "💻",
                featured: true
            },
            {
                id: 2,
                name: "Smartphone Flagship",
                description: "Teléfono inteligente con cámara profesional de 108MP y 5G",
                price: 899.99,
                category: "Tecnología", 
                image: "📱",
                featured: true
            },
            {
                id: 3,
                name: "Auriculares Inalámbricos",
                description: "Sonido premium con cancelación de ruido activa y 30h de batería",
                price: 199.99,
                category: "Audio",
                image: "🎧",
                featured: true
            },
            {
                id: 4,
                name: "Tablet Android Pro",
                description: "Tablet versátil para trabajo creativo y entretenimiento",
                price: 449.99,
                category: "Tecnología",
                image: "📱"
            },
            {
                id: 5,
                name: "Smartwatch Deportivo",
                description: "Reloj inteligente con monitor de actividad y GPS integrado",
                price: 249.99,
                category: "Wearables",
                image: "⌚"
            },
            {
                id: 6,
                name: "Cámara DSLR Profesional",
                description: "Cámara réflex con sensor full-frame y kit de lentes",
                price: 1599.99,
                category: "Fotografía",
                image: "📷"
            }
        ];
    }

    // Cargar productos desde cache (para modo offline)
    async loadProductsFromCache() {
        try {
            // Verificar si hay datos en cache
            if ('caches' in window) {
                const cache = await caches.open('pwa-content');
                const response = await cache.match('/api/products');
                
                if (response) {
                    const cachedProducts = await response.json();
                    this.products = cachedProducts;
                    this.displayProducts(this.products, 'productsList');
                    this.showStatusMessage('Productos cargados desde caché (modo offline)', 'warning');
                    return true;
                }
            }
            return false;
        } catch (error) {
            console.error('Error al cargar desde caché:', error);
            return false;
        }
    }

    // Usar productos de ejemplo
    useSampleProducts() {
        this.products = [
            {
                id: 1,
                name: "Laptop Básica",
                description: "Computadora portátil para trabajo y estudio",
                price: 599.99,
                category: "Tecnología",
                image: "💻"
            },
            {
                id: 2,
                name: "Teléfono Inteligente",
                description: "Smartphone con funciones esenciales",
                price: 299.99,
                category: "Tecnología",
                image: "📱"
            }
        ];
        
        this.displayProducts(this.products, 'productsList');
        this.showStatusMessage('Usando productos de ejemplo', 'warning');
    }

    // Cargar ofertas datos mock
    async loadOffers() {
        try {
            console.log('Cargando ofertas...');
            
            // Usar datos mock directamente
            const mockOffers = await this.getMockOffers();
            this.offers = mockOffers;
            this.displayProducts(this.offers, 'offersList');
            
        } catch (error) {
            console.warn('Error al cargar ofertas:', error);
            this.useSampleOffers();
        }
    }

    // Datos mock para ofertas
    async getMockOffers() {
        await new Promise(resolve => setTimeout(resolve, 300));
        
        return [
            {
                id: 101,
                name: "Tablet Android Premium",
                description: "Tablet versátil para trabajo y entretenimiento con descuento especial",
                price: 299.99,
                oldPrice: 399.99,
                category: "Tecnología",
                image: "📱",
                badge: "25% OFF"
            },
            {
                id: 102,
                name: "Smartwatch Deportivo Pro",
                description: "Reloj inteligente con monitor de actividad y resistencia al agua",
                price: 149.99,
                oldPrice: 199.99,
                category: "Wearables",
                image: "⌚",
                badge: "30% OFF"
            },
            {
                id: 103,
                name: "Auriculares Gaming",
                description: "Auriculares para gaming con sonido surround 7.1",
                price: 79.99,
                oldPrice: 129.99,
                category: "Audio",
                image: "🎧",
                badge: "40% OFF"
            }
        ];
    }

    // Usar ofertas de ejemplo
    useSampleOffers() {
        this.offers = [
            {
                id: 101,
                name: "Tablet Android",
                description: "Tablet con descuento limitado",
                price: 199.99,
                oldPrice: 249.99,
                category: "Tecnología",
                image: "📱",
                badge: "20% OFF"
            }
        ];
        
        this.displayProducts(this.offers, 'offersList');
    }

    // Mostrar productos en el grid
    displayProducts(products, containerId) {
        const container = document.getElementById(containerId);
        
        if (!container) return;

        container.innerHTML = products.map(product => `
            <div class="product-card">
                <div class="product-image">
                    ${product.image || '📦'}
                </div>
                ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
                <h3 class="product-title">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-price">
                    ${product.oldPrice ? 
                        `<span class="product-old-price">$${product.oldPrice.toFixed(2)}</span>` : 
                        ''
                    }
                    $${product.price.toFixed(2)}
                </div>
                <button class="add-to-cart-btn" onclick="app.addToCart(${product.id})">
                    🛒 Agregar al Carrito
                </button>
            </div>
        `).join('');
    }

    // Mostrar productos destacados
    displayFeaturedProducts() {
        const featured = this.products.filter(product => product.featured).slice(0, 3);
        if (featured.length > 0) {
            this.displayProducts(featured, 'featuredList');
        }
    }

    // Agregar al carrito (simulado)
    addToCart(productId) {
        const product = [...this.products, ...this.offers].find(p => p.id === productId);
        if (product) {
            this.showStatusMessage(`"${product.name}" agregado al carrito`, 'info');
            console.log(`Producto ${productId} agregado al carrito`);
            
            // Aquí podrías agregar lógica real del carrito
            this.animateAddToCart(productId);
        }
    }

    // Animación al agregar al carrito
    animateAddToCart(productId) {
        const button = document.querySelector(`[onclick="app.addToCart(${productId})"]`);
        if (button) {
            button.style.transform = 'scale(0.95)';
            button.style.backgroundColor = '#27ae60';
            button.textContent = '✅ Agregado';
            
            setTimeout(() => {
                button.style.transform = '';
                button.style.backgroundColor = '';
                button.textContent = '🛒 Agregar al Carrito';
            }, 1000);
        }
    }

    // Mostrar/ocultar loading
    showLoading(show) {
        const spinner = document.getElementById('loadingSpinner');
        if (show) {
            spinner.classList.remove('hidden');
        } else {
            spinner.classList.add('hidden');
        }
    }

    // Mostrar mensaje de estado
    showStatusMessage(message, type = 'info') {
        // Remover mensajes anteriores
        const existingMessage = document.querySelector('.status-message');
        if (existingMessage) {
            existingMessage.remove();
        }

        // Crear nuevo mensaje
        const messageElement = document.createElement('div');
        messageElement.className = `status-message ${type}`;
        messageElement.textContent = message;

        // Insertar en la vista actual
        const currentView = document.querySelector('.view.active');
        if (currentView) {
            currentView.insertBefore(messageElement, currentView.firstChild);

            // Auto-remover después de 3 segundos
            setTimeout(() => {
                if (messageElement.parentNode) {
                    messageElement.remove();
                }
            }, 3000);
        }
    }

    // Configurar instalación de PWA
    setupPWAInstall() {
        let deferredPrompt;
        const installBtn = document.getElementById('installBtn');

        // Ocultar botón inicialmente
        installBtn.style.display = 'none';

        // Evento antes de instalar
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            installBtn.style.display = 'block';

            installBtn.addEventListener('click', () => {
                installBtn.style.display = 'none';
                deferredPrompt.prompt();
                
                deferredPrompt.userChoice.then((choiceResult) => {
                    if (choiceResult.outcome === 'accepted') {
                        console.log('Usuario aceptó instalar la PWA');
                        this.showStatusMessage('¡Aplicación instalada correctamente!', 'info');
                    } else {
                        console.log('Usuario rechazó instalar la PWA');
                    }
                    deferredPrompt = null;
                });
            });
        });

        // Evento cuando la app está instalada
        window.addEventListener('appinstalled', () => {
            console.log('PWA instalada correctamente');
            installBtn.style.display = 'none';
            deferredPrompt = null;
            this.showStatusMessage('¡Aplicación instalada correctamente!', 'info');
        });
    }

    // Monitorear estado de conexión
    setupConnectionMonitoring() {
        const updateConnectionStatus = () => {
            this.isOnline = navigator.onLine;
            const statusElement = document.getElementById('connectionStatus');
            
            if (statusElement) {
                const indicator = statusElement.querySelector('.status-indicator');
                const text = statusElement.querySelector('.status-text');

                if (this.isOnline) {
                    indicator.className = 'status-indicator online';
                    text.textContent = 'En línea';
                    statusElement.style.color = '';
                } else {
                    indicator.className = 'status-indicator offline';
                    text.textContent = 'Sin conexión';
                    statusElement.style.color = '#e74c3c';
                    
                    this.showStatusMessage('Estás trabajando en modo offline', 'warning');
                }
            }
        };

        window.addEventListener('online', updateConnectionStatus);
        window.addEventListener('offline', updateConnectionStatus);
        
        // Estado inicial
        updateConnectionStatus();
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.app = new PWAApp();
});

// Prevenir el comportamiento por defecto de enlaces
document.addEventListener('click', (e) => {
    if (e.target.tagName === 'A' && e.target.getAttribute('href')?.startsWith('#')) {
        e.preventDefault();
    }
});