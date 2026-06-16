import { EstadoVenta } from '../interfaces';

export function calcularEstadoVenta(precioTotal: number, valorPagado: number): EstadoVenta {
  if (valorPagado <= 0) return 'Pendiente';
  if (valorPagado < precioTotal) return 'Parcial';
  return 'Pagado';
}

export function calcularDeuda(precioTotal: number, valorPagado: number): number {
  return Math.max(0, precioTotal - valorPagado);
}
