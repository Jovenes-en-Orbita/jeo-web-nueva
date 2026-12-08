# JEO Intranet — Design System (`DESIGN.md`)

Sistema de diseño operativo (modo **Operate**) para la Intranet de **Jóvenes en Órbita (JEO)**, orientado a la auditoría, monitoreo por departamentos y gestión editorial con arquitectura **mobile-first**.

---

## 1. Principios de Diseño

1. **Mobile-First estructural**: Toda vista se diseña primero para pantallas móviles (`< 768px`), escala a tablet (`768px–1023px`) y aprovecha densidad tabular en desktop (`>= 1024px`). La responsividad es estructural (drawer hamburguesa, listas en tarjetas → tablas, grillas progresivas), no solo escalado tipográfico.
2. **Precisión operativa**: Interfaz sobria de alto contraste para lectura rápida de métricas, correos, usuarios y bitácoras de auditoría. Sin decoraciones gratuitas ni encabezados redundantes.
3. **Geometría técnica**: Bordes rectos (`0px`) coherentes con la identidad técnica aeroespacial de JEO, separación clara por capas de fondo y líneas finas (`1px solid`).
4. **Claridad de estado y permisos**: Cada acción, rol, departamento y estado (activo/inactivo, éxito/error/carga/vacío) usa una semántica visual consistente.

---

## 2. Tokens de Color (Superficies y Semántica)

| Token CSS                | Valor                       | Uso                                                                 |
| ------------------------ | --------------------------- | ------------------------------------------------------------------- |
| `--admin-bg-canvas`      | `#060a17`                   | Lienzo principal de contenido                                       |
| `--admin-bg-chrome`      | `#090e1c`                   | Sidebar desktop, drawer móvil y barra superior                      |
| `--admin-bg-surface`     | `#0d162a`                   | Paneles, tarjetas de datos, tablas y formularios                    |
| `--admin-bg-elevated`    | `#121e38`                   | Hover de filas, inputs activos, headers de tabla                    |
| `--admin-border`         | `rgba(255, 255, 255, 0.10)` | Separadores estructurales y bordes de contenedor                    |
| `--admin-border-strong`  | `rgba(255, 255, 255, 0.20)` | Bordes de inputs, foco secundario y divisores                       |
| `--admin-text-primary`   | `#f8fafc`                   | Títulos, valores clave, nombres de usuario y correos                |
| `--admin-text-secondary` | `#cbd5e1`                   | Texto de apoyo, etiquetas de formulario                             |
| `--admin-text-muted`     | `#94a3b8`                   | Metadatos, fechas, placeholders (contraste ≥ 4.5:1 sobre `#0d162a`) |
| `--admin-accent`         | `#d83933`                   | Acción primaria, elemento de navegación activo, marca JEO           |
| `--admin-accent-hover`   | `#b92b26`                   | Hover de botones primarios                                          |
| `--admin-success`        | `#34d399`                   | Estado activo, API conectada, acciones completadas                  |
| `--admin-warning`        | `#fbbf24`                   | Alertas moderadas, modificaciones, estado pendiente                 |
| `--admin-info`           | `#60a5fa`                   | Departamento Información, eventos de sesión y filtros informativos  |
| `--admin-danger`         | `#f87171`                   | Eliminaciones, usuarios inactivos, errores de validación            |

---

## 3. Tipografía

- **Familias**:
  - `Montserrat` (`--font-montserrat`): Títulos de página (`h1`), subtítulos de sección (`h2`) y cifras KPI.
  - `Poppins` / `Inter` (`--font-poppins`, `--font-inter`): Cuerpo, controles, tablas y formularios.
- **Escala fija (Operate)**:
  - Título de página (`h1`): `1.25rem` (móvil) / `1.5rem` (desktop), `font-bold`, `tracking-tight`, sin `text-transform: uppercase` forzado en títulos largos para mejorar escaneabilidad.
  - Encabezado de sección (`h2`): `0.875rem`–`1rem`, `font-bold`.
  - Texto de tabla y cuerpo: `0.75rem`–`0.875rem` (`12px–14px`), `leading-relaxed`.
  - Etiquetas / Badges: `0.6875rem` (`11px`), `font-semibold`.
- **Números tabulares**: Todas las cifras, contadores, fechas y horas utilizan `font-variant-numeric: tabular-nums` (`.admin-tabular`).

