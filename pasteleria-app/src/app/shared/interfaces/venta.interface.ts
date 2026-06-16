export type EstadoVenta = 'Pendiente' | 'Parcial' | 'Pagado';

export interface Venta {
  id: string;
  fecha: Date;
  producto_id: string;
  cliente_id?: string;
  metodo_pago_id: string;
  cantidad: number;
  precio_total: number;
  valor_pagado: number;
  estado: EstadoVenta;
  entregado: boolean;
  created_at: Date;
}

export type VentaCreate = Omit<Venta, 'id' | 'created_at'>;
