import { Venta } from '../interfaces';

export interface ColumnasCSV {
  header: string;
  accessor: (row: unknown) => string;
}

export function exportarCSV<T>(datos: T[], columnas: ColumnasCSV[], nombreArchivo: string): void {
  const bom = '\uFEFF';
  const cabeceras = columnas.map((c) => escapeCsv(c.header)).join(',');
  const filas = datos.map((row) =>
    columnas.map((c) => escapeCsv(c.accessor(row))).join(',')
  );
  const contenido = [cabeceras, ...filas].join('\n');

  const blob = new Blob([bom + contenido], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${nombreArchivo}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function columnasReporteVentas(): ColumnasCSV[] {
  return [
    { header: 'Fecha', accessor: (r) => (r as Venta).fecha?.toString() ?? '' },
    { header: 'Cliente', accessor: () => '' },
    { header: 'Producto', accessor: () => '' },
    { header: 'Cantidad', accessor: (r) => String((r as Venta).cantidad) },
    { header: 'Precio Total', accessor: (r) => String((r as Venta).precio_total) },
    { header: 'Valor Pagado', accessor: (r) => String((r as Venta).valor_pagado) },
    { header: 'Estado Financiero', accessor: (r) => (r as Venta).estado },
    { header: 'Estado de Entrega', accessor: (r) => ((r as Venta).entregado ? 'Si' : 'No') },
    { header: 'Método de Pago', accessor: () => '' },
  ];
}

function escapeCsv(valor: string): string {
  if (!valor) return '';
  const escapado = valor.replace(/"/g, '""');
  return /[",\n\r]/.test(valor) ? `"${escapado}"` : valor;
}
