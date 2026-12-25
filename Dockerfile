# Imagen ligera basada en Nginx Alpine para servir el catálogo estático de PedritoGrill
FROM nginx:1.27-alpine

# Eliminar configuración por defecto y aplicar configuración endurecida
RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copiar únicamente los archivos estáticos necesarios del sitio
COPY index.html /usr/share/nginx/html/index.html
COPY styles.css /usr/share/nginx/html/styles.css
COPY data.js /usr/share/nginx/html/data.js
COPY app.js /usr/share/nginx/html/app.js
COPY favicon.ico /usr/share/nginx/html/favicon.ico
COPY assets /usr/share/nginx/html/assets

EXPOSE 80
