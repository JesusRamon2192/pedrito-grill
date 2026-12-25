/* ==========================================================================
   PedritoGrill - Datos del negocio y catálogo por apartados
   Archivo editable: modifica CONFIG, APARTADOS o CATALOGO sin tocar app.js.
   ========================================================================== */

/**
 * Configuración editable del negocio.
 */
const CONFIG = {
  nombre: 'PedritoGrill',
  eslogan: 'Cortes selectos para tu parrilla en Saltillo',
  whatsapp: '528444428040', // Teléfono oficial de pedidos (844 442 80 40)
  telefonoVisible: '844 442 80 40',
  horario: 'Carne cruda toda la semana · Parrilla Sábado y Domingo sobre pedido',
  direccion: 'Col. Los Pinos, Saltillo, Coahuila, México',
  puntoRecoleccion: 'Col. Los Pinos, Saltillo, Coah. (ubicación exacta por WhatsApp)',
  envioTexto: 'Por confirmar según zona',
  moneda: 'MXN'
};

/**
 * Definición ordenada de los apartados principales del menú.
 */
const APARTADOS = [
  {
    id: 'cruda',
    filtroLabel: 'Carne Cruda',
    titulo: 'Carne Nacional Premium (Cruda)',
    disponibilidad: 'Disponible toda la semana · Ideal para asados, cocina y familia',
    insignia: 'Toda la semana'
  },
  {
    id: 'importacion',
    filtroLabel: 'Importación',
    titulo: 'Cortes de Importación',
    disponibilidad: 'Black Angus · USDA Choice y USDA Prime · 100% Importada',
    insignia: 'Black Angus'
  },
  {
    id: 'parrilla',
    filtroLabel: 'A la Parrilla',
    titulo: 'Cortes a la Parrilla (Asada y Ahumada)',
    disponibilidad: 'Sábado y Domingo sobre pedido · Pesada en crudo · Incluye salsa',
    insignia: 'Sáb y Dom · Sobre pedido'
  }
];

/**
 * Catálogo completo organizado por apartado:
 * - apartado: 'cruda' | 'importacion' | 'parrilla'
 * - categoria: 'Res' | 'Cerdo' | 'Pescado'
 * - etiqueta: badge breve sobre la tarjeta (calidad o preparación)
 * - oferta: true muestra la insignia "OFERTA"
 */
