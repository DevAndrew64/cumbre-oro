export type ProcessFamily = "Lavado" | "Honey" | "Natural";
export type BrewMethod = "V60" | "Chemex" | "Espresso";

export interface Recipe {
  method: BrewMethod;
  /** Dosis de café en gramos */
  dose: number;
  /** Agua total (o bebida en taza para espresso) en gramos */
  water: number;
  /** Temperatura del agua en °C */
  temperature: number;
  /** Tiempo total de extracción, formato legible */
  time: string;
  grind: string;
  steps: string[];
}

export interface Varietal {
  id: string;
  name: string;
  farm: string;
  municipality: string;
  department: string;
  notes: [string, string, string];
  process: string;
  family: ProcessFamily;
  sca: number;
  altitude: number;
  /** Precio por taza de autor en COP */
  price: number;
  image: string;
  imageAlt: string;
  story: string;
  recipe: Recipe;
}

const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=75`;

export const varietals: Varietal[] = [
  {
    id: "geisha-el-paraiso",
    name: "Geisha",
    farm: "Finca El Paraíso",
    municipality: "Acevedo",
    department: "Huila",
    notes: ["Jazmín", "Bergamota", "Miel de azahar"],
    process: "Lavado",
    family: "Lavado",
    sca: 91.2,
    altitude: 1950,
    price: 32000,
    image: unsplash("1521302080334-4bebac2763a6"),
    imageAlt: "Taza de vidrio con café filtrado proyectando una sombra ámbar sobre una mesa blanca",
    story: "Un lote de 40 kilos al año. Floral como un té blanco, con una acidez que recuerda a la bergamota.",
    recipe: {
      method: "V60",
      dose: 15,
      water: 250,
      temperature: 93,
      time: "2:45",
      grind: "Media-fina, como sal de mesa",
      steps: [
        "Preinfusión con 45 g de agua durante 40 s.",
        "Vierte en espiral hasta 150 g a los 1:10.",
        "Completa 250 g a los 1:45 y deja drenar.",
      ],
    },
  },
  {
    id: "pink-bourbon-palestina",
    name: "Pink Bourbon",
    farm: "Finca La Esperanza",
    municipality: "Palestina",
    department: "Huila",
    notes: ["Toronja rosada", "Panela orgánica", "Flor de hibisco"],
    process: "Lavado",
    family: "Lavado",
    sca: 89.8,
    altitude: 1820,
    price: 24000,
    image: unsplash("1514432324607-a09d9b4aefdd"),
    imageAlt: "Taza blanca de café negro vista desde arriba sobre madera cálida",
    story: "Mutación natural del bourbon rojo y amarillo. Dulzor de panela y un final cítrico que pide otro sorbo.",
    recipe: {
      method: "V60",
      dose: 16,
      water: 260,
      temperature: 92,
      time: "2:50",
      grind: "Media-fina",
      steps: [
        "Preinfusión con 50 g durante 35 s.",
        "Tres vertidos de 70 g cada 30 s.",
        "Remueve suavemente el cono y deja drenar.",
      ],
    },
  },
  {
    id: "tabi-honey-salento",
    name: "Tabi Honey",
    farm: "Finca Monteverde",
    municipality: "Salento",
    department: "Quindío",
    notes: ["Durazno maduro", "Caramelo tostado", "Cuerpo sedoso"],
    process: "Red Honey",
    family: "Honey",
    sca: 89.0,
    altitude: 1780,
    price: 19000,
    image: unsplash("1572442388796-11668a67e53d"),
    imageAlt: "Capuchino con arte latte en forma de hoja servido en taza blanca sobre fondo oscuro",
    story: "Secado con su mucílago rojo durante 18 días en camas africanas. Cuerpo redondo, dulzor de fruta de hueso.",
    recipe: {
      method: "Chemex",
      dose: 30,
      water: 480,
      temperature: 94,
      time: "4:00",
      grind: "Media-gruesa, como azúcar morena",
      steps: [
        "Enjuaga el filtro y descarta el agua.",
        "Preinfusión con 80 g durante 45 s.",
        "Vierte por pulsos hasta 480 g a los 2:30.",
      ],
    },
  },
  {
    id: "caturra-chiroso-urrao",
    name: "Caturra Chiroso",
    farm: "Finca El Mirador",
    municipality: "Urrao",
    department: "Antioquia",
    notes: ["Mandarina dulce", "Caña de azúcar", "Final limpio"],
    process: "Semi-lavado",
    family: "Lavado",
    sca: 90.1,
    altitude: 2150,
    price: 22000,
    image: unsplash("1442512595331-e89e73853f31"),
    imageAlt: "Barista vertiendo agua caliente desde una tetera de cuello de cisne sobre un filtro de café",
    story: "Grano alargado de las montañas de Urrao, el lote más alto de la casa. Cítrico, limpio y luminoso.",
    recipe: {
      method: "V60",
      dose: 15,
      water: 240,
      temperature: 93,
      time: "2:40",
      grind: "Media-fina",
      steps: [
        "Preinfusión con 40 g durante 40 s.",
        "Vierte continuo hasta 240 g a los 1:30.",
        "Deja drenar en cama plana.",
      ],
    },
  },
  {
    id: "castillo-sierra-nevada",
    name: "Castillo de Altura",
    farm: "Reserva Kankuama",
    municipality: "Pueblo Bello",
    department: "Magdalena",
    notes: ["Cacao al 75%", "Nuez moscada", "Avellana"],
    process: "Lavado",
    family: "Lavado",
    sca: 88.5,
    altitude: 1700,
    price: 14000,
    image: unsplash("1610889556528-9a770e32642f"),
    imageAlt: "Espresso con crema dorada en vaso de vidrio sobre plato metálico",
    story: "Cultivado bajo sombra en la Sierra Nevada. Nuestro espresso de la casa: denso, chocolatoso y amable.",
    recipe: {
      method: "Espresso",
      dose: 18,
      water: 38,
      temperature: 93,
      time: "0:28",
      grind: "Fina, para espresso",
      steps: [
        "Distribuye y compacta de forma nivelada.",
        "Extrae 38 g en taza entre 26 y 30 s.",
        "Sirve de inmediato, sin azúcar primero.",
      ],
    },
  },
  {
    id: "maragogipe-planadas",
    name: "Maragogipe Natural",
    farm: "Finca Los Nogales",
    municipality: "Planadas",
    department: "Tolima",
    notes: ["Frutos rojos", "Vino tinto", "Grano elefante"],
    process: "Natural Anaeróbico",
    family: "Natural",
    sca: 90.4,
    altitude: 2000,
    price: 26000,
    image: unsplash("1587734195503-904fca47e0e9"),
    imageAlt: "Granos de café tostado de gran tamaño dentro de un cuenco blanco",
    story: "El grano elefante: tres veces el tamaño de un caturra. Fermentado 96 horas sin oxígeno, vinoso y profundo.",
    recipe: {
      method: "Chemex",
      dose: 32,
      water: 500,
      temperature: 91,
      time: "4:15",
      grind: "Media-gruesa",
      steps: [
        "Preinfusión con 90 g durante 50 s.",
        "Vierte en tres pulsos lentos hasta 500 g.",
        "Sirve a 65 °C para que abra el vino.",
      ],
    },
  },
];

export const processFilters = ["Todos", "Honey", "Natural", "Lavado"] as const;
export type ProcessFilter = (typeof processFilters)[number];

export const brewMethods: BrewMethod[] = ["V60", "Chemex", "Espresso"];

export const formatCOP = (value: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(value);
