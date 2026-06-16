export interface MetodoPago {
  id: string;
  nombre: string;
  created_at: Date;
}

export type MetodoPagoCreate = Omit<MetodoPago, 'id' | 'created_at'>;
