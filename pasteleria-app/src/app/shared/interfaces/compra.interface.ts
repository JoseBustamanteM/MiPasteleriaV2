import { MateriaPrima } from './materia-prima.interface';

export interface Compra {
  id: string;
  fecha: Date;
  proveedor_id: string;
  total_pagado: number;
  created_at: Date;
}

export interface CompraDetalle {
  id: string;
  compra_id: string;
  materia_prima_id: string;
  cantidad: number;
  valor_comprado: number;
  created_at: Date;
}

export interface CompraConDetalle extends Compra {
  proveedor_nombre?: string;
  detalles: CompraDetalleConMateria[];
}

export interface CompraDetalleConMateria extends CompraDetalle {
  materia_prima?: MateriaPrima;
}

export type CompraCreate = Omit<Compra, 'id' | 'created_at'>;
export type CompraDetalleCreate = Omit<CompraDetalle, 'id' | 'created_at'>;
