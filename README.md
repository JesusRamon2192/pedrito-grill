# PedritoGrill

Catálogo web *mobile-first* para **PedritoGrill** (Saltillo, Coahuila, México). Permite explorar cortes de carne por apartado, elegir presentaciones, armar un pedido en un carrito persistente y enviarlo formateado por **WhatsApp**, con precios siempre en **MXN**.

Es un sitio **100% estático** (sin backend, base de datos, registro de usuarios ni pagos en línea), preparado para ejecutarse en contenedor con **Docker Compose** (Nginx) o publicarse en cualquier hosting estático.

## Características implementadas

- **Catálogo por apartados (23 productos en 3 secciones):**
  - Encabezado con logotipo, teléfono visible (`844 442 80 40`) y botón de carrito con contador animado.
  - Hero con identidad de marca y acceso rápido al catálogo.
  - Buscador en tiempo real insensible a acentos (nombre, descripción, categoría y etiqueta).
  - Filtros dinámicos por apartado (`Todos`, `Carne Cruda`, `Importación`, `A la Parrilla`) y `Ofertas`.
  - Tarjetas de producto con foto/ilustración local, selector de presentación (cuando hay más de una), precio formateado en `MXN`, etiqueta de calidad/preparación e insignia `OFERTA`.
- **Carrito lateral persistente:**
  - Contador de piezas en el encabezado.
  - Panel lateral (`role="dialog"`) con cierre por botón, fondo oscuro o tecla `Escape`.
  - Cada combinación de corte y presentación forma una línea independiente.
  - Cantidad editable (`−` / `+` y campo numérico, máximo `99` por línea), eliminación individual y vaciado en dos toques (sin `confirm()`).
  - Subtotal, nota de envío y total en `MXN`.
  - Persistencia en `localStorage` bajo la clave `pedritogrill_carrito_v1` (al cargar, solo se leen `productoId`, `presentacionEtiqueta` y `cantidad`, y los precios se recalculan desde `CATALOGO`).
- **Pedido por WhatsApp:**
  - Formulario validado con nombre completo, teléfono (10 a 15 dígitos), tipo de entrega (`A domicilio` o `Recoger`), dirección condicional, método de pago (`Efectivo` o `Transferencia`) y notas opcionales.
  - Generación de mensaje estructurado con emojis, detalle de cortes, resumen de precios y nota de envío (sin costo al recoger en Col. Los Pinos o *por confirmar según zona* a domicilio).
  - Apertura directa mediante `https://api.whatsapp.com/send?phone=<numero>&text=<mensaje>` (evita problemas de codificación UTF-8 de emojis en redirecciones de `wa.me`).
  - Respaldo visible con enlace manual **Abrir pedido en WhatsApp** y botón **Copiar mensaje** (`navigator.clipboard`).

## Estado por fases

- [x] **Fase 1 — Catálogo:** encabezado, hero, buscador, filtros por apartado/ofertas, tarjetas con presentación y precios en `MXN`.
- [x] **Fase 2 — Carrito:** contador en el encabezado, panel lateral editable, totales y persistencia en `localStorage`.
- [x] **Fase 3 — Pedido por WhatsApp:** formulario validado, generación del mensaje y apertura directa de WhatsApp con respaldo y copiado.
- [ ] **Fase 4 — Pulido:** botón flotante de WhatsApp, sección de contacto/horario, footer completo, metadatos SEO ampliados y Open Graph.

## Apartados y catálogo actual

Los datos viven en `data.js`:

1. **Carne Nacional Premium (Cruda) — Toda la semana (9 opciones, `1 kg`):**
   `Rib Eye`, `Cabrería`, `T-Bone`, `New York`, `Aguja Norteña`, `Salmón`, `Arrachera`, `Short Rib`, `Gaonera de Rib Eye`.
2. **Cortes de Importación — Black Angus · USDA Choice / Prime (6 opciones, `1 kg`, en oferta):**
   `Rib Eye Black Angus`, `New York Black Angus`, `Top Sirloin Black Angus`, `New York Black Angus Prime`, `Costilla Country sin hueso`, `Aguja sin hueso Black Angus`.
