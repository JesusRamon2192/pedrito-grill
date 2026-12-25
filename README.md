# PedritoGrill

Catálogo web *mobile-first* para **PedritoGrill** (Saltillo, Coahuila, México), diseñado para que los clientes exploren cortes de carne, elijan presentaciones y consulten precios en **MXN** directamente desde el celular.

## Estado del proyecto

- [x] **Fase 1 — Catálogo por apartados:** encabezado con logotipo, hero breve, buscador en tiempo real, filtros por apartado/ofertas, tarjetas con selector de presentación, precios en MXN e insignia `OFERTA`.
- [x] **Fase 2 — Carrito:** contador en el encabezado, panel lateral editable con presentación, cantidad, eliminar y persistencia en `localStorage`.
- [x] **Fase 3 — Pedido por WhatsApp:** formulario validado (nombre, teléfono, entrega a domicilio o recoger en Col. Los Pinos, dirección condicional, método de pago y notas), generación de mensaje ordenado y apertura de `wa.me/528444428040` con envío por confirmar según zona.
- [ ] **Fase 4 — Pulido:** botón flotante de WhatsApp, sección de contacto/horario, footer completo, SEO y Open Graph.

## Apartados del catálogo

1. **Carne Nacional Premium (Cruda · Toda la semana):** cortes frescos por kilogramo (`Rib Eye`, `Cabrería`, `T-Bone`, `New York`, `Aguja Norteña`, `Salmón`, `Arrachera`, `Short Rib`, `Gaonera de Rib Eye`).
2. **Cortes de Importación (Black Angus · USDA Choice y USDA Prime):** cortes seleccionados importados con precio de oferta (`Rib Eye`, `New York Choice`, `Top Sirloin`, `New York Prime`, `Costilla Country sin hueso`, `Aguja sin hueso`).
3. **Cortes a la Parrilla (Sábado y Domingo · Sobre pedido):** carne asada y ahumada pesada en crudo (incluye salsa) en presentaciones de `1 kg`, `1/2 kg` y `800 g` según el corte.

## Stack tecnológico

- **Frontend:** HTML5, CSS3 y JavaScript vanilla en archivos separados, sin librerías ni dependencias externas.
- **Servidor / Contenedor:** Nginx (`nginx:1.27-alpine`) con Docker Compose.
- **Hosting estático:** compatible con cualquier servidor estático (por ejemplo **Cloudflare Pages**).

## Estructura de archivos

```text
pedritoGrill/
├── index.html          # Estructura principal del catálogo
├── styles.css          # Estilos dark/parrilla mobile-first
├── data.js             # Configuración del negocio (CONFIG), apartados y catálogo
├── app.js              # Renderizado seguro del DOM, búsqueda y filtros
├── assets/
│   └── img/            # Fotografías (.jpg) e ilustraciones (.svg) locales de los cortes
├── nginx.conf          # Configuración Nginx con cabeceras de seguridad
├── Dockerfile          # Imagen ligera Nginx Alpine
├── docker-compose.yml  # Servicio pedritogrill en puerto 8085
├── .gitignore          # Exclusiones para Git
└── README.md           # Documentación del proyecto
```

## Cómo editar precios o catálogo

Toda la información editable se encuentra en `data.js`:

- **`CONFIG`**: nombre del negocio, teléfono de pedidos/WhatsApp, horario, dirección y costo de envío estimado.
- **`APARTADOS`**: títulos, etiquetas de filtro y textos de disponibilidad de cada sección.
- **`CATALOGO`**: lista de productos (`id`, `apartado`, `nombre`, `categoria`, `etiqueta`, `descripcion`, `imagen`, `oferta`, `presentaciones`).

## Ejecución con Docker Compose

Desde la carpeta del proyecto:

```bash
docker compose up -d --build
```

La aplicación quedará disponible en:

- `http://localhost:8085`

Para detener el servicio:

```bash
docker compose down
```

## Despliegue en hosting estático (Cloudflare Pages)

Al ser un sitio 100% estático, puedes desplegarlo directamente sin servidor ni base de datos subiendo únicamente:

- `index.html`
- `styles.css`
- `data.js`
- `app.js`
- `assets/`

En Cloudflare Pages:
- **Build command:** *(vacío)*
- **Build output directory:** `/`

## Seguridad implementada

- Manipulación segura del DOM en `app.js` (sin `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write` ni `alert()`).
- En `nginx.conf`: `Content-Security-Policy` (`default-src 'self'`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy` restrictiva, `Referrer-Policy` y restricción a métodos `GET`/`HEAD`.
