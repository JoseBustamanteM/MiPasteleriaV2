export interface Producto {
  id: string;
  nombre: string;
  precio_base: number;
  icono?: string;
  estado: boolean;
  created_at: Date;
}

export type ProductoCreate = Omit<Producto, 'id' | 'created_at'>;
