export interface Proveedor {
  id: string;
  nombre: string;
  direccion?: string;
  telefono?: string;
  activo: boolean;
  created_at: Date;
}

export type ProveedorCreate = Omit<Proveedor, 'id' | 'created_at'>;
