import { Component, inject, signal, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { SupabaseService } from '../../core/services/supabase.service';
import { Cliente } from '../../shared/interfaces';
import { ClienteFormDialogComponent } from './cliente-form-dialog.component';
import { calcularDeuda } from '../../shared/utils/calcular-estado-venta.util';

interface ClienteConDeuda extends Cliente {
  deudaTotal: number;
  ventasPendientes: number;
}

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [
    RouterLink, FormsModule, MatButtonModule, MatIconModule,
    MatInputModule, MatFormFieldModule, MatDialogModule, MatSnackBarModule,
  ],
  template: `
    <div class="p-4 pb-20">
      <h1 class="text-xl font-bold mb-4" style="color: var(--color-texto)">Clientes</h1>

      <mat-form-field appearance="outline" class="w-full mb-4">
        <mat-label>Buscar cliente</mat-label>
        <input matInput [(ngModel)]="busqueda" (ngModelChange)="filtrar()" placeholder="Nombre o telefono..." />
        <mat-icon matSuffix>search</mat-icon>
      </mat-form-field>

      @if (loading()) {
        <p class="text-center py-8" style="color: #666">Cargando...</p>
      } @else if (clientesFiltrados().length === 0) {
        <p class="text-center py-8" style="color: #666">No se encontraron clientes</p>
      } @else {
        <div class="space-y-2">
          @for (cliente of clientesFiltrados(); track cliente.id) {
            <a
              [routerLink]="[cliente.id]"
              class="flex items-center justify-between bg-white rounded-xl p-4 shadow-sm border hover:shadow-md transition-shadow"
              style="border-color: #e0e0e0"
            >
              <div class="flex items-center gap-3">
                <div
                  class="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                  [style.backgroundColor]="colorInicial(cliente.nombre_completo)"
                >
                  {{ inicial(cliente.nombre_completo) }}
                </div>
                <div>
                  <span class="font-bold" style="color: var(--color-texto)">{{ cliente.nombre_completo }}</span>
                  @if (cliente.telefono) {
                    <p class="text-xs" style="color: #666">{{ cliente.telefono }}</p>
                  }
                </div>
              </div>
              <div class="flex items-center gap-2">
                @if (cliente.ventasPendientes > 0) {
                  <span
                    class="text-xs font-bold px-2 py-1 rounded-full"
                    style="background-color: var(--color-rojo-suave); color: #C62828"
                  >
                    {{ cliente.ventasPendientes }} pend.
                  </span>
                }
                @if (cliente.deudaTotal > 0) {
                  <span class="text-sm font-bold" style="color: var(--color-cereza)">\${{ cliente.deudaTotal }}</span>
                }
                <mat-icon style="color: #ccc">chevron_right</mat-icon>
              </div>
            </a>
          }
        </div>
      }
    </div>

    <button
      mat-fab
      class="fixed bottom-20 right-4 z-40 shadow-lg"
      style="background-color: var(--color-cereza); color: white"
      (click)="abrirFormulario()"
      aria-label="Nuevo cliente"
    >
      <mat-icon>person_add</mat-icon>
    </button>
  `,
})
export class ClientesComponent implements OnInit {
  private readonly supabase = inject(SupabaseService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  clientes = signal<ClienteConDeuda[]>([]);
  clientesFiltrados = signal<ClienteConDeuda[]>([]);
  loading = signal(true);
  busqueda = '';

  async ngOnInit(): Promise<void> {
    await this.cargarClientes();
  }

  async cargarClientes(): Promise<void> {
    this.loading.set(true);
    try {
      const clientes = await this.supabase.getClientes();
      const enhanced: ClienteConDeuda[] = [];
      for (const c of clientes) {
        const ventas = await this.supabase.getVentasCliente(c.id);
        const pendientes = ventas.filter((v) => v.estado !== 'Pagado');
        enhanced.push({
          ...c,
          deudaTotal: pendientes.reduce((sum, v) => sum + calcularDeuda(v.precio_total, v.valor_pagado), 0),
          ventasPendientes: pendientes.length,
        });
      }
      this.clientes.set(enhanced);
      this.clientesFiltrados.set(enhanced);
    } catch {
      this.snackBar.open('Error al cargar clientes', 'OK', { duration: 3000 });
    } finally {
      this.loading.set(false);
    }
  }

  filtrar(): void {
    const q = this.busqueda.toLowerCase().trim();
    if (!q) {
      this.clientesFiltrados.set(this.clientes());
      return;
    }
    this.clientesFiltrados.set(
      this.clientes().filter(
        (c) => c.nombre_completo.toLowerCase().includes(q)
           || (c.telefono || '').toLowerCase().includes(q)
      )
    );
  }

  abrirFormulario(): void {
    const ref = this.dialog.open(ClienteFormDialogComponent, {
      width: '95vw',
      maxWidth: '400px',
      panelClass: 'rounded-2xl',
    });
    ref.afterClosed().subscribe((creado) => {
      if (creado) this.cargarClientes();
    });
  }

  inicial(nombre: string): string {
    return nombre.charAt(0).toUpperCase();
  }

  colorInicial(nombre: string): string {
    const colores = ['#E63946', '#4CAF50', '#2196F3', '#FF9800', '#9C27B0', '#00BCD4'];
    let hash = 0;
    for (let i = 0; i < nombre.length; i++) {
      hash = nombre.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colores[Math.abs(hash) % colores.length];
  }
}
