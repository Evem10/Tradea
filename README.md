# Tradea

Marketplace de cartas Pokémon TCG para Panamá: catálogo real, inventario, lista "La quiero", cambios, chat y torneos.

## Archivos
- `index.html` — estructura de la página
- `estilos.css` — diseño
- `js/` — la lógica, dividida por partes (se cargan en orden del 1 al 9):
  - `1-base.js` — Datos base, catálogo (TCGdex) y utilidades
  - `2-inicio.js` — Inicio: catálogo, coincidencias y detalle de carta
  - `3-compras.js` — Compras con Yappy, entrega con código y panel de pagos del administrador
  - `4-cambios.js` — Cambios: proponer y seguir un intercambio
  - `5-chat.js` — Chat privado en tiempo real entre usuarios
  - `6-cartas.js` — Mis cartas: agregar, editar y buscar en el catálogo
  - `7-vistas.js` — Pantallas: mensajes, actividad, torneos y perfil
  - `8-supabase.js` — Supabase: cuentas, base de datos y fotos
  - `9-acciones.js` — Acciones de los botones y arranque de la app
- `sql/` — scripts para la base de datos de Supabase, en orden (01 al 04)

## Probar en tu computadora
Abre la carpeta en VS Code y usa **Live Server** sobre `index.html`.

App no oficial, sin relación con Nintendo ni The Pokémon Company.
