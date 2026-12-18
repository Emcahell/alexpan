# DESIGN.md — Guía de Diseño y Sistema UI · Alex Pan

> **Marca:** Alex Pan  
> **Concepto:** Panadería artesanal navideña — Pan de Jamón y dulces tradicionales de temporada.  
> **Ubicación:** San Felipe, Yaracuy (entregas locales).  
> **Temporada:** Disponible desde el 20 de diciembre.

---

## 1. Identidad Visual y Dirección Artística

La interfaz combina una estética **editorial navideña artesanal** con fluidez moderna:
- **Hero principal (inspirado en `hero-desktop.png` y `Screenshot-hero-mobile.png`):** Fondo rojo navideño profundo, tipografía serif editorial en blanco cálido (`#EBEBEB`), composición centrada en un **marco circular protagonista** con **slide vertical de abajo hacia arriba** para mostrar los productos, acompañado de dos satélites circulares laterales (en escritorio), indicadores verticales de paginación, controles `<` `>` y barra inferior de acción rápida.
- **Sección Historia / Tradición (inspirada en `Screenshot-desk1.png`):** Contraste en **verde pino navideño** oscuro, fotografía central en formato **óvalo vertical** (`rounded-full`), relato de marca a la izquierda y cita artesanal con tarjeta destacada a la derecha.
- **Menú, Galería y Pie de página (inspirados en `Screenshot-desk2..5.png`):** Superficie clara en `#EBEBEB` con tarjetas elevadas blancas/marfil (`#FFFFFF` / `#F7F5F2`), pestañas tipo píldora, grilla tipo masonry para galería y banner final redondeado de llamada a la acción.

---

## 2. Paleta de Colores

### Colores Principales (Navidad Editorial)

| Token | Hex | Uso principal |
| :--- | :--- | :--- |
| `--color-christmas-red` | `#8F1D22` | Fondo principal del Hero navideño y acentos primarios de marca. |
| `--color-christmas-red-deep` | `#6E1317` | Gradientes sutiles del Hero, estados hover de botones rojos, sombras cálidas. |
| `--color-christmas-red-bright` | `#B5282E` | Badges de precios, acento en botones CTA e indicadores activos sobre fondos claros. |
| `--color-pine-green` | `#1B3B2B` | Fondo de la sección editorial "Tradición que se saborea", banner CTA y pills destacados. |
| `--color-pine-green-deep` | `#12291D` | Hover sobre botones verdes, bordes oscuros y sombras en secciones verdes. |
| `--color-pine-green-soft` | `#2B543F` | Badges secundarios, acentos suaves en tarjetas y detalles navideños. |

### Fondos, Superficies y Texto

| Token | Hex | Uso principal |
| :--- | :--- | :--- |
| `--color-bg-light` | `#EBEBEB` | **Color base obligatorio** para fondos claros (sección Menú, Galería, Footer) y **texto claro** sobre fondos rojo/verde. |
| `--color-surface-card` | `#F7F6F4` | Fondo sutil de tarjetas de producto sobre `#EBEBEB` o `#FFFFFF`. |
| `--color-surface-white` | `#FFFFFF` | Tarjetas de menú en contraste con `#EBEBEB`, inputs y modales. |
| `--color-ink-primary` | `#1D1B18` | Títulos y texto principal sobre `#EBEBEB` / `#FFFFFF`. |
| `--color-ink-muted` | `#5C5852` | Descripciones de producto, subtítulos y metadatos sobre fondo claro. |
| `--color-ink-on-dark` | `#EBEBEB` | Titulares y cuerpo de texto sobre rojo navideño y verde pino. |
| `--color-ink-on-dark-muted` | `#D6CFC7` | Subtítulos y etiquetas secundarias sobre fondos oscuros. |

### Acentos Festivos y Semánticos

| Token | Hex | Uso principal |
| :--- | :--- | :--- |
| `--color-festive-gold` | `#D4A359` | Detalles decorativos sutiles, estrellas/destellos, comillas editoriales y resaltado de calidad (`100% calidad`). |
| `--color-whatsapp` | `#1F7A4C` | Botones de acción directa hacia WhatsApp (armonizado con el verde pino de la marca). |
| `--color-border-subtle` | `#D8D4CE` | Bordes de tarjetas, divisores del footer y contornos de filtros en `#EBEBEB`. |

---

## 3. Tipografía

Se utiliza un contraste **Serif Editorial + Sans-Serif Geométrica Limpia** cargado vía Google Fonts:

