# Cumbre & Oro — Reserve Coffee Lab

Landing page inmersiva para una cafetería de especialidad colombiana de autor (Salento, Quindío). Este proyecto responde al **Taller ADSO — Landing Page con IA**: cubre todas las secciones obligatorias del reto y las lleva a una experiencia con WebGL, coreografía de scroll y un constructor de pedidos por WhatsApp. Es un sitio estático, sin base de datos, desplegable en Vercel.

> El negocio, los datos de contacto, el número de WhatsApp y los testimonios son **de demostración**.

---

## Stack

| Capa | Tecnología | Uso en el proyecto |
| --- | --- | --- |
| Framework | **Next.js 16 (App Router, Turbopack)** + **React 19** | Página prerenderizada estática (`○ /`), `next/font`, `next/image` |
| Lenguaje | **TypeScript 7** en modo `strict` + `noUncheckedIndexedAccess` | Tipado de datos (`Varietal`, `Recipe`) y componentes |
| Estilos | **Tailwind CSS 4** (configuración CSS-first con `@theme`) | Tokens de color, tipografía y utilidades de vidrio |
| 3D / WebGL | **three**, **@react-three/fiber**, **@react-three/drei** | Grano de café procedural, vapor en GPU, polvo de oro |
| Scroll | **Lenis** + **GSAP ScrollTrigger** (`@gsap/react`) | Smooth scroll con inercia, *pinning*, parallax, revelado de texto |
| Micro-interacciones | **framer-motion** | `AnimatePresence`, `layoutId`, botones magnéticos, *tilt* 3D |
| Feedback | **sonner**, **canvas-confetti**, **lucide-react** | Toasts de vidrio, celebración al enviar, iconografía |

## Dirección de arte: “Dark Botanical Luxury”

| Token | Hex | Rol |
| --- | --- | --- |
| Obsidiana Profunda | `#080A09` | Fondo base |
| Verde Esmeralda Nocturno | `#0D211B` | Superficies elevadas |
| Oro Cosecha | `#D4AF37` | Acentos, métricas SCA, CTA principal |
| Cobre Tostión | `#C86D51` | Detalles de extracción, estados de error |
| Crema Pergamino | `#F4EFE6` | Tipografía principal |

- **Tipografía:** *Cormorant Garamond* (titulares e itálicas) + *Plus Jakarta Sans* (interfaz, con `tabular-nums` en cifras), ambas cargadas con `next/font/google` (sin peticiones a Google en tiempo de ejecución).
- **Texturas:** capas `.glass` (`backdrop-blur-2xl`, borde `1px` blanco al 10 %) y ruido fractal SVG al 3 % sobre toda la página.
- **Decisión de diseño:** la audacia se concentra en dos momentos —el grano dorado en WebGL del hero y el laboratorio de tostión fijado al scroll—; el resto de la página es sobrio y editorial.

## Secciones

| # | Sección (requisito del taller) | Implementación |
| --- | --- | --- |
| 1 | Header | Dock flotante con logo SVG animado, indicador activo/hover con `layoutId`, botón “Cata privada” con brillo, menú móvil a pantalla completa con revelado escalonado |
| 2 | Hero | Escena WebGL + fotografía editorial, titular *blur-to-focus*, CTA magnéticos, métricas flotantes (SCA 90.5+, 2,150 m.s.n.m., tostión en vivo con temperatura simulada) |
| 3 | Nosotros | Historia de la marca con revelado palabra por palabra (clip-path + blur) y parallax multicapa |
| 3b | Laboratorio de tostión | Sección *pinned*: el scroll dibuja la curva de temperatura, cambia el perfil (Ligera Floral → Media Miel → Oscura Cacao) y oscurece el grano. En móvil se controla con pestañas |
| 4 | Productos (6 tarjetas) | Varietales con imagen, notas, proceso, SCA y precio; filtro animado por proceso; *spotlight border*; drawer con receta de extracción y “Agregar al pedido” |
| 5 | Beneficios y promoción | Bento grid con inclinación 3D: 3 ventajas + “Ritual Omakase del Café” |
| 6 | Galería y testimonios | Galería magnética con zoom y visor (lightbox con `layoutId`); 3 testimonios marcados como *Testimonio ilustrativo de muestra* |
| 7 | Contacto + formulario WhatsApp | Teléfono, horarios, dirección, redes, mapa SVG estilizado; formulario con validación en tiempo real y ticket de laboratorio que se actualiza en vivo |
| 8 | Footer | Cierre tipográfico monumental con gradiente dorado, enlaces, boletín simulado y derechos de autor |

## Estructura