3. **Cortes a la Parrilla — Sábado y Domingo · Sobre pedido (8 opciones, pesada en crudo e incluye salsa):**
   `Rib Eye sin hueso`, `Cabrería`, `T-Bone` *(oferta)*, `New York`, `Arrachera marinada`, `Salmón` y `Aguja norteña` *(oferta)* en `1 kg` / `1/2 kg`; `Matambre de cerdo` en `800 g`.

## Stack tecnológico

- **Frontend:** HTML5, CSS3 y JavaScript vanilla (sin librerías ni dependencias externas).
- **Servidor / Contenedor:** Nginx (`nginx:1.27-alpine`) y Docker Compose.
- **Hosting estático:** compatible con plataformas como **Cloudflare Pages**, Netlify o GitHub Pages.

## Estructura del proyecto

```text
pedritoGrill/
├── index.html          # Estructura del catálogo, panel de carrito, checkout y toasts
├── styles.css          # Estilos mobile-first con tema oscuro tipo parrilla
├── data.js             # Configuración (CONFIG), APARTADOS y CATALOGO
├── app.js              # Renderizado seguro del DOM, búsqueda, filtros, carrito y WhatsApp
├── favicon.ico         # Icono principal del sitio
├── assets/
│   └── img/            # Logotipos (.png), iconos (.png), fotos (.jpg) e ilustraciones (.svg)
├── Dockerfile          # Imagen ligera basada en nginx:1.27-alpine
├── nginx.conf          # Servidor estático endurecido con cabeceras de seguridad y caché
├── docker-compose.yml  # Servicio pedritogrill expuesto en el puerto 8085
├── .gitignore          # Exclusiones para Git
└── README.md           # Documentación del proyecto
```

## Cómo editar datos, precios o catálogo

Toda la información editable se concentra en `data.js`:

- **`CONFIG`**: `nombre`, `eslogan`, `whatsapp` (formato internacional solo dígitos, p. ej. `528444428040`), `telefonoVisible`, `horario`, `direccion`, `puntoRecoleccion`, `envioTexto` y `moneda`.
- **`APARTADOS`**: `id`, `filtroLabel`, `titulo`, `disponibilidad` e `insignia` de cada sección.
- **`CATALOGO`**: lista de productos con `id`, `apartado`, `nombre`, `categoria`, `etiqueta`, `descripcion`, `imagen`, `oferta` y `presentaciones` (`etiqueta`, `precio`).

> **Nota sobre caché:** `index.html` agrega parámetros de versión (como `?v=3.3`) a `styles.css`, `data.js`, `app.js` y a los iconos. Conviene incrementarlos al publicar cambios para evitar caché antigua en navegadores.

## Ejecución con Docker Compose

Desde `/home/jesus/docker/compose/pedritoGrill`:

```bash
docker compose up -d --build
```

La aplicación queda disponible en:

- `http://localhost:8085`

Para ver logs o detener el servicio:

```bash
docker compose logs -f pedritogrill
docker compose down
```

## Despliegue en hosting estático (Cloudflare Pages)

Al no requerir backend ni paso de compilación, basta publicar:

- `index.html`
- `styles.css`
- `data.js`
- `app.js`
- `favicon.ico`
- `assets/`

Configuración sugerida en Cloudflare Pages:

- **Build command:** *(vacío)*
- **Build output directory:** `/`

## Seguridad y accesibilidad

- **Frontend (`app.js`):**
  - Manipulación segura del DOM con `createElement`, `textContent` y `replaceChildren` (sin `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `alert()` ni `confirm()`).
  - Validación de datos del formulario y rehidratación estricta de `localStorage` contra `CATALOGO`.
  - Enlaces externos a WhatsApp con `target="_blank"` y `rel="noopener noreferrer"`.
  - Etiquetas ARIA, notificaciones accesibles (`role="status"` / `aria-live="polite"`), manejo de foco y cierre del panel con `Escape`.
- **Nginx (`nginx.conf`):**
  - `server_tokens off`, codificación `UTF-8` explícita y restricción a métodos `GET`/`HEAD` (`405` para otros métodos).
  - Cabeceras: `Content-Security-Policy` restrictiva (`default-src 'self'`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy` y `Referrer-Policy`.
  - `Cache-Control: no-cache` para HTML/CSS/JS y caché de 7 días para `/assets/`.
