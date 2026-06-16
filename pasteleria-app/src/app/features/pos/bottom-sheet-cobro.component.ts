import { Component, Inject, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  MAT_BOTTOM_SHEET_DATA,
  MatBottomSheetRef,
} from '@angular/material/bottom-sheet';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { SupabaseService } from '../../core/services/supabase.service';
import { SyncOfflineService } from '../../core/services/sync-offline.service';
import { calcularEstadoVenta } from '../../shared/utils/calcular-estado-venta.util';
import { Producto, MetodoPago, Cliente } from '../../shared/interfaces';

interface CobroData {
  producto: Producto;
  fecha: string;
  id?: string;
}

@Component({
  selector: 'app-bottom-sheet-cobro',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatButtonModule, MatIconModule,
    MatCheckboxModule, MatSelectModule, MatFormFieldModule, MatSnackBarModule,
  ],
  template: `
    <div class="p-4 pb-8">
      <div class="flex items-center justify-between mb-4">
        <div class="flex items-center gap-2">
          <span class="text-2xl">{{ data.producto.icono || '🧁' }}</span>
          <div>
            <h2 class="font-bold" style="color: var(--color-texto)">{{ data.producto.nombre }}</h2>
            <span class="text-sm" style="color: #666">\${{ data.producto.precio_base }} c/u</span>
          </div>
        </div>
        <button mat-icon-button (click)="cerrar()" aria-label="Cerrar">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <div class="flex items-center gap-3 mb-4 p-3 rounded-lg" style="background-color: var(--color-fondo)">
        <span class="text-sm font-bold" style="color: var(--color-texto)">Cantidad:</span>
        <button mat-icon-button (click)="ajustarCantidad(-1)" [disabled]="cantidad() <= 1" aria-label="Restar">
          <mat-icon>remove</mat-icon>
        </button>
        <span class="text-lg font-bold w-8 text-center" style="color: var(--color-texto)">{{ cantidad() }}</span>
        <button mat-icon-button (click)="ajustarCantidad(1)" aria-label="Sumar">
          <mat-icon>add</mat-icon>
        </button>
      </div>

      <div class="mb-4">
        <span class="text-lg font-bold" style="color: var(--color-cereza)">
          Total: \${{ total }}
        </span>
      </div>

      <mat-form-field appearance="outline" class="w-full mb-3">
        <mat-label>Valor Pagado</mat-label>
        <input matInput type="number" [(ngModel)]="valorPagado" />
      </mat-form-field>

      <mat-form-field appearance="outline" class="w-full mb-3">
        <mat-label>Metodo de Pago</mat-label>
        <mat-select [(ngModel)]="metodoPagoId">
          @for (mp of metodosPago(); track mp.id) {
            <mat-option [value]="mp.id">{{ mp.nombre }}</mat-option>
          }
        </mat-select>
      </mat-form-field>

      <mat-form-field appearance="outline" class="w-full mb-3">
        <mat-label>Cliente (opcional)</mat-label>
        <mat-select [(ngModel)]="clienteId">
          <mat-option [value]="''">Consumidor Final</mat-option>
          @for (c of clientes(); track c.id) {
            <mat-option [value]="c.id">{{ c.nombre_completo }}</mat-option>
          }
        </mat-select>
      </mat-form-field>

      <div class="flex items-center gap-4 mb-4">
        <mat-checkbox [(ngModel)]="entregado">Entregado</mat-checkbox>
        <span class="text-sm font-bold" style="color: var(--color-texto)">
          Estado: {{ estadoCalculado() }}
        </span>
      </div>

      <button
        mat-raised-button
        class="w-full py-2 text-lg"
        style="background-color: var(--color-cereza); color: white"
        [disabled]="guardando()"
        (click)="guardarVenta()"
      >
        @if (guardando()) {
          Guardando...
        } @else {
          Guardar Venta
        }
      </button>
    </div>
  `,
})
export class BottomSheetCobroComponent implements OnInit {
  private readonly supabase = inject(SupabaseService);
  private readonly syncOffline = inject(SyncOfflineService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly sheetRef = inject(MatBottomSheetRef<BottomSheetCobroComponent>);

  constructor(@Inject(MAT_BOTTOM_SHEET_DATA) public data: CobroData) {}

  cantidad = signal(1);
  valorPagado = 0;
  metodoPagoId = '';
  clienteId = '';
  entregado = false;
  guardando = signal(false);

  metodosPago = signal<MetodoPago[]>([]);
  clientes = signal<Cliente[]>([]);

  get total(): number {
    return this.data.producto.precio_base * this.cantidad();
  }

  estadoCalculado(): string {
    return calcularEstadoVenta(this.total, this.valorPagado);
  }

  async ngOnInit(): Promise<void> {
    this.valorPagado = this.total;
    this.metodoPagoId = this.metodosPago()[0]?.id || '';
    try {
      const [metodos, clients] = await Promise.all([
        this.supabase.getMetodosPago(),
        this.supabase.getClientes(),
      ]);
      this.metodosPago.set(metodos);
      this.clientes.set(clients);
      if (!this.metodoPagoId) {
        this.metodoPagoId = metodos[0]?.id || '';
      }
    } catch {
      // silencioso
    }
  }

  ajustarCantidad(delta: number): void {
    this.cantidad.update((c) => Math.max(1, c + delta));
    this.valorPagado = this.total;
  }

  async guardarVenta(): Promise<void> {
    this.guardando.set(true);
    const venta = {
      fecha: new Date(this.data.fecha),
      producto_id: this.data.producto.id,
      cliente_id: this.clienteId || undefined,
      metodo_pago_id: this.metodoPagoId,
      cantidad: this.cantidad(),
      precio_total: this.total,
      valor_pagado: this.valorPagado,
      estado: calcularEstadoVenta(this.total, this.valorPagado),
      entregado: this.entregado,
    };

    const online = navigator.onLine;

    if (online) {
      try {
        await this.supabase.createVenta(venta);
        this.sheetRef.dismiss('guardado');
        this.snackBar.open('Venta registrada', 'OK', { duration: 2000 });
      } catch {
        this.syncOffline.guardarOffline({ ...venta, id: crypto.randomUUID() });
        this.sheetRef.dismiss('guardado');
        this.snackBar.open('Guardada offline. Se sincronizara al conectar.', 'OK', { duration: 3000 });
      }
    } else {
      this.syncOffline.guardarOffline({ ...venta, id: crypto.randomUUID() });
      this.sheetRef.dismiss('guardado');
      this.snackBar.open('Guardada offline. Se sincronizara al conectar.', 'OK', { duration: 3000 });
    }

    this.guardando.set(false);
  }

  cerrar(): void {
    this.sheetRef.dismiss();
  }
}
