---

### Archivo 2: `02-arquitectura-tecnologias.md`

```markdown
# Spec: Arquitectura y Stack Tecnológico

## 1. Stack Tecnológico Definido
* **Frontend Framework:** Angular 21 (Uso de Standalone Components, Signals y nuevo Control Flow).
* **Backend y Base de Datos:** Supabase (PostgreSQL + Auth nativo).
* **Estilos y Layout:** Tailwind CSS (Arquitectura utilitaria).
* **Componentes UI Complejos:** Angular Material (Bottom Sheets, Dialogs, Snackbars, Datepickers).
* **Calendario de Análisis:** `angular-calendar` (con Custom Templates para colores condicionales).
* **Formato de Despliegue:** Progressive Web App (PWA) con Service Workers para capacidades offline y acceso a `localStorage`.

## 2. Paleta de Colores (UI/UX Mobile First)
* **Color Principal (Acción/Acento):** Rojo Cereza (`#E63946` o clase de Tailwind equivalente).
* **Color de Fondo:** Blanco Nieve (`#FFFFFF`) y Gris Claro (`#F9F9F9`) para separar tarjetas.
* **Texto:** Gris Oscuro (`#333333`) para alta legibilidad.

## 3. Estructura de Directorios (Feature-Driven Development)
El proyecto se organiza aislando la lógica de negocio en módulos ("features") que se cargan de forma diferida (Lazy Loading) para garantizar un inicio rápido de la aplicación.

```text
src/
└── app/
    ├── core/                   # Carga inicial. Singleton services.
    │   ├── guards/             # Protecciones de rutas (AuthGuard)
    │   └── services/           # supabase.service.ts, sync-offline.service.ts
    │
    ├── shared/                 # Componentes "tontos" y utilidades.
    │   ├── components/         # top-bar.component.ts, bottom-nav.component.ts
    │   ├── interfaces/         # Modelos de TypeScript (venta.interface.ts)
    │   └── utils/              # Funciones puras (export-csv.util.ts)
    │
    ├── features/               # Dominios de negocio (Lazy Loaded)
    │   ├── auth/               # Pantalla de Login
    │   ├── dashboard/          # Home, métricas, gráfico donut y calendario
    │   ├── pos/                # "Point of Sale": Modal rápido de ventas (+)
    │   ├── clientes/           # Gestión y cobro de deudas
    │   ├── inventario/         # Materias primas y activos fijos
    │   ├── compras/            # Proveedores y registro de facturas
    │   └── catalogos/          # Productos y Métodos de pago
    │
    ├── app.component.ts        # Contenedor raíz (TopBar + RouterOutlet + BottomNav)
    └── app.routes.ts           # Definición de rutas principales