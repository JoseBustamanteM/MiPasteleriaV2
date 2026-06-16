import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

export interface DiaEstado {
  fecha: string;
  estado: 'perfecto' | 'alerta' | 'inactivo';
  ventas: number;
  pendientes: number;
}

@Component({
  selector: 'app-dashboard-calendar',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule],
  template: `
    <div class="bg-white rounded-2xl p-4 shadow-sm">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg font-bold" style="color: var(--color-texto)">{{ mesActual }} {{ anio }}</h2>
        <div class="flex gap-2">
          <button mat-icon-button (click)="mesAnterior()" aria-label="Mes anterior">
            <mat-icon>chevron_left</mat-icon>
          </button>
          <button mat-icon-button (click)="mesSiguiente()" aria-label="Mes siguiente">
            <mat-icon>chevron_right</mat-icon>
          </button>
        </div>
      </div>

      <div class="grid grid-cols-7 mb-2">
        @for (dia of diasSemana; track dia) {
          <div class="text-center text-xs font-medium py-1" style="color: #666">{{ dia }}</div>
        }
      </div>

      <div class="grid grid-cols-7 gap-1">
        @for (celda of celdas; track celda.fecha) {
          @if (celda.estado === 'vacia') {
            <div class="aspect-square rounded-lg"></div>
          } @else {
            <div
              class="aspect-square rounded-lg flex flex-col items-center justify-center cursor-pointer transition-opacity hover:opacity-80"
              [style.backgroundColor]="colorFondo(celda.estado)"
              (click)="celda.estado !== 'inactivo' && diaClick.emit(celda.fecha)"
            >
              <span
                class="text-sm font-bold"
                [style.color]="colorTexto(celda.estado)"
              >{{ celda.dia }}</span>
              @if (celda.estado !== 'inactivo') {
                <div class="flex gap-0.5 mt-0.5">
                  @if (celda.pendientes > 0) {
                    <span
                      class="w-1.5 h-1.5 rounded-full"
                      style="background-color: var(--color-cereza)"
                    ></span>
                  }
                  @if (celda.ventas - celda.pendientes > 0) {
                    <span
                      class="w-1.5 h-1.5 rounded-full"
                      style="background-color: #4CAF50"
                    ></span>
                  }
                </div>
              }
            </div>
          }
        }
      </div>

      <div class="flex gap-4 mt-4 text-xs items-center justify-center" style="color: #666">
        <div class="flex items-center gap-1">
          <span class="w-3 h-3 rounded-sm" style="background-color: var(--color-verde-suave)"></span>
          Pagado
        </div>
        <div class="flex items-center gap-1">
          <span class="w-3 h-3 rounded-sm" style="background-color: var(--color-rojo-suave)"></span>
          Pendiente
        </div>
        <div class="flex items-center gap-1">
          <span class="w-3 h-3 rounded-sm border" style="border-color: #ccc"></span>
          Sin ventas
        </div>
      </div>
    </div>
  `,
})
export class DashboardCalendarComponent {
  @Input() diasConEstado: Record<string, DiaEstado> = {};
  @Output() diaClick = new EventEmitter<string>();

  readonly diasSemana = ['Dom', 'Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab'];

  private readonly meses = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
  ];

  fechaActual = new Date();

  get mesActual(): string {
    return this.meses[this.fechaActual.getMonth()];
  }

  get anio(): number {
    return this.fechaActual.getFullYear();
  }

  get celdas(): {
    fecha: string;
    dia: number;
    estado: 'perfecto' | 'alerta' | 'inactivo' | 'vacia';
    ventas: number;
    pendientes: number;
  }[] {
    const anio = this.fechaActual.getFullYear();
    const mes = this.fechaActual.getMonth();
    const primerDia = new Date(anio, mes, 1);
    const ultimoDia = new Date(anio, mes + 1, 0);
    const diasEnMes = ultimoDia.getDate();
    const diaInicioSemana = primerDia.getDay();

    const celdas: {
      fecha: string;
      dia: number;
      estado: 'perfecto' | 'alerta' | 'inactivo' | 'vacia';
      ventas: number;
      pendientes: number;
    }[] = [];

    for (let i = 0; i < diaInicioSemana; i++) {
      celdas.push({ fecha: '', dia: 0, estado: 'vacia', ventas: 0, pendientes: 0 });
    }

    for (let d = 1; d <= diasEnMes; d++) {
      const fecha = `${anio}-${String(mes + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const estado = this.diasConEstado[fecha];
      celdas.push({
        fecha,
        dia: d,
        estado: estado?.estado ?? 'inactivo',
        ventas: estado?.ventas ?? 0,
        pendientes: estado?.pendientes ?? 0,
      });
    }

    return celdas;
  }

  colorFondo(estado: string): string {
    if (estado === 'perfecto') return 'var(--color-verde-suave)';
    if (estado === 'alerta') return 'var(--color-rojo-suave)';
    return 'transparent';
  }

  colorTexto(estado: string): string {
    if (estado === 'perfecto') return '#2E7D32';
    if (estado === 'alerta') return '#C62828';
    return 'var(--color-texto)';
  }

  mesAnterior(): void {
    this.fechaActual = new Date(
      this.fechaActual.getFullYear(),
      this.fechaActual.getMonth() - 1,
      1
    );
  }

  mesSiguiente(): void {
    this.fechaActual = new Date(
      this.fechaActual.getFullYear(),
      this.fechaActual.getMonth() + 1,
      1
    );
  }
}
