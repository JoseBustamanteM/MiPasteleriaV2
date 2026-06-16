import { Component, inject, signal, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { SupabaseService } from '../../core/services/supabase.service';
import { Cliente, Venta } from '../../shared/interfaces';
import { calcularDeuda } from '../../shared/utils/calcular-estado-venta.util';
import { ClienteFormDialogComponent } from './cliente-form-dialog.component';

@Component({
  selector: 'app-cliente-detalle',
  standalone: true,
  imports: [
    RouterLink, MatButtonModule, MatIconModule, MatCheckboxModule,
    MatSnackBarModule, MatDialogModule, DatePipe,
  ],
  template: `
    <div class="p-4 pb-20">
      <div class="flex items-center gap-2 mb-4">
        <a routerLink="/clientes" mat-icon-button aria-label="Volver">
          <mat-icon>arrow_back</mat-icon>
        </a>
        <h1 class="text-xl font-bold" style="color: var(--color-texto)">{{ cliente()?.nombre_completo }}</h1>
        <span class="flex-1"></span>
        <button mat-icon-button (click)="editar()" aria-label="Editar">
          <mat-icon>edit</mat-icon>
        </button>
      </div>

      @if (cliente(); as c) {
        <div class="bg-white rounded-xl p-4 shadow-sm mb-4" style="border: 1px solid #e0e0e0">
          <div class="flex items-center justify-between">
            <div>
              @if (c.telefono) {
                <p class="text-sm" style="color: #666">
                  <mat-icon class="text-sm align-middle">phone</mat-icon> {{ c.telefono }}
                </p>
              }
              @if (c.comentario) {
                <p class="text-sm mt-1" style="color: #666">{{ c.comentario }}</p>
              }
            </div>
            <div class="text-right">
              <p class="text-2xl font-bold" style="color: var(--color-cereza)">\${{ deudaTotal }}</p>
              <p class="text-xs" style="color: #666">Deuda Total</p>
            </div>
          </div>

          @if (deudaTotal > 0) {
            <button
              mat-raised-button
              class="w-full mt-3"
              style="background-color: #4CAF50; color: white"
              [disabled]="saldando()"
              (click)="saldarTodas()"
            >
              @if (saldando()) { Procesando... } @else { Saldar todas las deudas }
            </button>
          }
        </div>
      }

      <h2 class="text-sm font-bold mb-2" style="color: #666">Ventas Pendientes</h2>

      @if (loading()) {
        <p class="text-center py-8" style="color: #666">Cargando...</p>
      } @else if (ventasPendientes().length === 0) {
        <div class="bg-white rounded-xl p-8 text-center shadow-sm">
          <mat-icon class="text-4xl" style="color: #4CAF50">check_circle</mat-icon>
          <p class="mt-2" style="color: var(--color-texto)">Todo al dia</p>
        </div>
      } @else {
        <div class="space-y-2">
          @for (venta of ventasPendientes(); track venta.id) {
            <div class="bg-white rounded-xl p-4 shadow-sm" style="border: 1px solid #e0e0e0">
              <div class="flex items-start justify-between">
                <div class="flex-1">
                  <p class="text-sm" style="color: #666">{{ venta.fecha | date:'dd/MM/yyyy' }}</p>
                  <div class="grid grid-cols-2 gap-1 mt-2 text-sm">
                    <span style="color: #666">Total: <strong>\${{ venta.precio_total }}</strong></span>
                    <span style="color: #666">Pagado: <strong>\${{ venta.valor_pagado }}</strong></span>
                  </div>
                  <div class="flex items-center gap-4 mt-2">
                    <span class="text-sm font-bold" [style.color]="colorEstado(venta)">
                      {{ venta.estado }}
                    </span>
                    <span class="text-sm" style="color: var(--color-cereza)">
                      Deuda: <strong>\${{ calcularDeuda(venta.precio_total, venta.valor_pagado) }}</strong>
                    </span>
                  </div>
                </div>
                <mat-checkbox
                  [checked]="false"
                  (change)="pagarVenta(venta)"
                  [disabled]="pagando().has(venta.id)"
                />
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class ClienteDetalleComponent implements OnInit {
  private readonly supabase = inject(SupabaseService);
  private readonly route = inject(ActivatedRoute);
  private readonly snackBar = inject(MatSnackBar);
  private readonly dialog = inject(MatDialog);

  cliente = signal<Cliente | null>(null);
  ventasPendientes = signal<Venta[]>([]);
  loading = signal(true);
  saldando = signal(false);
  pagando = signal(new Set<string>());

  calcularDeuda = calcularDeuda;

  get deudaTotal(): number {
    return this.ventasPendientes().reduce(
      (sum, v) => sum + calcularDeuda(v.precio_total, v.valor_pagado), 0
    );
  }

  async ngOnInit(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    await this.cargarDatos(id);
  }

  private async cargarDatos(id: string): Promise<void> {
    this.loading.set(true);
    try {
      const clientes = await this.supabase.getClientes();
      this.cliente.set(clientes.find((c) => c.id === id) || null);
      const ventas = await this.supabase.getVentasCliente(id);
      this.ventasPendientes.set(ventas.filter((v) => v.estado !== 'Pagado'));
    } catch {
      this.snackBar.open('Error al cargar datos', 'OK', { duration: 2000 });
    } finally {
      this.loading.set(false);
    }
  }

  async pagarVenta(venta: Venta): Promise<void> {
    this.pagando.update((s) => new Set(s).add(venta.id));
    try {
      await this.supabase.updateVenta(venta.id, {
        valor_pagado: venta.precio_total,
        estado: 'Pagado',
      });
      this.ventasPendientes.update((v) => v.filter((x) => x.id !== venta.id));
      this.snackBar.open('Venta saldada', 'OK', { duration: 1500 });
    } catch {
      this.snackBar.open('Error al saldar', 'OK', { duration: 2000 });
    } finally {
      this.pagando.update((s) => {
        const next = new Set(s);
        next.delete(venta.id);
        return next;
      });
    }
  }

  async saldarTodas(): Promise<void> {
    this.saldando.set(true);
    try {
      await this.supabase.saldarTodasDeudas(this.cliente()!.id);
      this.ventasPendientes.set([]);
      this.snackBar.open('Todas las deudas saldadas', 'OK', { duration: 2000 });
    } catch {
      this.snackBar.open('Error al saldar', 'OK', { duration: 2000 });
    } finally {
      this.saldando.set(false);
    }
  }

  editar(): void {
    const ref = this.dialog.open(ClienteFormDialogComponent, {
      width: '95vw',
      maxWidth: '400px',
      panelClass: 'rounded-2xl',
      data: { cliente: this.cliente() },
    });
    ref.afterClosed().subscribe((actualizado) => {
      if (actualizado) {
        this.cargarDatos(this.cliente()!.id);
      }
    });
  }

  colorEstado(venta: Venta): string {
    if (venta.estado === 'Parcial') return '#FF9800';
    return '#E63946';
  }
}
