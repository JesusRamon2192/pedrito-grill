/* ==========================================================================
   PedritoGrill - Lógica de Fases 1, 2 y 3 (Catálogo + Carrito + WhatsApp)
   Sin librerías externas y con manipulación segura del DOM (sin innerHTML).
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'pedritogrill_carrito_v1';
  const MAX_CANTIDAD = 99;
  const TIPOS_ENTREGA_VALIDOS = ['domicilio', 'recoger'];
  const METODOS_PAGO_VALIDOS = ['efectivo', 'transferencia'];

  const formateadorMXN = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  const estado = {
    busqueda: '',
    filtroActivo: 'todos', // 'todos' | 'cruda' | 'importacion' | 'parrilla' | 'ofertas'
    presentacionPorProducto: {},
    carrito: [],
    confirmarVaciarTimer: null,
    confirmandoVaciar: false,
    vistaDrawer: 'carrito', // 'carrito' | 'checkout'
    ultimoMensajeWhatsApp: ''
  };

  const dom = {
    brandName: document.getElementById('brand-name'),
    headerPhone: document.getElementById('header-phone'),
    footerBrand: document.getElementById('footer-brand'),
    searchInput: document.getElementById('search-input'),
    clearSearchBtn: document.getElementById('clear-search-btn'),
    apartadoFilters: document.getElementById('apartado-filters'),
    resultsCount: document.getElementById('results-count'),
    catalogSections: document.getElementById('catalog-sections'),
    emptyState: document.getElementById('empty-state'),
    resetFiltersBtn: document.getElementById('reset-filters-btn'),
    toastRegion: document.getElementById('toast-region'),
    // Elementos del carrito (Fase 2)
    openCartBtn: document.getElementById('open-cart-btn'),
    cartCount: document.getElementById('cart-count'),
    cartBackdrop: document.getElementById('cart-backdrop'),
    cartDrawer: document.getElementById('cart-drawer'),
    cartDrawerTitle: document.getElementById('cart-drawer-title'),
    closeCartBtn: document.getElementById('close-cart-btn'),
    cartDrawerSubtitle: document.getElementById('cart-drawer-subtitle'),
    cartView: document.getElementById('cart-view'),
    cartItemsList: document.getElementById('cart-items-list'),
    cartEmptyState: document.getElementById('cart-empty-state'),
    cartExploreBtn: document.getElementById('cart-explore-btn'),
    cartDrawerFooter: document.getElementById('cart-drawer-footer'),
    clearCartBtn: document.getElementById('clear-cart-btn'),
    cartSubtotal: document.getElementById('cart-subtotal'),
    cartShippingNote: document.getElementById('cart-shipping-note'),
    cartTotal: document.getElementById('cart-total'),
    goToCheckoutBtn: document.getElementById('go-to-checkout-btn'),
    // Elementos de pedido por WhatsApp (Fase 3)
    checkoutView: document.getElementById('checkout-view'),
    backToCartBtn: document.getElementById('back-to-cart-btn'),
    checkoutMiniSummary: document.getElementById('checkout-mini-summary'),
    checkoutForm: document.getElementById('checkout-form'),
    checkoutFormError: document.getElementById('checkout-form-error'),
    customerName: document.getElementById('customer-name'),
    errorName: document.getElementById('error-name'),
    customerPhone: document.getElementById('customer-phone'),
    errorPhone: document.getElementById('error-phone'),
    addressFieldGroup: document.getElementById('address-field-group'),
    customerAddress: document.getElementById('customer-address'),
    errorAddress: document.getElementById('error-address'),
    pickupInfoBox: document.getElementById('pickup-info-box'),
    pickupLocationText: document.getElementById('pickup-location-text'),
    orderNotes: document.getElementById('order-notes'),
    checkoutTotal: document.getElementById('checkout-total'),
    checkoutShippingSummary: document.getElementById('checkout-shipping-summary'),
    whatsappFallback: document.getElementById('whatsapp-fallback'),
    whatsappFallbackLink: document.getElementById('whatsapp-fallback-link'),
    copyWhatsappMsgBtn: document.getElementById('copy-whatsapp-msg-btn')
  };

  /**
   * Normaliza texto quitando acentos y pasando a minúsculas.
   */
  function normalizarTexto(texto) {
    return String(texto || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  /**
   * Formatea un monto en pesos mexicanos (MXN).
   */
  function formatearPrecioMXN(monto) {
    return formateadorMXN.format(Number(monto) || 0);
  }

  /**
   * Busca la etiqueta legible de un apartado por su ID.
   */
  function obtenerNombreApartado(apartadoId) {
    const encontrado = APARTADOS.find((ap) => ap.id === apartadoId);
    return encontrado ? encontrado.filtroLabel : 'Catálogo';
  }

  /**
   * Construye la clave única de una línea del carrito.
   */
  function crearClaveItem(productoId, presentacionEtiqueta) {
    return `${productoId}::${presentacionEtiqueta}`;
  }

  /**
   * Guarda únicamente identificadores y cantidades mínimas en localStorage.
   * Los precios siempre se recalculan desde CATALOGO al cargar.
   */
  function guardarCarrito() {
    try {
      const payload = estado.carrito.map((item) => ({
        productoId: item.productoId,
        presentacionEtiqueta: item.presentacionEtiqueta,
        cantidad: item.cantidad
      }));
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignorar fallos de almacenamiento en navegación privada o cuota llena
    }
  }

  /**
   * Rehidrata el carrito desde localStorage validando cada entrada contra CATALOGO.
   */
  function cargarCarrito() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return [];
      }

      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }

      const itemsValidos = [];
      parsed.forEach((registro) => {
        if (!registro || typeof registro !== 'object') {
          return;
        }

        const producto = CATALOGO.find((p) => p.id === registro.productoId);
        if (!producto) {
          return;
        }

        const presentacion = producto.presentaciones.find(
          (pres) => pres.etiqueta === registro.presentacionEtiqueta
        );
        if (!presentacion) {
          return;
        }

        const cantidadNum = Number.parseInt(registro.cantidad, 10);
        if (!Number.isFinite(cantidadNum) || cantidadNum < 1) {
          return;
        }

        const cantidadSegura = Math.min(MAX_CANTIDAD, cantidadNum);
        const clave = crearClaveItem(producto.id, presentacion.etiqueta);

        const existente = itemsValidos.find((item) => item.key === clave);
        if (existente) {
          existente.cantidad = Math.min(MAX_CANTIDAD, existente.cantidad + cantidadSegura);
          return;
        }

        itemsValidos.push({
          key: clave,
          productoId: producto.id,
          apartadoLabel: obtenerNombreApartado(producto.apartado),
          nombre: producto.nombre,
          imagen: producto.imagen,
          presentacionEtiqueta: presentacion.etiqueta,
          precioUnitario: presentacion.precio,
          cantidad: cantidadSegura
        });
      });

      return itemsValidos;
    } catch {
      return [];
    }
  }

  /**
   * Calcula total de piezas, subtotal y total del carrito.
   */
  function calcularTotalesCarrito() {
    let totalPiezas = 0;
    let subtotal = 0;

    estado.carrito.forEach((item) => {
      totalPiezas += item.cantidad;
      subtotal += item.precioUnitario * item.cantidad;
    });

    return {
      totalPiezas,
      subtotal,
      total: subtotal
    };
  }

  /**
   * Muestra una notificación temporal accesible sin usar alert().
   */
  function mostrarToast(mensaje) {
    const toast = document.createElement('div');
    toast.className = 'toast-item';
    toast.setAttribute('role', 'status');
    toast.textContent = mensaje;

    dom.toastRegion.replaceChildren(toast);

    window.setTimeout(() => {
      if (toast.parentNode === dom.toastRegion) {
        dom.toastRegion.removeChild(toast);
      }
    }, 2600);
  }

  /**
   * Anima brevemente el badge del carrito en el header.
   */
  function animarContadorHeader() {
    dom.cartCount.classList.remove('is-bumped');
    void dom.cartCount.offsetWidth;
    dom.cartCount.classList.add('is-bumped');
    window.setTimeout(() => {
      dom.cartCount.classList.remove('is-bumped');
    }, 220);
  }

  /**
   * Reinicia el estado de confirmación de "Vaciar carrito".
   */
  function cancelarConfirmacionVaciar() {
    estado.confirmandoVaciar = false;
    if (estado.confirmarVaciarTimer) {
      window.clearTimeout(estado.confirmarVaciarTimer);
      estado.confirmarVaciarTimer = null;
    }
    dom.clearCartBtn.classList.remove('is-confirming');
    dom.clearCartBtn.textContent = 'Vaciar carrito';
  }

  /**
   * Agrega un producto y presentación al carrito o suma 1 unidad.
   */
  function agregarAlCarrito(producto, presentacion) {
    const clave = crearClaveItem(producto.id, presentacion.etiqueta);
    const existente = estado.carrito.find((item) => item.key === clave);

    if (existente) {
      if (existente.cantidad >= MAX_CANTIDAD) {
        mostrarToast(`Máximo ${MAX_CANTIDAD} unidades por presentación.`);
        return;
      }
      existente.cantidad += 1;
    } else {
      estado.carrito.push({
        key: clave,
        productoId: producto.id,
        apartadoLabel: obtenerNombreApartado(producto.apartado),
        nombre: producto.nombre,
        imagen: producto.imagen,
        presentacionEtiqueta: presentacion.etiqueta,
        precioUnitario: presentacion.precio,
        cantidad: 1
      });
    }

    cancelarConfirmacionVaciar();
    guardarCarrito();
    renderizarCarrito();
    animarContadorHeader();

    mostrarToast(
      `${producto.nombre} (${presentacion.etiqueta}) agregado al carrito`
    );
  }

  /**
   * Actualiza la cantidad de una línea o la elimina si llega a 0.
   */
  function actualizarCantidadItem(itemKey, nuevaCantidad) {
    const indice = estado.carrito.findIndex((item) => item.key === itemKey);
    if (indice === -1) {
      return;
    }

    const cantidadEntera = Number.parseInt(nuevaCantidad, 10);
    if (!Number.isFinite(cantidadEntera) || cantidadEntera <= 0) {
      eliminarItemCarrito(itemKey);
      return;
    }

    estado.carrito[indice].cantidad = Math.min(MAX_CANTIDAD, cantidadEntera);
    cancelarConfirmacionVaciar();
    guardarCarrito();
    renderizarCarrito();
  }

  /**
   * Elimina una línea completa del carrito.
   */
  function eliminarItemCarrito(itemKey) {
    const itemEliminado = estado.carrito.find((item) => item.key === itemKey);
    estado.carrito = estado.carrito.filter((item) => item.key !== itemKey);
    cancelarConfirmacionVaciar();
    guardarCarrito();
    renderizarCarrito();

    if (estado.carrito.length === 0 && estado.vistaDrawer === 'checkout') {
      mostrarVistaCarrito();
    }

    if (itemEliminado) {
      mostrarToast(
        `${itemEliminado.nombre} (${itemEliminado.presentacionEtiqueta}) eliminado`
      );
    }
  }

  /**
   * Maneja el vaciado del carrito en dos toques sin usar window.confirm().
   */
  function manejarVaciarCarrito() {
    if (estado.carrito.length === 0) {
      return;
    }

    if (!estado.confirmandoVaciar) {
      estado.confirmandoVaciar = true;
      dom.clearCartBtn.classList.add('is-confirming');
      dom.clearCartBtn.textContent = '¿Seguro? Toca para vaciar';
      estado.confirmarVaciarTimer = window.setTimeout(
        cancelarConfirmacionVaciar,
        3000
      );
      return;
    }

    estado.carrito = [];
    cancelarConfirmacionVaciar();
    guardarCarrito();
    renderizarCarrito();
    mostrarToast('Carrito vaciado');
  }

  /**
   * Crea un nodo <li> seguro para cada artículo del panel lateral.
   */
  function crearElementoCarrito(item) {
    const li = document.createElement('li');
    li.className = 'cart-item';

    const img = document.createElement('img');
    img.className = 'cart-item-img';
    img.src = item.imagen;
    img.alt = item.nombre;
    img.loading = 'lazy';
    li.appendChild(img);

    const info = document.createElement('div');
    info.className = 'cart-item-info';

    const top = document.createElement('div');
    top.className = 'cart-item-top';

    const nombre = document.createElement('h3');
    nombre.className = 'cart-item-name';
    nombre.textContent = item.nombre;

    const btnEliminar = document.createElement('button');
    btnEliminar.type = 'button';
    btnEliminar.className = 'cart-item-remove';
    btnEliminar.textContent = 'Eliminar';
    btnEliminar.setAttribute(
      'aria-label',
      `Eliminar ${item.nombre} (${item.presentacionEtiqueta}) del carrito`
    );
    btnEliminar.addEventListener('click', () => {
      eliminarItemCarrito(item.key);
    });

    top.appendChild(nombre);
    top.appendChild(btnEliminar);
    info.appendChild(top);

    const meta = document.createElement('p');
    meta.className = 'cart-item-meta';
    meta.textContent = `${item.apartadoLabel} · ${item.presentacionEtiqueta} · ${formatearPrecioMXN(item.precioUnitario)} c/u`;
    info.appendChild(meta);

    const bottom = document.createElement('div');
    bottom.className = 'cart-item-bottom';

    const controlCantidad = document.createElement('div');
    controlCantidad.className = 'qty-control';
    controlCantidad.setAttribute('role', 'group');
    controlCantidad.setAttribute('aria-label', `Cantidad de ${item.nombre}`);

    const btnMenos = document.createElement('button');
    btnMenos.type = 'button';
    btnMenos.className = 'qty-btn';
    btnMenos.textContent = '−';
    btnMenos.setAttribute('aria-label', `Disminuir cantidad de ${item.nombre}`);
    btnMenos.addEventListener('click', () => {
      actualizarCantidadItem(item.key, item.cantidad - 1);
    });

    const inputCantidad = document.createElement('input');
    inputCantidad.type = 'number';
    inputCantidad.className = 'qty-input';
    inputCantidad.min = '1';
    inputCantidad.max = String(MAX_CANTIDAD);
    inputCantidad.step = '1';
    inputCantidad.inputMode = 'numeric';
    inputCantidad.value = String(item.cantidad);
    inputCantidad.setAttribute('aria-label', `Cantidad editable de ${item.nombre}`);
    inputCantidad.addEventListener('change', (evento) => {
      const valor = Number.parseInt(evento.target.value, 10);
      if (!Number.isFinite(valor) || valor < 1) {
        actualizarCantidadItem(item.key, 1);
        return;
      }
      actualizarCantidadItem(item.key, valor);
    });

    const btnMas = document.createElement('button');
    btnMas.type = 'button';
    btnMas.className = 'qty-btn';
    btnMas.textContent = '+';
    btnMas.setAttribute('aria-label', `Aumentar cantidad de ${item.nombre}`);
    btnMas.addEventListener('click', () => {
      actualizarCantidadItem(item.key, item.cantidad + 1);
    });

    controlCantidad.appendChild(btnMenos);
    controlCantidad.appendChild(inputCantidad);
    controlCantidad.appendChild(btnMas);

    const precioLinea = document.createElement('span');
    precioLinea.className = 'cart-item-line-price';
    precioLinea.textContent = `${formatearPrecioMXN(item.precioUnitario * item.cantidad)} ${CONFIG.moneda}`;

    bottom.appendChild(controlCantidad);
    bottom.appendChild(precioLinea);
    info.appendChild(bottom);

    li.appendChild(info);
    return li;
  }

  /**
   * Renderiza el contador en el header, la lista del panel lateral y los totales.
   */
  function renderizarCarrito() {
    const { totalPiezas, subtotal, total } = calcularTotalesCarrito();

    dom.cartCount.textContent = String(totalPiezas);
    dom.cartCount.classList.toggle('has-items', totalPiezas > 0);
    dom.openCartBtn.setAttribute(
      'aria-label',
      `Abrir carrito de compras (${totalPiezas} ${totalPiezas === 1 ? 'artículo' : 'artículos'})`
    );

    const etiquetaPiezas =
      totalPiezas === 1 ? '1 artículo' : `${totalPiezas} artículos`;
    dom.cartDrawerSubtitle.textContent = etiquetaPiezas;

    const totalFormateado = `${formatearPrecioMXN(total)} ${CONFIG.moneda}`;
    dom.checkoutMiniSummary.textContent = `${etiquetaPiezas} · ${totalFormateado}`;
    dom.checkoutTotal.textContent = totalFormateado;

    if (estado.carrito.length === 0) {
      dom.cartItemsList.replaceChildren();
      dom.cartEmptyState.hidden = false;
      dom.cartDrawerFooter.hidden = true;
      return;
    }

    dom.cartEmptyState.hidden = true;
    dom.cartDrawerFooter.hidden = false;

    const fragmento = document.createDocumentFragment();
    estado.carrito.forEach((item) => {
      fragmento.appendChild(crearElementoCarrito(item));
    });
    dom.cartItemsList.replaceChildren(fragmento);

    dom.cartSubtotal.textContent = `${formatearPrecioMXN(subtotal)} ${CONFIG.moneda}`;
    dom.cartShippingNote.textContent = CONFIG.envioTexto;
    dom.cartTotal.textContent = totalFormateado;
  }

  /**
   * Limpia los mensajes de error de validación en el formulario.
   */
  function limpiarErroresFormulario() {
    dom.checkoutFormError.hidden = true;
    dom.checkoutFormError.textContent = '';

    const pares = [
      [dom.customerName, dom.errorName],
      [dom.customerPhone, dom.errorPhone],
      [dom.customerAddress, dom.errorAddress]
    ];

    pares.forEach(([input, errorEl]) => {
      input.classList.remove('is-invalid');
      input.removeAttribute('aria-invalid');
      errorEl.hidden = true;
      errorEl.textContent = '';
    });
  }

  /**
   * Marca un campo del formulario con error accesible.
   */
  function marcarErrorCampo(input, errorEl, mensaje) {
    input.classList.add('is-invalid');
    input.setAttribute('aria-invalid', 'true');
    errorEl.textContent = mensaje;
    errorEl.hidden = false;
  }

  /**
   * Obtiene el valor seleccionado de un grupo de radio buttons.
   */
  function obtenerValorRadio(nombreGrupo, permitidos, porDefecto) {
    const seleccionado = dom.checkoutForm.querySelector(
      `input[name="${nombreGrupo}"]:checked`
    );
    if (!seleccionado) {
      return porDefecto;
    }
    return permitidos.includes(seleccionado.value)
      ? seleccionado.value
      : porDefecto;
  }

  /**
   * Muestra u oculta el campo de dirección según el tipo de entrega.
   */
  function actualizarTipoEntregaUI() {
    const entrega = obtenerValorRadio(
      'entrega',
      TIPOS_ENTREGA_VALIDOS,
      'domicilio'
    );
    const esDomicilio = entrega === 'domicilio';

    dom.addressFieldGroup.hidden = !esDomicilio;
    dom.customerAddress.required = esDomicilio;
    dom.pickupInfoBox.hidden = esDomicilio;

    if (!esDomicilio) {
      dom.customerAddress.classList.remove('is-invalid');
      dom.customerAddress.removeAttribute('aria-invalid');
      dom.errorAddress.hidden = true;
      dom.errorAddress.textContent = '';
      dom.checkoutShippingSummary.textContent =
        'Envío: Sin costo (recoger en Col. Los Pinos)';
    } else {
      dom.checkoutShippingSummary.textContent = `Envío: ${CONFIG.envioTexto}`;
    }
  }

  /**
   * Cambia el panel lateral a la vista del carrito.
   */
  function mostrarVistaCarrito() {
    estado.vistaDrawer = 'carrito';
    dom.cartDrawerTitle.textContent = 'Tu Carrito';
    dom.cartView.hidden = false;
    dom.checkoutView.hidden = true;
    dom.whatsappFallback.hidden = true;
    limpiarErroresFormulario();
  }

  /**
   * Cambia el panel lateral al formulario de pedido por WhatsApp.
   */
  function mostrarVistaCheckout() {
    if (estado.carrito.length === 0) {
      mostrarToast('Agrega al menos un corte antes de continuar con tu pedido.');
      return;
    }

    estado.vistaDrawer = 'checkout';
    dom.cartDrawerTitle.textContent = 'Finalizar Pedido';
    dom.cartView.hidden = true;
    dom.checkoutView.hidden = false;
    dom.whatsappFallback.hidden = true;
    limpiarErroresFormulario();
    actualizarTipoEntregaUI();
    renderizarCarrito();
    dom.customerName.focus();
  }

  /**
   * Abre el panel lateral del carrito con manejo accesible de foco.
   */
  function abrirCarrito() {
    mostrarVistaCarrito();
    dom.cartBackdrop.hidden = false;
    dom.cartDrawer.hidden = false;
    dom.openCartBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('has-drawer-open');
    dom.closeCartBtn.focus();
  }

  /**
   * Cierra el panel lateral del carrito y restaura el foco.
   */
  function cerrarCarrito() {
    if (dom.cartDrawer.hidden) {
      return;
    }
    cancelarConfirmacionVaciar();
    dom.cartBackdrop.hidden = true;
    dom.cartDrawer.hidden = true;
    dom.openCartBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('has-drawer-open');
    mostrarVistaCarrito();
    dom.openCartBtn.focus();
  }

  /**
   * Valida carrito no vacío y campos obligatorios del formulario de pedido.
   */
  function validarFormularioPedido() {
    limpiarErroresFormulario();

    if (estado.carrito.length === 0) {
      dom.checkoutFormError.textContent =
        'Tu carrito está vacío. Agrega al menos un corte para enviar el pedido.';
      dom.checkoutFormError.hidden = false;
      return null;
    }

    const nombre = dom.customerName.value.trim();
    const telefonoBruto = dom.customerPhone.value.trim();
    const telefonoDigitos = telefonoBruto.replace(/\D/g, '');
    const entrega = obtenerValorRadio(
      'entrega',
      TIPOS_ENTREGA_VALIDOS,
      'domicilio'
    );
    const direccion = dom.customerAddress.value.trim();
    const pago = obtenerValorRadio('pago', METODOS_PAGO_VALIDOS, 'efectivo');
    const notas = dom.orderNotes.value.trim().slice(0, 250);

    let primerCampoInvalido = null;

    if (nombre.length < 2 || nombre.length > 80) {
      marcarErrorCampo(
        dom.customerName,
        dom.errorName,
        'Ingresa tu nombre completo (mínimo 2 caracteres).'
      );
      primerCampoInvalido = primerCampoInvalido || dom.customerName;
    }

    if (telefonoDigitos.length < 10 || telefonoDigitos.length > 15) {
      marcarErrorCampo(
        dom.customerPhone,
        dom.errorPhone,
        'Ingresa un número de teléfono válido (10 a 15 dígitos).'
      );
      primerCampoInvalido = primerCampoInvalido || dom.customerPhone;
    }

    if (entrega === 'domicilio' && (direccion.length < 8 || direccion.length > 220)) {
      marcarErrorCampo(
        dom.customerAddress,
        dom.errorAddress,
        'Ingresa tu dirección completa (calle, número y colonia).'
      );
      primerCampoInvalido = primerCampoInvalido || dom.customerAddress;
    }

    if (primerCampoInvalido) {
      dom.checkoutFormError.textContent =
        'Revisa los campos marcados antes de enviar tu pedido.';
      dom.checkoutFormError.hidden = false;
      primerCampoInvalido.focus();
      return null;
    }

    return {
      nombre,
      telefono: telefonoBruto,
      entrega,
      direccion,
      pago,
      notas
    };
  }

  /**
   * Construye el mensaje de texto ordenado y visual para enviar por WhatsApp.
   */
  function construirMensajeWhatsApp(datos) {
    const { subtotal } = calcularTotalesCarrito();
    const metodoPagoTexto =
      datos.pago === 'transferencia' ? '🏦 Transferencia' : '💵 Efectivo';

    const lineas = [
      `🔥 *NUEVO PEDIDO — ${CONFIG.nombre}* 🔥`,
      '━━━━━━━━━━━━━━━━━━',
      `👤 *Cliente:* ${datos.nombre}`,
      `📞 *Teléfono:* ${datos.telefono}`,
      datos.entrega === 'recoger'
        ? `📍 *Entrega:* Recoger en ${CONFIG.puntoRecoleccion}`
        : '🚚 *Entrega:* A domicilio',
      ...(datos.entrega === 'domicilio'
        ? [`🏠 *Dirección:* ${datos.direccion}`]
        : []),
      `💳 *Método de pago:* ${metodoPagoTexto}`,
      '━━━━━━━━━━━━━━━━━━',
      '🥩 *DETALLE DEL PEDIDO:*'
    ];

    estado.carrito.forEach((item) => {
      const subtotalLinea = formatearPrecioMXN(
        item.precioUnitario * item.cantidad
      );
      lineas.push(
        `▪️ *${item.cantidad}x* ${item.nombre} _(${item.apartadoLabel} · ${item.presentacionEtiqueta})_ — *${subtotalLinea} ${CONFIG.moneda}*`
      );
    });

    lineas.push('');
    lineas.push('💰 *RESUMEN:*');
    lineas.push(`• Subtotal cortes: ${formatearPrecioMXN(subtotal)} ${CONFIG.moneda}`);
    lineas.push(
      datos.entrega === 'recoger'
        ? '• 📍 Envío: Sin costo (recoger)'
        : `• 🚚 Envío: ${CONFIG.envioTexto}`
    );
    lineas.push(
      `• 🔥 *Total cortes: ${formatearPrecioMXN(subtotal)} ${CONFIG.moneda}*`
    );

    if (datos.notas) {
      lineas.push('');
      lineas.push(`📝 *Notas:* ${datos.notas}`);
    }

    lineas.push('');
    lineas.push('¡Gracias por tu preferencia! 🙌');

    return lineas.join('\n');
  }

  /**
   * Maneja el envío del formulario y abre wa.me con el pedido codificado.
   */
  function manejarEnvioWhatsApp(evento) {
    evento.preventDefault();

    const datosValidados = validarFormularioPedido();
    if (!datosValidados) {
      return;
    }

    const numeroWhatsApp = String(CONFIG.whatsapp || '').replace(/\D/g, '');
    if (!/^\d{10,15}$/.test(numeroWhatsApp)) {
      dom.checkoutFormError.textContent =
        'El número de WhatsApp del negocio no tiene un formato válido.';
      dom.checkoutFormError.hidden = false;
      return;
    }

    const mensaje = construirMensajeWhatsApp(datosValidados);
    estado.ultimoMensajeWhatsApp = mensaje;
    // Se usa api.whatsapp.com/send directo para evitar que la redirección de wa.me corrompa emojis UTF-8
    const urlWhatsApp = `https://api.whatsapp.com/send?phone=${numeroWhatsApp}&text=${encodeURIComponent(mensaje)}`;

    dom.whatsappFallbackLink.setAttribute('href', urlWhatsApp);
    dom.whatsappFallback.hidden = false;

    window.open(urlWhatsApp, '_blank', 'noopener,noreferrer');
    mostrarToast('Pedido listo. Abriendo WhatsApp...');
  }

  /**
   * Copia el mensaje generado al portapapeles como respaldo adicional.
   */
  function copiarMensajeWhatsApp() {
    if (!estado.ultimoMensajeWhatsApp || !navigator.clipboard) {
      return;
    }
    navigator.clipboard.writeText(estado.ultimoMensajeWhatsApp).then(
      () => mostrarToast('Mensaje copiado con emojis listo para pegar en WhatsApp'),
      () => mostrarToast('No se pudo copiar automáticamente; usa el botón Abrir en WhatsApp')
    );
  }

  /**
   * Construye las opciones de filtro basadas en los apartados definidos.
   */
  function obtenerOpcionesFiltro() {
    const opciones = [{ id: 'todos', etiqueta: 'Todos' }];
    APARTADOS.forEach((apartado) => {
      opciones.push({ id: apartado.id, etiqueta: apartado.filtroLabel });
    });

    if (CATALOGO.some((producto) => Boolean(producto.oferta))) {
      opciones.push({ id: 'ofertas', etiqueta: 'Ofertas' });
    }
    return opciones;
  }

  /**
   * Filtra productos según el apartado/oferta seleccionado y el término de búsqueda.
   */
  function obtenerProductosFiltrados() {
    const termino = normalizarTexto(estado.busqueda);

    return CATALOGO.filter((producto) => {
      const coincideFiltro =
        estado.filtroActivo === 'todos' ||
        (estado.filtroActivo === 'ofertas' && Boolean(producto.oferta)) ||
        producto.apartado === estado.filtroActivo;

      if (!coincideFiltro) {
        return false;
      }

      if (!termino) {
        return true;
      }

      const textoBusqueda = normalizarTexto(
        `${producto.nombre} ${producto.descripcion} ${producto.categoria} ${producto.etiqueta || ''}`
      );
      return textoBusqueda.includes(termino);
    });
  }

  /**
   * Renderiza los botones de filtro por apartado.
   */
  function renderizarFiltros() {
    const opciones = obtenerOpcionesFiltro();
    const fragmento = document.createDocumentFragment();

    opciones.forEach((opcion) => {
      const boton = document.createElement('button');
      const activo = estado.filtroActivo === opcion.id;

      boton.type = 'button';
      boton.className = activo ? 'filter-pill is-active' : 'filter-pill';
      boton.textContent = opcion.etiqueta;
      boton.setAttribute('aria-pressed', String(activo));

      boton.addEventListener('click', () => {
        estado.filtroActivo = opcion.id;
        renderizarFiltros();
        renderizarCatalogo();
      });

      fragmento.appendChild(boton);
    });

    dom.apartadoFilters.replaceChildren(fragmento);
  }

  /**
   * Construye una tarjeta de producto de forma segura.
   */
  function crearTarjetaProducto(producto, nombreApartado) {
    const indiceActual = estado.presentacionPorProducto[producto.id] ?? 0;
    const presentacionActual =
      producto.presentaciones[indiceActual] || producto.presentaciones[0];

    const tarjeta = document.createElement('article');
    tarjeta.className = 'product-card';

    const media = document.createElement('div');
    media.className = 'card-media';

    const imagen = document.createElement('img');
    imagen.className = 'card-image';
    imagen.src = producto.imagen;
    imagen.alt = `${producto.nombre} (${nombreApartado})`;
    imagen.loading = 'lazy';
    media.appendChild(imagen);

    if (producto.oferta) {
      const insigniaOferta = document.createElement('span');
      insigniaOferta.className = 'badge-offer';
      insigniaOferta.textContent = 'OFERTA';
      media.appendChild(insigniaOferta);
    }

    const insigniaEtiqueta = document.createElement('span');
    insigniaEtiqueta.className = 'badge-category';
    insigniaEtiqueta.textContent = producto.etiqueta || producto.categoria;
    media.appendChild(insigniaEtiqueta);

    tarjeta.appendChild(media);

    const cuerpo = document.createElement('div');
    cuerpo.className = 'card-body';

    const info = document.createElement('div');
    const titulo = document.createElement('h4');
    titulo.className = 'card-title';
    titulo.textContent = producto.nombre;

    const descripcion = document.createElement('p');
    descripcion.className = 'card-desc';
    descripcion.textContent = producto.descripcion;

    info.appendChild(titulo);
    info.appendChild(descripcion);
    cuerpo.appendChild(info);

    const grupoPresentacion = document.createElement('div');
    grupoPresentacion.className = 'presentation-group';

    const etiquetaPresentacion = document.createElement('span');
    etiquetaPresentacion.className = 'presentation-label';
    etiquetaPresentacion.textContent = 'Presentación';

    const listaOpciones = document.createElement('div');
    listaOpciones.className = 'presentation-options';
    listaOpciones.setAttribute('role', 'group');
    listaOpciones.setAttribute('aria-label', `Presentación de ${producto.nombre}`);

    const valorPrecio = document.createElement('span');
    valorPrecio.className = 'price-value';
    valorPrecio.textContent = formatearPrecioMXN(presentacionActual.precio);

    const botonesPresentacion = [];

    producto.presentaciones.forEach((presentacion, indice) => {
      const botonPres = document.createElement('button');
      const seleccionado = indice === indiceActual;

      botonPres.type = 'button';
      botonPres.className = seleccionado
        ? 'presentation-btn is-selected'
        : 'presentation-btn';
      botonPres.textContent = presentacion.etiqueta;
      botonPres.setAttribute('aria-pressed', String(seleccionado));

      botonPres.addEventListener('click', () => {
        estado.presentacionPorProducto[producto.id] = indice;

        botonesPresentacion.forEach((btn, idxBtn) => {
          const esActual = idxBtn === indice;
          btn.classList.toggle('is-selected', esActual);
          btn.setAttribute('aria-pressed', String(esActual));
        });

        valorPrecio.textContent = formatearPrecioMXN(presentacion.precio);
      });

      botonesPresentacion.push(botonPres);
      listaOpciones.appendChild(botonPres);
    });

    grupoPresentacion.appendChild(etiquetaPresentacion);
    grupoPresentacion.appendChild(listaOpciones);
    cuerpo.appendChild(grupoPresentacion);

    const pie = document.createElement('div');
    pie.className = 'card-footer';

    const bloquePrecio = document.createElement('div');
    bloquePrecio.className = 'price-block';

    const etiquetaMoneda = document.createElement('span');
    etiquetaMoneda.className = 'price-currency';
    etiquetaMoneda.textContent = CONFIG.moneda;

    bloquePrecio.appendChild(valorPrecio);
    bloquePrecio.appendChild(etiquetaMoneda);

    const botonAgregar = document.createElement('button');
    botonAgregar.type = 'button';
    botonAgregar.className = 'btn-add';
    botonAgregar.textContent = 'Agregar';

    botonAgregar.addEventListener('click', () => {
      const idxElegido = estado.presentacionPorProducto[producto.id] ?? 0;
      const presElegida = producto.presentaciones[idxElegido] || producto.presentaciones[0];

      agregarAlCarrito(producto, presElegida);

      botonAgregar.classList.add('is-added');
      botonAgregar.textContent = 'Agregado ✓';

      window.setTimeout(() => {
        botonAgregar.classList.remove('is-added');
        botonAgregar.textContent = 'Agregar';
      }, 950);
    });

    pie.appendChild(bloquePrecio);
    pie.appendChild(botonAgregar);
    cuerpo.appendChild(pie);

    tarjeta.appendChild(cuerpo);
    return tarjeta;
  }

  /**
   * Renderiza los apartados con sus productos filtrados.
   */
  function renderizarCatalogo() {
    const filtrados = obtenerProductosFiltrados();
    const total = CATALOGO.length;

    dom.resultsCount.textContent =
      filtrados.length === total
        ? `Mostrando ${total} opciones en ${APARTADOS.length} apartados`
        : `Mostrando ${filtrados.length} de ${total} opciones`;

    if (filtrados.length === 0) {
      dom.catalogSections.replaceChildren();
      dom.emptyState.hidden = false;
      return;
    }

    dom.emptyState.hidden = true;
    const fragmento = document.createDocumentFragment();

    APARTADOS.forEach((apartado) => {
      const productosDelApartado = filtrados.filter(
        (producto) => producto.apartado === apartado.id
      );

      if (productosDelApartado.length === 0) {
        return;
      }

      const seccion = document.createElement('section');
      seccion.className = 'apartado-block';
      seccion.setAttribute('aria-labelledby', `titulo-${apartado.id}`);

      const cabecera = document.createElement('div');
      cabecera.className = 'apartado-header';

      const filaSuperior = document.createElement('div');
      filaSuperior.className = 'apartado-top-row';

      const titulo = document.createElement('h3');
      titulo.id = `titulo-${apartado.id}`;
      titulo.className = 'apartado-title';
      titulo.textContent = apartado.titulo;

      const insignia = document.createElement('span');
      insignia.className = 'apartado-badge';
      insignia.textContent = apartado.insignia;

      filaSuperior.appendChild(titulo);
      filaSuperior.appendChild(insignia);

      const desc = document.createElement('p');
      desc.className = 'apartado-desc';
      desc.textContent = apartado.disponibilidad;

      cabecera.appendChild(filaSuperior);
      cabecera.appendChild(desc);
      seccion.appendChild(cabecera);

      const grid = document.createElement('div');
      grid.className = 'catalog-grid';

      productosDelApartado.forEach((producto) => {
        grid.appendChild(crearTarjetaProducto(producto, apartado.filtroLabel));
      });

      seccion.appendChild(grid);
      fragmento.appendChild(seccion);
    });

    dom.catalogSections.replaceChildren(fragmento);
  }

  /**
   * Restablece búsqueda y filtro de apartado.
   */
  function restablecerFiltros() {
    estado.busqueda = '';
    estado.filtroActivo = 'todos';
    dom.searchInput.value = '';
    dom.clearSearchBtn.hidden = true;
    renderizarFiltros();
    renderizarCatalogo();
  }

  /**
   * Inicializa eventos, carrito persistido y primer renderizado.
   */
  function iniciar() {
    dom.brandName.textContent = CONFIG.nombre;
    dom.headerPhone.textContent = CONFIG.telefonoVisible;
    dom.footerBrand.textContent = `${CONFIG.nombre} · ${CONFIG.direccion}`;
    dom.pickupLocationText.textContent = CONFIG.puntoRecoleccion;

    estado.carrito = cargarCarrito();

    dom.searchInput.addEventListener('input', (evento) => {
      estado.busqueda = evento.target.value;
      dom.clearSearchBtn.hidden = estado.busqueda.trim().length === 0;
      renderizarCatalogo();
    });

    dom.clearSearchBtn.addEventListener('click', () => {
      estado.busqueda = '';
      dom.searchInput.value = '';
      dom.clearSearchBtn.hidden = true;
      dom.searchInput.focus();
      renderizarCatalogo();
    });

    dom.resetFiltersBtn.addEventListener('click', restablecerFiltros);

    // Eventos del carrito (Fase 2)
    dom.openCartBtn.addEventListener('click', abrirCarrito);
    dom.closeCartBtn.addEventListener('click', cerrarCarrito);
    dom.cartBackdrop.addEventListener('click', cerrarCarrito);
    dom.cartExploreBtn.addEventListener('click', cerrarCarrito);
    dom.clearCartBtn.addEventListener('click', manejarVaciarCarrito);

    // Eventos del pedido por WhatsApp (Fase 3)
    dom.goToCheckoutBtn.addEventListener('click', mostrarVistaCheckout);
    dom.backToCartBtn.addEventListener('click', mostrarVistaCarrito);
    dom.checkoutForm.addEventListener('change', (evento) => {
      if (evento.target && evento.target.name === 'entrega') {
        actualizarTipoEntregaUI();
      }
    });
    dom.checkoutForm.addEventListener('submit', manejarEnvioWhatsApp);
    dom.copyWhatsappMsgBtn.addEventListener('click', copiarMensajeWhatsApp);

    document.addEventListener('keydown', (evento) => {
      if (evento.key === 'Escape' && !dom.cartDrawer.hidden) {
        cerrarCarrito();
      }
    });

    renderizarFiltros();
    renderizarCatalogo();
    renderizarCarrito();
  }

  document.addEventListener('DOMContentLoaded', iniciar);
})();
