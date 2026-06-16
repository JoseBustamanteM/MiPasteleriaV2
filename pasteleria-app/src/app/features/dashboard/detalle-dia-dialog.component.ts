import { Component, Inject, inject, signal, WritableSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { Venta, EstadoVenta } from '../../shared/interfaces';
import { SupabaseService } from '../../core/services/supabase.service';

interface DetalleDiaData {
  fecha: string;
  ventas: Venta[];
}

@Component({
  selector: 'app-detalle-dia-dialog',
  standalone: true,
  imports: [
    CommonModule, MatDialogModule, MatListModule, MatIconModule,
    MatCheckboxModule, MatButtonModule, MatChipsModule,
  ],
  template: `
    <div class="p-1">
      <div class="flex items-center justify-between mb-3">
        <h2 class="text-lg font-bold" style="color: var(--color-texto)">Ventas del {{ data.fecha | date:'longDate' }}</h2>
        <button mat-icon-button (click)="cerrar()" aria-label="Cerrar">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      @if (ventas().length === 0) {
        <p class="text-center py-8" style="color: #666">Sin ventas registradas</p>
      } @else {
        <div class="max-h-96 overflow-y-auto">
          @for (venta of ventas(); track venta.id) {
            <div class="mb-3 p-3 rounded-lg border" style="border-color: #e0e0e0">
              <div class="flex items-center justify-between mb-2">
                <div>
                  <span class="font-bold" style="color: var(--color-texto)">Producto</span>
                  <span class="text-sm ml-2" style="color: #666">{{ venta.producto_id | slice:0:8 }}</span>
                </div>
                <mat-chip [style.backgroundColor]="colorEstado(venta.estado)" style="color: white; font-size: 11px">
                  {{ venta.estado }}
                </mat-chip>
              </div>

              <div class="grid grid-cols-2 gap-1 text-sm mb-2">
                <span style="color: #666">Cantidad: <strong>{{ venta.cantidad }}</strong></span>
                <span style="color: #666">Total: <strong>\${{ venta.precio_total }}</strong></span>
                <span style="color: #666">Pagado: <strong>\${{ venta.valor_pagado }}</strong></span>
                <span style="color: #666">Deuda: <strong>\${{ venta.precio_total - venta.valor_pagado }}</strong></span>
              </div>

              <mat-checkbox
                [checked]="venta.entregado"
                (change)="toggleEntregado(venta)"
                class="text-sm"
              >
                Entregado
              </mat-checkbox>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class DetalleDiaDialogComponent {
  private readonly supabase = inject(SupabaseService);
  private readonly dialogRef = inject(MatDialogRef<DetalleDiaDialogComponent>);
  ventas: WritableSignal<Venta[]>;

  constructor(@Inject(MAT_DIALOG_DATA) public data: DetalleDiaData) {
    this.ventas = signal<Venta[]>(data.ventas);
  }

  colorEstado(estado: EstadoVenta): string {
    if (estado === 'Pagado') return '#4CAF50';
    if (estado === 'Parcial') return '#FF9800';
    return '#E63946';
  }

  cerrar(): void {
    this.dialogRef.close();
  }

  async toggleEntregado(venta: Venta): Promise<void> {
    const nuevoEstado = !venta.entregado;
    try {
      await this.supabase.updateVenta(venta.id, { entregado: nuevoEstado } as Partial<Venta>);
      venta.entregado = nuevoEstado;
      this.ventas.update((v) => [...v]);
    } catch {
      // handle error silently
    }
  }
}
