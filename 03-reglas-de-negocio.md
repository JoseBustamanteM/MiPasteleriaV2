---

### Archivo 3: `03-reglas-negocio.md`

```markdown
# Spec: Reglas de Negocio y Flujos de Usuario

## 1. Sistema, Sesión y Rendimiento
* **Autenticación:** El login es persistente. El token JWT de Supabase se almacena en el `localStorage`. Existe un botón de Logout en el *Top Bar* que purga el almacenamiento y redirige al inicio.
* **Carga de Datos (Rendimiento):** Para evitar cuellos de botella, las listas de clientes, ventas y análisis cargan por defecto **solo los últimos 6 meses**. Se implementará carga perezosa (scroll infinito de 50 en 50). El usuario podrá solicitar el historial completo explícitamente mediante un filtro de rango de fechas.
* **Modo Offline:** En caso de pérdida de conexión, las ventas se generan con un UUID creado en el cliente (Angular) y se guardan temporalmente en `localStorage` o IndexedDB. Al recuperar la conexión, el servicio de sincronización envía los datos. Si hay un reintento accidental, Supabase ignorará el UUID duplicado sin crear copias.

## 2. Flujo de Venta Rápida (Mobile First POS)
El registro de ventas debe minimizar las interacciones en pantalla:
1. **Inicio:** Pulsar el botón **"+"** (Floating Action Button central en el *Bottom Nav*).
2. **Fecha:** Se despliega un selector de fecha (MatDatepicker) centrado por defecto en "Hoy".
3. **Selección:** Se abre el catálogo de productos (mostrando nombre y su "Icono/Emoji"). Al tocar un producto, se activa el flujo de cobro.
4. **Bottom Sheet de Cobro:** Se desliza una tarjeta inferior con valores predeterminados para máxima velocidad:
   * **Cantidad:** `1` (con botones de ajuste `+` / `-`).
   * **Cliente:** Opcional (se asume consumidor final a menos que se seleccione uno para fiar).
   * **Valor Pagado:** Se pre-llena con el `precio_base` del producto seleccionado multiplicando la cantidad (`precio_total`).
   * **Método de Pago:** Selección rápida mediante **Checks** visuales (ej. Efectivo por defecto).
   * **Estado Financiero:** Predefinido en **Pendiente**.
   * **Estado de Entrega:** Checkbox de **"Entregado"** (desmarcado / `false` por defecto).
5. **Cierre:** Al pulsar "Guardar Venta", el *Bottom Sheet* desaparece, registrando la transacción como una línea independiente.

## 3. Lógica de Deudas y Pagos Parciales
* No existe una columna literal de "Deuda". La deuda se calcula dinámicamente como: `precio_total` - `valor_pagado`.
* **Estados:**
  * Si `valor_pagado` == `0` ➔ Estado: **Pendiente**.
  * Si `valor_pagado` > `0` y `valor_pagado` < `precio_total` ➔ Estado: **Parcial**.
  * Si `valor_pagado` == `precio_total` ➔ Estado: **Pagado**.
* En el perfil del Cliente, habrá un botón de acción global **"Saldar todas las deudas"** que actualizará todos sus registros pendientes a "Pagado", además de un *check* individual por cada venta en mora.

## 4. Calendario del Dashboard y Termómetro Visual
El calendario funciona como un mapa de calor financiero del mes. Utiliza *Custom Templates* para modificar el color de fondo de la celda de cada día:
* **Día Perfecto (Fondo Verde Suave):** Existen registros de ventas en la fecha y **todas** tienen estado "Pagado".
* **Día con Alerta (Fondo Rojo Suave):** Existen registros de ventas, pero al menos una tiene estado "Pendiente" o "Parcial".
* **Día Inactivo (Sin Color/Blanco):** No hay transacciones registradas en esa fecha.
* Al pulsar sobre cualquier día coloreado, se abre un modal con el detalle de las ventas (y su estado de entrega) y deudas de esa jornada específica, permitiendo su edición.

## 5. Gestión de Compras y Proveedores
* Al crear una compra, si la materia prima no existe en el catálogo, un botón lateral superior izquierdo permite abrir un formulario rápido para crear el insumo, guardarlo y retornar automáticamente a la misma compra sin perder el progreso.
* Los proveedores no se eliminan físicamente; se cambian a estado inactivo (`activo = false`) para proteger la consistencia de los reportes históricos.

## 6. Exportación de Datos (Reportes Contables)
La aplicación debe incluir funcionalidad para descargar la información cruzada en formato CSV:
* **Reporte de Ventas:** Genera un archivo con columnas: `Fecha`, `Nombre del Cliente`, `Nombre del Producto`, `Cantidad`, `Precio Total`, `Valor Pagado`, `Estado Financiero`, `Estado de Entrega` (Sí/No) y `Método de Pago`.
* **Reporte de Egresos:** Genera un archivo unificado para compras y activos fijos con columnas: `Fecha`, `Tipo de Gasto` (Materia Prima / Activo Fijo), `Nombre del Ítem`, `Proveedor` y `Total Pagado`.