- **Display / Títulos (`font-serif`):** `Cormorant Garamond` (pesos `500`, `600`, `700`, `italic`).
  - Hero H1: `clamp(2.5rem, 5vw, 4.25rem)`, `line-height: 1.04`, tracking `-0.02em`.
  - Títulos de sección H2: `clamp(2rem, 3.8vw, 3.25rem)`, `line-height: 1.1`.
- **UI / Cuerpo (`font-sans`):** `Plus Jakarta Sans` (pesos `400`, `500`, `600`, `700`).
  - Cuerpo base: `1rem` (`16px`), `line-height: 1.6`.
  - Precios y badges: `tabular-nums`, peso `600`–`700`.

---

## 4. Componentes Clave y Reglas de UI

1. **Botones tipo Píldora (`rounded-full`):**
   - **CTA Primario sobre rojo:** Fondo `#EBEBEB` con texto `#6E1317` o botón verde pino `#1B3B2B` con texto `#EBEBEB` y transición suave (`hover:-translate-y-0.5`).
   - **CTA Primario sobre verde:** Fondo `#B5282E` o `#D4A359` / `#EBEBEB` con alto contraste (`>= 4.5:1`).
   - **CTA en tarjetas claras (`#EBEBEB`):** Fondo `#1B3B2B` (verde pino) o `#8F1D22` (rojo navideño) en `rounded-full` con ícono de WhatsApp.
2. **Hero Circular Slider (Vertical Bottom-to-Top):**
   - Marco central circular (`aspect-square rounded-full overflow-hidden`) con anillo sutil (`ring-4 ring-[#EBEBEB]/20`).
   - Las imágenes se apilan verticalmente (`flex-col`) y se trasladan con `transform: translateY(-${index * 100}%)` mediante `cubic-bezier(0.22, 1, 0.36, 1)` (`700ms`), simulando un deslizamiento fluido **de abajo hacia arriba**.
   - Incluye 2 círculos satélites laterales en desktop (muestran vista previa del slide anterior/siguiente o detalle de producto), barra de puntos vertical a la izquierda y botones `<` / `>` circulares abajo.
3. **Tarjetas de Producto:**
   - Radio `rounded-3xl`, imagen `aspect-[4/3] rounded-2xl`, fila de precio + categoría en píldora, título en serif/sans limpio, descripción concisa, selector rápido de presentación/cantidad (ej. `Unidad $7.50` vs `Mayor $5.00 c/u (5+ U)`) y botón directo de pedido por WhatsApp.
4. **Animaciones (CSS Puro + Tailwind):**
   - `@keyframes fadeUpReveal` para entradas escalonadas en scroll (con `IntersectionObserver` ligero).
   - `@keyframes floatSlow` muy sutil en círculos satélites del Hero.
   - Transiciones de estado (`transition-all duration-300 ease-out`) en tarjetas, filtros y botones.
   - Respeta `prefers-reduced-motion: reduce`.

---

## 5. Arquitectura Modular del Proyecto

```text
src/
├── data/                    # Catálogo de productos, slides del hero y configuración de contacto
├── lib/                     # Cliente Supabase (preparado) y helpers de WhatsApp
├── types/                   # Tipos TypeScript compartidos (Product, Order, AdminUser)
├── services/                # Capa de servicios (orders.ts -> Supabase + WhatsApp flow)
├── modules/
│   ├── landing/             # Secciones y componentes interactivos de la landing pública
│   │   ├── components/      # Navbar, HeroSlider, StorySection, MenuSection, GallerySection, CtaBanner, Footer
│   │   └── LandingPage.astro
│   └── admin/               # Estructura preparada del panel administrativo y autenticación
│       ├── components/      # LoginForm, OrdersTable, OrderStatusBadge, AdminShell (stubs listos)
│       └── services/        # auth.ts, adminOrders.ts (stubs para Supabase)
├── layouts/
│   └── Layout.astro
├── pages/
│   ├── index.astro          # Landing pública
│   └── admin/
│       ├── index.astro      # Ruta base del panel (estructura preparada)
│       └── login.astro      # Ruta de autenticación (estructura preparada)
└── styles/
    └── global.css           # Tokens de color, fuentes y animaciones CSS puras
```

---

## 6. Guía de Imágenes (Placeholders Listos para Reemplazar)

Por defecto se incluyen ilustraciones SVG navideñas en `public/images/products/` y `public/images/gallery/` para visualizar el diseño completo sin imágenes rotas. Para colocar tus fotografías reales:

1. Coloca tus fotos en `public/images/products/` (recomendado `.webp` o `.jpg`, `1000x1000px` para el Hero circular y `800x600px` para tarjetas).
2. Actualiza las rutas `image` en `src/data/heroSlides.ts` y `src/data/products.ts`.
3. Actualiza `src/data/gallery.ts` para las imágenes de la galería navideña.
