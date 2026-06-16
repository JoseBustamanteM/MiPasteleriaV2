export interface Cliente {
  id: string;
  nombre_completo: string;
  telefono?: string;
  comentario?: string;
  created_at: Date;
}

export type ClienteCreate = Omit<Cliente, 'id' | 'created_at'>;
