export interface MateriaPrima {
  id: string;
  nombre: string;
  icono?: string;
  created_at: Date;
}

export type MateriaPrimaCreate = Omit<MateriaPrima, 'id' | 'created_at'>;
