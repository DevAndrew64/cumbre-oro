const img = (id: string, w = 1600) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

/**
 * Número de demostración. Configura NEXT_PUBLIC_WHATSAPP_NUMBER en Vercel
 * para recibir los pedidos en el número real del negocio.
 */
export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "573001234567";

/** Precio por persona del Ritual Omakase del Café (COP) */
export const OMAKASE_PRICE = 68000;
/** Tarifa de domicilio en Salento y alrededores (COP) */
export const DELIVERY_FEE = 6000;

export const site = {
  name: "Cumbre & Oro",
  tagline: "Reserve Coffee Lab",
  phoneDisplay: "+57 300 123 4567",
  phoneHref: "tel:+573001234567",
  email: "hola@cumbreyoro.co",
  address: "Calle Real 6-21, Salento, Quindío",
  addressNote: "Frente al mirador del Valle de Cocora",
  hours: [
    { days: "Lunes a jueves", time: "7:00 – 19:00" },
    { days: "Viernes y sábado", time: "7:00 – 22:00" },
    { days: "Domingo y festivos", time: "8:00 – 18:00" },
  ],
  social: [
    { name: "Instagram", href: "https://instagram.com/", handle: "@cumbreyoro" },
    { name: "TikTok", href: "https://tiktok.com/", handle: "@cumbreyoro.lab" },
    { name: "Facebook", href: "https://facebook.com/", handle: "Cumbre & Oro" },
  ],
} as const;

export const images = {
  hero: { src: img("1545665225-b23b99e4d45e", 2000), alt: "Café filtrado goteando en una jarra de vidrio con vapor sobre fondo oscuro" },
  origin: { src: img("1524350876685-274059332603"), alt: "Saco de fique lleno de granos de café tostado" },
  beans: { src: img("1447933601403-0c6688de566e"), alt: "Granos de café tostado vistos de cerca" },
  omakase: { src: img("1498804103079-a6351b050096"), alt: "Bandeja redonda con ocho tazas de café de distintos tonos para una cata" },
} as const;

export const gallery = [
  { src: img("1554118811-1e0d58224f24"), alt: "Salón del café con plantas, luz natural y sillas de mimbre", caption: "El salón de las plantas", span: "md:col-span-2 md:row-span-2" },
  { src: img("1516743619420-154b70a65fea"), alt: "Barista vertiendo leche texturizada para dibujar arte latte", caption: "Arte latte en barra", span: "" },
  { src: img("1511920170033-f8396924c348"), alt: "Portafiltros con café molido, granos y un capuchino vistos desde arriba", caption: "Mise en place de espresso", span: "" },
  { src: img("1453614512568-c4024d13c247"), alt: "Barra de café con molinos, lámparas colgantes y repisas de madera", caption: "Barra de filtrados", span: "md:col-span-2" },
  { src: img("1509042239860-f550ce710b93"), alt: "Cuatro capuchinos con arte latte entre macetas de plantas", caption: "Ronda de la mañana", span: "md:col-span-4" },
] as const;

export const testimonials = [
  {
    quote:
      "Pedimos el Ritual Omakase sin saber qué esperar. El Geisha servido a tres temperaturas distintas me cambió la idea de lo que puede ser una taza de café.",
    name: "Valentina R.",
    role: "Visitante desde Medellín",
  },
  {
    quote:
      "Ver la tostadora trabajando mientras te explican la curva es otra cosa. Me llevé el Pink Bourbon y en casa la receta funcionó tal cual.",
    name: "Andrés M.",
    role: "Barista aficionado",
  },
  {
    quote:
      "Vinimos por el paisaje de Cocora y nos quedamos la tarde entera. El Maragogipe sabe a vino tinto, de verdad.",
    name: "Laura y Tomás",
    role: "Viajeros, Bogotá",
  },
] as const;

export const navLinks = [
  { id: "nosotros", label: "Origen" },
  { id: "laboratorio", label: "Tostión" },
  { id: "coleccion", label: "Colección" },
  { id: "ritual", label: "Ritual" },
  { id: "galeria", label: "Galería" },
  { id: "contacto", label: "Contacto" },
] as const;