const CATALOGO = [
  /* ------------------------------------------------------------------------
     APARTADO 1: CARNE NACIONAL PREMIUM (CRUDA TODA LA SEMANA)
     ------------------------------------------------------------------------ */
  {
    id: 'cruda-rib-eye',
    apartado: 'cruda',
    nombre: 'Rib Eye',
    categoria: 'Res',
    etiqueta: '100% Nacional',
    descripcion: 'Corte nacional premium de gran marmoleo, listo para tu asador o sartén.',
    imagen: 'assets/img/rib-eye.jpg',
    oferta: false,
    presentaciones: [
      { etiqueta: '1 kg', precio: 380 }
    ]
  },
  {
    id: 'cruda-cabreria',
    apartado: 'cruda',
    nombre: 'Cabrería',
    categoria: 'Res',
    etiqueta: '100% Nacional',
    descripcion: 'Corte norteño tradicional con hueso y filete suave, fresco toda la semana.',
    imagen: 'assets/img/cabreria.jpg',
    oferta: false,
    presentaciones: [
      { etiqueta: '1 kg', precio: 340 }
    ]
  },
  {
    id: 'cruda-t-bone',
    apartado: 'cruda',
    nombre: 'T-Bone',
    categoria: 'Res',
    etiqueta: '100% Nacional',
    descripcion: 'Filete y lomo unidos por el clásico hueso en T, ideal al carbón.',
    imagen: 'assets/img/t-bone.svg',
    oferta: false,
    presentaciones: [
      { etiqueta: '1 kg', precio: 260 }
    ]
  },
  {
    id: 'cruda-new-york',
    apartado: 'cruda',
    nombre: 'New York',
    categoria: 'Res',
    etiqueta: '100% Nacional',
    descripcion: 'Corte firme y jugoso de gran rendimiento para asado familiar.',
    imagen: 'assets/img/new-york.jpg',
    oferta: false,
    presentaciones: [
      { etiqueta: '1 kg', precio: 250 }
    ]
  },
  {
    id: 'cruda-aguja-nortena',
    apartado: 'cruda',
    nombre: 'Aguja Norteña',
    categoria: 'Res',
    etiqueta: '100% Nacional',
    descripcion: 'Clásica de la carne asada en Saltillo, con marmoleo uniforme y sabor intenso.',
    imagen: 'assets/img/aguja-nortena.jpg',
    oferta: false,
    presentaciones: [
      { etiqueta: '1 kg', precio: 298 }
    ]
  },
  {
    id: 'cruda-salmon',
    apartado: 'cruda',
    nombre: 'Salmón',
    categoria: 'Pescado',
    etiqueta: 'Fresco',
    descripcion: 'Filete fresco de salmón listo para plancha, horno o parrilla.',
    imagen: 'assets/img/salmon.jpg',
    oferta: false,
    presentaciones: [
      { etiqueta: '1 kg', precio: 340 }
    ]
  },
  {
    id: 'cruda-arrachera',
    apartado: 'cruda',
    nombre: 'Arrachera',
    categoria: 'Res',
    etiqueta: '100% Nacional',
    descripcion: 'Suave y jugosa para tacos, parrilladas o cocina diaria.',
    imagen: 'assets/img/arrachera.jpg',
    oferta: false,
    presentaciones: [
      { etiqueta: '1 kg', precio: 320 }
    ]
  },
  {
    id: 'cruda-short-rib',
    apartado: 'cruda',
    nombre: 'Short Rib',
    categoria: 'Res',
    etiqueta: '100% Nacional',
    descripcion: 'Costilla cargada de res con hueso, excelente a fuego lento o asador.',
    imagen: 'assets/img/short-rib.svg',
    oferta: false,
    presentaciones: [
      { etiqueta: '1 kg', precio: 260 }
    ]
  },
  {
    id: 'cruda-gaonera-rib-eye',
    apartado: 'cruda',
    nombre: 'Gaonera de Rib Eye',
    categoria: 'Res',
    etiqueta: '100% Nacional',
    descripcion: 'Corte mariposa de Rib Eye suave, ideal para sellar rápido al carbón.',
    imagen: 'assets/img/gaonera.svg',
    oferta: false,
    presentaciones: [
      { etiqueta: '1 kg', precio: 360 }
    ]
  },

  /* ------------------------------------------------------------------------
     APARTADO 2: CORTES DE IMPORTACIÓN (BLACK ANGUS · USDA CHOICE / PRIME)
     ------------------------------------------------------------------------ */
  {
    id: 'imp-rib-eye-choice',
    apartado: 'importacion',
    nombre: 'Rib Eye Black Angus',
    categoria: 'Res',
    etiqueta: 'USDA Choice',
    descripcion: 'Carne seleccionada 100% importada Black Angus USDA Choice de marmoleo superior.',
    imagen: 'assets/img/rib-eye.jpg',
    oferta: true,
    presentaciones: [
      { etiqueta: '1 kg', precio: 795 }
    ]
  },
  {
    id: 'imp-new-york-choice',
    apartado: 'importacion',
    nombre: 'New York Black Angus',
    categoria: 'Res',
    etiqueta: 'USDA Choice',
    descripcion: 'Corte importado Black Angus USDA Choice con textura firme y jugosidad inigualable.',
    imagen: 'assets/img/new-york.jpg',
    oferta: true,
    presentaciones: [
      { etiqueta: '1 kg', precio: 480 }
    ]
  },
  {
    id: 'imp-top-sirloin-choice',
    apartado: 'importacion',
    nombre: 'Top Sirloin Black Angus',
    categoria: 'Res',
    etiqueta: 'USDA Choice',
    descripcion: 'Corte importado magro y tierno Black Angus USDA Choice, perfecto para la parrilla.',
    imagen: 'assets/img/top-sirloin.svg',
    oferta: true,
    presentaciones: [
      { etiqueta: '1 kg', precio: 350 }
    ]
  },
  {
    id: 'imp-new-york-prime',
    apartado: 'importacion',
    nombre: 'New York Black Angus Prime',
    categoria: 'Res',
    etiqueta: 'USDA Prime',
    descripcion: 'Grado máximo USDA Prime importado con marmoleo excepcional y sabor superior.',
    imagen: 'assets/img/new-york.jpg',
    oferta: true,
    presentaciones: [
      { etiqueta: '1 kg', precio: 585 }
    ]
  },
  {
    id: 'imp-costilla-country-choice',
    apartado: 'importacion',
    nombre: 'Costilla Country sin hueso',
    categoria: 'Res',
    etiqueta: 'USDA Choice',
    descripcion: 'Tiras sin hueso Black Angus USDA Choice con grasa infiltrada ideal para asar.',
    imagen: 'assets/img/costilla-country.svg',
    oferta: true,
    presentaciones: [
      { etiqueta: '1 kg', precio: 385 }
    ]
  },
  {
    id: 'imp-aguja-choice',
    apartado: 'importacion',
    nombre: 'Aguja sin hueso Black Angus',
    categoria: 'Res',
    etiqueta: 'USDA Choice',
    descripcion: 'Aguja importada sin hueso Black Angus USDA Choice, extra suave y jugosa.',
    imagen: 'assets/img/aguja-nortena.jpg',
    oferta: true,
    presentaciones: [
      { etiqueta: '1 kg', precio: 465 }
    ]
  },

  /* ------------------------------------------------------------------------
     APARTADO 3: CORTES A LA PARRILLA (SÁBADO Y DOMINGO · SOBRE PEDIDO)
     ------------------------------------------------------------------------ */
  {
    id: 'parrilla-rib-eye',
    apartado: 'parrilla',
    nombre: 'Rib Eye sin hueso',
    categoria: 'Res',
    etiqueta: 'A la parrilla',
    descripcion: 'Asado y ahumado al carbón (pesada en crudo). Incluye salsa, lista para disfrutar.',
    imagen: 'assets/img/rib-eye.jpg',
    oferta: false,
    presentaciones: [
      { etiqueta: '1 kg', precio: 595 },
      { etiqueta: '1/2 kg', precio: 340 }
    ]
  },
  {
    id: 'parrilla-cabreria',
    apartado: 'parrilla',
    nombre: 'Cabrería',
    categoria: 'Res',
    etiqueta: 'A la parrilla',
    descripcion: 'Asada a las brasas con sellado norteño (pesada en crudo). Incluye salsa.',
    imagen: 'assets/img/cabreria.jpg',
    oferta: false,
    presentaciones: [
      { etiqueta: '1 kg', precio: 595 },
      { etiqueta: '1/2 kg', precio: 340 }
    ]
  },
  {
    id: 'parrilla-t-bone',
    apartado: 'parrilla',
    nombre: 'T-Bone',
    categoria: 'Res',
    etiqueta: 'A la parrilla',
    descripcion: 'Corte T-Bone asado y ahumado a la parrilla (pesada en crudo). Incluye salsa.',
    imagen: 'assets/img/t-bone.svg',
    oferta: true,
    presentaciones: [
      { etiqueta: '1 kg', precio: 395 },
      { etiqueta: '1/2 kg', precio: 265 }
    ]
  },
  {
    id: 'parrilla-new-york',
    apartado: 'parrilla',
    nombre: 'New York',
    categoria: 'Res',
    etiqueta: 'A la parrilla',
    descripcion: 'Asado al término ideal sobre brasas (pesada en crudo). Incluye salsa.',
    imagen: 'assets/img/new-york.jpg',
    oferta: false,
    presentaciones: [
      { etiqueta: '1 kg', precio: 440 },
      { etiqueta: '1/2 kg', precio: 250 }
    ]
  },
  {
    id: 'parrilla-arrachera',
    apartado: 'parrilla',
    nombre: 'Arrachera marinada',
    categoria: 'Res',
    etiqueta: 'A la parrilla',
    descripcion: 'Marinada de la casa y asada al carbón (pesada en crudo). Incluye salsa.',
    imagen: 'assets/img/arrachera.jpg',
    oferta: false,
    presentaciones: [
      { etiqueta: '1 kg', precio: 550 },
      { etiqueta: '1/2 kg', precio: 320 }
    ]
  },
  {
    id: 'parrilla-matambre',
    apartado: 'parrilla',
    nombre: 'Matambre de cerdo',
    categoria: 'Cerdo',
    etiqueta: 'A la parrilla',
    descripcion: 'Matambre de cerdo dorado a la parrilla y ahumado (pesada en crudo). Incluye salsa.',
    imagen: 'assets/img/matambre-cerdo.jpg',
    oferta: false,
    presentaciones: [
      { etiqueta: '800 g', precio: 250 }
    ]
  },
  {
    id: 'parrilla-salmon',
    apartado: 'parrilla',
    nombre: 'Salmón',
    categoria: 'Pescado',
    etiqueta: 'A la parrilla',
    descripcion: 'Postas de salmón selladas a la parrilla con toque ahumado (pesada en crudo). Incluye salsa.',
    imagen: 'assets/img/salmon.jpg',
    oferta: false,
    presentaciones: [
      { etiqueta: '1 kg', precio: 645 },
      { etiqueta: '1/2 kg', precio: 345 }
    ]
  },
  {
    id: 'parrilla-aguja-nortena',
    apartado: 'parrilla',
    nombre: 'Aguja norteña',
    categoria: 'Res',
    etiqueta: 'A la parrilla',
    descripcion: 'Aguja norteña jugosa asada al carbón (pesada en crudo). Incluye salsa.',
    imagen: 'assets/img/aguja-nortena.jpg',
    oferta: true,
    presentaciones: [
      { etiqueta: '1 kg', precio: 495 },
      { etiqueta: '1/2 kg', precio: 310 }
    ]
  }
];