---

## 4. Breakpoints y Layout Responsivo (Mobile-First)

| Rango       | Breakpoint Tailwind    | Navegación                                                                       | Grilla de KPIs             | Tablas / Listas                                                |
| ----------- | ---------------------- | -------------------------------------------------------------------------------- | -------------------------- | -------------------------------------------------------------- |
| **Mobile**  | Base (`< 768px`)       | Topbar fija + **Menú hamburguesa** con drawer lateral (`w-72`, backdrop + `Esc`) | `grid-cols-2` compacta     | Tarjetas apiladas (`md:hidden`) con acciones táctiles ≥ `40px` |
| **Tablet**  | `md:` (`768px–1023px`) | Topbar fija + Drawer lateral deslizable                                          | `grid-cols-2` con más aire | Tabla completa (`hidden md:block`) o grilla 2 columnas         |
| **Desktop** | `lg:` (`>= 1024px`)    | Sidebar fija persistente (`w-64`, `sticky top-0 h-screen`) + Topbar contextual   | `grid-cols-4`              | Tablas densas + paneles laterales (`AdminDrawer`)              |

---

## 5. Catálogo de Componentes (`src/components/admin/ui/`)

| Componente          | Propósito                                                                               | Estados soportados                                         |
| ------------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `AdminPageHeader`   | Título principal, descripción breve y slot de acciones responsivas                      | Mobile apilado → `sm:` horizontal                          |
| `AdminStatCard`     | Métrica compacta con etiqueta, valor tabular y detalle opcional                         | Normal, destacado semántico                                |
| `AdminButton`       | Botón unificado (`primary`, `secondary`, `ghost`, `danger`; tamaños `sm`, `md`, `icon`) | Default, hover, focus-visible, disabled, loading           |
| `AdminBadge`        | Etiqueta semántica para departamentos, roles, estados y acciones de auditoría           | `brand`, `success`, `warning`, `danger`, `info`, `neutral` |
| `AdminSearchInput`  | Campo de búsqueda con ícono, botón limpiar y foco accesible                             | Default, focus, con valor                                  |
| `AdminFilterPills`  | Grupo de filtros horizontales con scroll táctil en móvil                                | Activo / inactivo, conteo opcional                         |
| `AdminDrawer`       | Panel deslizable derecho (full-width en móvil, `max-w-lg` en tablet/desktop)            | Abierto, cerrado, `Escape`, backdrop                       |
| `AdminSkeletonRows` | Esqueletos de carga para listas, tarjetas y tablas (sin spinners aislados)              | Animación pulse sutil                                      |
| `AdminEmptyState`   | Estado vacío explicativo con acción sugerida                                            | Con o sin CTA                                              |
| `AdminPagination`   | Navegación paginada para bitácoras y listados extensos                                  | Prev/Next deshabilitados en extremos                       |

---

## 6. Arquitectura de Roles y Auditoría

- **Dirección JEO (`SUPERADMIN` / departamento `DIRECCION`)**:
  - Acceso completo al panel de **Usuarios y Departamentos** (`/admin/usuarios`) para crear, editar, suspender o eliminar integrantes de **Periodismo** e **Información**.
  - Monitoreo transversal de **Actividad y Auditoría** (por usuario, departamento y sección) desde el Dashboard y la pestaña de Auditoría.
  - Auditoría de suscriptores del boletín informativo (`/admin/newsletter`): estado activo/inactivo, búsqueda, filtrado, exportación CSV y registro de cambios.
- **Departamentos (`PERIODISMO`, `INFORMACION`)**:
  - Cada creación, edición o eliminación en Noticias, Galería o Newsletter registra automáticamente una entrada en `audit_logs` con el autor, departamento, acción y resumen legible.

---

## 7. Accesibilidad y Superficies del Navegador

- **Foco visible**: `outline: 2px solid #d83933; outline-offset: 2px` en todos los controles interactivos dentro de `.admin-shell`.
- **Áreas táctiles**: Mínimo `40px × 40px` en botones de ícono e ítems de menú móvil.
- **Teclado**: Cierre de menús y drawers con `Escape`, atributos `aria-label`, `aria-expanded`, `role="dialog"` y `aria-modal="true"`.
- **Movimiento**: Transiciones rápidas de `150ms–200ms` (`ease-out`) únicamente para reflejar cambios de estado.
