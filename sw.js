// Service Worker para PWA - App Shell y caching
const CACHE_NAME = 'pwa-app-shell-v1';
const CONTENT_CACHE = 'pwa-content-v1';

// Archivos del App Shell para cache
const APP_SHELL_FILES = [
    '/',
    '/index.html',
    '/styles.css',
    '/app.js',
    '/manifest.json'
    // Los iconos se cachearán cuando se soliciten
];

// Instalación - Cache del App Shell
self.addEventListener('install', (event) => {
    console.log('Service Worker: Instalando...');
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('Service Worker: Cacheando App Shell');
                return cache.addAll(APP_SHELL_FILES);
            })
            .then(() => {
                console.log('Service Worker: Instalación completada');
                return self.skipWaiting();
            })
            .catch((error) => {
                console.error('Service Worker: Error en instalación', error);
            })
    );
});

// Activación - Limpiar caches antiguos
self.addEventListener('activate', (event) => {
    console.log('Service Worker: Activando...');
    
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME && cacheName !== CONTENT_CACHE) {
                        console.log('Service Worker: Eliminando cache antiguo', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
        .then(() => {
            console.log('Service Worker: Activación completada');
            return self.clients.claim();
        })
    );
});

// Fetch - Estrategia de cache simplificada
self.addEventListener('fetch', (event) => {
    const request = event.request;
    
    // Solo manejar solicitudes GET
    if (request.method !== 'GET') return;

    event.respondWith(
        caches.match(request)
            .then((response) => {
                // Retornar desde cache si existe
                if (response) {
                    return response;
                }
                
                // Hacer fetch y cachear
                return fetch(request)
                    .then((fetchResponse) => {
                        // Verificar respuesta válida
                        if (!fetchResponse || fetchResponse.status !== 200 || fetchResponse.type !== 'basic') {
                            return fetchResponse;
                        }
                        
                        // Clonar respuesta para cache
                        const responseToCache = fetchResponse.clone();
                        
                        caches.open(CACHE_NAME)
                            .then((cache) => {
                                cache.put(request, responseToCache);
                            });
                        
                        return fetchResponse;
                    })
                    .catch(() => {
                        // Fallback para HTML
                        if (request.headers.get('accept')?.includes('text/html')) {
                            return caches.match('/index.html');
                        }
                        
                        // Fallback para datos
                        if (request.url.includes('/api/')) {
                            return new Response(JSON.stringify({
                                message: 'Datos no disponibles en modo offline'
                            }), {
                                headers: { 'Content-Type': 'application/json' }
                            });
                        }
                    });
            })
    );
});