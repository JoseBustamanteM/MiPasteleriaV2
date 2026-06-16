import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { format } from 'date-fns';
import { SupabaseService } from '../../core/services/supabase.service';
import { DashboardCalendarComponent, DiaEstado } from './dashboard-calendar.component';
import { DonutChartComponent } from './donut-chart.component';
import { DetalleDiaDialogComponent } from './detalle-dia-dialog.component';
import { Venta } from '../../shared/interfaces';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, DashboardCalendarComponent, DonutChartComponent, MatDialogModule],
  template: `
    <div class="p-4 pb-20">
      <div class="mb-4">
        <h1 class="text-xl font-bold" style="color: var(--color-texto)">Dashboard</h1>
        <p class="text-sm" style="color: #666">{{ mesActual }}</p>
      </div>

      <div class="mb-4">
        <app-donut-chart [datos]="datosDonut()" />
      </div>

      <app-dashboard-calendar
        [diasConEstado]="diasConEstado()"
        (diaClick)="abrirDetalleDia($event)"
      />
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  private readonly supabase = inject(SupabaseService);
  private readonly dialog = inject(MatDialog);

  diasConEstado = signal<Record<string, DiaEstado>>({});
  datosDonut = signal<{ label: string; value: number; color: string }[]>([]);

  private todasLasVentas: Venta[] = [];

  get mesActual(): string {
    return format(new Date(), "MMMM 'de' yyyy");
  }

  async ngOnInit(): Promise<void> {
    await this.cargarDatos();
  }

  private async cargarDatos(): Promise<void> {
    try {
      this.todasLasVentas = await this.supabase.getVentas();
    } catch {
      this.todasLasVentas = [];
    }
    this.construirMapaDias();
    this.construirMetricas();
  }

  private construirMapaDias(): void {
    const mapa: Record<string, DiaEstado> = {};

    for (const venta of this.todasLasVentas) {
      const fechaStr = format(new Date(venta.fecha), 'yyyy-MM-dd');
      if (!mapa[fechaStr]) {
        mapa[fechaStr] = { fecha: fechaStr, estado: 'perfecto', ventas: 0, pendientes: 0 };
      }
      mapa[fechaStr].ventas++;
      if (venta.estado !== 'Pagado') {
        mapa[fechaStr].estado = 'alerta';
        mapa[fechaStr].pendientes++;
      }
    }

    this.diasConEstado.set(mapa);
  }

  private construirMetricas(): void {
    const pagadas = this.todasLasVentas.filter((v) => v.estado === 'Pagado').length;
    const pendientes = this.todasLasVentas.filter((v) => v.estado !== 'Pagado').length;

    this.datosDonut.set([
      { label: 'Pagadas', value: pagadas, color: '#4CAF50' },
      { label: 'Pendientes', value: pendientes, color: '#E63946' },
    ]);
  }

  abrirDetalleDia(fecha: string): void {
    const ventasDelDia = this.todasLasVentas.filter(
      (v) => format(new Date(v.fecha), 'yyyy-MM-dd') === fecha
    );

    this.dialog.open(DetalleDiaDialogComponent, {
      data: { fecha, ventas: ventasDelDia },
      width: '95vw',
      maxWidth: '500px',
      panelClass: 'rounded-2xl',
    });
  }
}