```
src/
├── app/
│   ├── layout.tsx          # Fuentes, metadatos SEO/OG, providers, Toaster, ruido
│   ├── page.tsx            # Composición de secciones (Server Component)
│   └── globals.css         # Tailwind 4 + tokens @theme + utilidades .glass/.field
├── components/
│   ├── canvas/             # WebGL (sólo cliente)
│   │   ├── HeroCanvas.tsx  # dynamic(ssr:false), detección WebGL, ErrorBoundary, fallback SVG
│   │   ├── HeroScene.tsx   # <Canvas>, grano, satélites, Lightformers, Sparkles
│   │   ├── beanGeometry.ts # Geometría procedural del grano (hendidura en “S”)
│   │   └── Steam.tsx       # Vapor con ShaderMaterial (animación 100 % GPU)
│   ├── providers/
│   │   ├── SmoothScroll.tsx  # Lenis sincronizado con el ticker de GSAP
│   │   └── OrderProvider.tsx # Estado compartido catálogo → formulario
│   ├── sections/           # Header, Hero, About, RoastLab, Catalog, ExtractionDrawer,
│   │                       # Benefits, Gallery, Testimonials, Contact, OrderBuilder, Footer
│   └── ui/                 # Logo, MagneticButton, SpotlightCard, TiltCard, RevealText,
│                           # NoiseOverlay, SocialIcon
├── data/
│   ├── varietals.ts        # 6 varietales con recetas (fuente única de verdad)
│   └── site.ts             # Contacto, imágenes, galería, testimonios, navegación
└── lib/gsap.ts             # Registro único de ScrollTrigger + useGSAP
```

## Seguridad SSR e hidratación

- Todo lo que toca `window`, WebGL o ScrollTrigger vive en componentes `"use client"`.
- La escena 3D se carga con `next/dynamic(..., { ssr: false })` **dentro de un Client Component** (`HeroCanvas`), como exige Next 16.
- Antes de montar `<Canvas>` se detecta soporte WebGL; si falta o el contexto falla (`ErrorBoundary`), se muestra un grano dorado en SVG. Ese fallback también cubre la carga y se desvanece cuando WebGL pinta su primer frame.
- Las animaciones GSAP usan `useGSAP` (que envuelve `gsap.context()`) y `gsap.matchMedia()`, de modo que se revierten al desmontar y respetan `prefers-reduced-motion`.
- El render loop de Three.js se pausa (`frameloop="never"`) cuando el hero sale del viewport.
- Valores aleatorios (código de pedido, temperatura en vivo) se generan sólo tras el montaje para evitar diferencias de hidratación.

## Accesibilidad

Enlace “Saltar al contenido”, foco visible dorado, navegación completa por teclado (Escape cierra menú, drawer y visor; el drawer atrapa el foco y lo devuelve al cerrar), `aria-live` en filtros y perfiles de tostión, errores de formulario asociados con `aria-describedby`, texto alternativo descriptivo en todas las imágenes y `prefers-reduced-motion` respetado (sin Lenis, sin parallax, sin confeti).

## Desarrollo local

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # build de producción
npm run lint     # verificación de tipos (tsc --noEmit)
```

Requiere Node.js 20.9 o superior.

## Despliegue en Vercel

1. Sube el proyecto a un repositorio de GitHub.
2. En [vercel.com/new](https://vercel.com/new) importa el repositorio. Vercel detecta Next.js automáticamente; no hace falta configurar comandos.
3. (Opcional) En *Settings → Environment Variables* define `NEXT_PUBLIC_WHATSAPP_NUMBER` con el número real del negocio en formato internacional, sólo dígitos (por ejemplo `573001234567`). Sin esta variable se usa el número de demostración.
4. Despliega. Cada `git push` genera un nuevo despliegue.

Alternativa por CLI:

```bash
npm i -g vercel
vercel          # despliegue de vista previa
vercel --prod   # producción
```

Las imágenes remotas provienen de `images.unsplash.com`, permitido en `next.config.ts` mediante `images.remotePatterns`; Next 16 exige además la lista `images.qualities` (aquí `[75]`).

## Lista de verificación del taller

- [x] Imágenes cargan y tienen texto alternativo
- [x] Enlaces del menú y navegación interna funcionan (escritorio y móvil)
- [x] Sin desplazamiento horizontal en móvil, tablet y escritorio
- [x] El formulario valida campos obligatorios en tiempo real
- [x] WhatsApp recibe el mensaje formateado (`https://wa.me/<número>?text=...`)
- [x] Las animaciones no bloquean la navegación y respetan movimiento reducido
- [x] Consola del navegador sin errores
- [x] Contraste alto y navegación por teclado
- [x] Sin credenciales, claves API ni datos personales reales

## Créditos

Fotografías de [Unsplash](https://unsplash.com) (licencia Unsplash). Tipografías de [Google Fonts](https://fonts.google.com). Iconos de [Lucide](https://lucide.dev).
