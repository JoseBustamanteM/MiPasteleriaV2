# Spec: Esquema de Base de Datos (Supabase / PostgreSQL)

## 1. Filosofía de Diseño
El modelo relacional está diseñado para soportar una PWA con capacidades offline. Por ello, **todas las tablas utilizan UUIDs generados en el cliente** (`gen_random_uuid()` como fallback). Esto previene la duplicidad de registros cuando la aplicación sincroniza datos en ráfaga tras recuperar la conexión a internet. No se utilizan imágenes para optimizar el rendimiento; en su lugar, se usa un campo `icono` para emojis representativos.

## 2. Entidades y Relaciones

| Entidad | Descripción | Relaciones clave |
| :--- | :--- | :--- |
| **cliente** | Compradores de la pastelería. | 1:N con `venta` |
| **producto** | Catálogo de venta. Incluye `precio_base` e `icono`. | 1:N con `venta` |
| **metodo_pago** | Formas de pago (Efectivo, Transferencia). | 1:N con `venta` |
| **venta** | Registro transaccional independiente por producto. | N:1 con `producto`, `cliente`, `metodo_pago` |
| **proveedor** | Suministradores. Posee borrado lógico (`activo`). | 1:N con `compra` |
| **materia_prima** | Insumos internos. Incluye `icono`. | 1:N con `compra_detalle` |
| **compra** | Cabecera del gasto operativo. | N:1 con `proveedor`, 1:N con `compra_detalle` |
| **compra_detalle**| Desglose de insumos adquiridos en una compra. | N:1 con `compra`, `materia_prima` |
| **activo_fijo** | Gastos de inversión (maquinaria, mobiliario). | Independiente |

## 3. Script SQL de Inicialización

```sql
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE cliente (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre_completo VARCHAR(255) NOT NULL,
    telefono VARCHAR(50),
    comentario TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE producto (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre VARCHAR(255) NOT NULL,
    precio_base NUMERIC(10, 2) NOT NULL,
    icono VARCHAR(10), 
    estado BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE metodo_pago (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE proveedor (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre VARCHAR(255) NOT NULL,
    direccion VARCHAR(255),
    telefono VARCHAR(50),
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE materia_prima (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre VARCHAR(255) NOT NULL,
    icono VARCHAR(10),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE venta (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fecha TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT timezone('utc'::text, now()),
    producto_id UUID NOT NULL REFERENCES producto(id) ON DELETE RESTRICT,
    cliente_id UUID REFERENCES cliente(id) ON DELETE SET NULL,
    metodo_pago_id UUID REFERENCES metodo_pago(id) ON DELETE RESTRICT,
    cantidad INTEGER NOT NULL DEFAULT 1,
    precio_total NUMERIC(10, 2) NOT NULL,
    valor_pagado NUMERIC(10, 2) NOT NULL,
    estado VARCHAR(20) NOT NULL CHECK (estado IN ('Pendiente', 'Parcial', 'Pagado')),
    entregado BOOLEAN DEFAULT false, -- Control de entrega física del pedido
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE compra (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fecha TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT timezone('utc'::text, now()),
    proveedor_id UUID REFERENCES proveedor(id) ON DELETE RESTRICT,
    total_pagado NUMERIC(10, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE compra_detalle (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    compra_id UUID NOT NULL REFERENCES compra(id) ON DELETE CASCADE,
    materia_prima_id UUID NOT NULL REFERENCES materia_prima(id) ON DELETE RESTRICT,
    cantidad NUMERIC(10, 2) NOT NULL,
    valor_comprado NUMERIC(10, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE activo_fijo (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre VARCHAR(255) NOT NULL,
    valor NUMERIC(10, 2) NOT NULL,
    fecha_adquisicion DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);