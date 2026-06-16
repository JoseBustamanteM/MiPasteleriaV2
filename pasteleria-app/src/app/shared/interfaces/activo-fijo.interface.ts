export interface ActivoFijo {
  id: string;
  nombre: string;
  valor: number;
  fecha_adquisicion: string;
  created_at: Date;
}

export type ActivoFijoCreate = Omit<ActivoFijo, 'id' | 'created_at'>;
