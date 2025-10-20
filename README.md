# PWA - Tienda Online

Una Aplicación Web Progresiva (PWA) que implementa una tienda online con funcionalidad offline y experiencia de usuario nativa.

## Características

- Catálogo de productos con datos mock
- Sección de ofertas especiales
- Diseño responsive (mobile-first)
- Funcionamiento offline mediante Service Worker
- Instalable como aplicación nativa (PWA)
- Sincronización automática de contenido
- Interfaz moderna con animaciones suaves

## Tecnologías Utilizadas

- HTML5
- CSS3 (Variables CSS, Flexbox, Grid)
- JavaScript (ES6+)
- Service Workers
- Web App Manifest
- Cache API

## Estructura del Proyecto

```
├── app.js              # Lógica principal de la aplicación
├── index.html          # Estructura HTML y App Shell
├── styles.css          # Estilos y diseño responsive
├── sw.js              # Service Worker para funcionamiento offline
├── manifest.json       # Configuración de la PWA
└── icons/             # Iconos de la aplicación
```

## Instalación

1. Clona el repositorio
2. Sirve los archivos mediante un servidor web (necesario para Service Workers)
3. Accede mediante HTTPS o localhost, también se puede usar Live Server

```bash
# Ejemplo usando Python
python -m http.server 8000
```

## Características PWA

- **Instalable**: Puede instalarse como aplicación nativa
- **Offline First**: Funciona sin conexión a internet
- **App Shell**: Carga instantánea de la interfaz
- **Responsive**: Se adapta a cualquier dispositivo
- **Fresh Content**: Actualización automática de contenido

## Funcionalidades Principales

- Navegación entre vistas (Home, Productos, Ofertas, Contacto)
- Catálogo de productos con imágenes y descripciones
- Sistema de ofertas con descuentos
- Indicador de estado de conexión
- Mensajes de estado para feedback del usuario
- Animaciones en interacciones de usuario

## Modo Offline

La aplicación implementa una estrategia de cache que permite:

- Acceso a la interfaz sin conexión
- Visualización de productos previamente cargados
- Indicador de estado de conexión
- Mensajes de feedback sobre el estado offline

## Rendimiento

- Carga inicial rápida mediante App Shell
- Recursos estáticos cacheados
- Imágenes optimizadas
- Animaciones optimizadas para rendimiento

## Compatibilidad

- Chrome (recomendado)
- Firefox
- Safari
- Edge

## Licencia

MIT License - ver [LICENSE.md](LICENSE.md) para más detalles