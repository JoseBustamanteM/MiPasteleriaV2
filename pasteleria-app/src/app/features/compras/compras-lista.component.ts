import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { SupabaseService } from '../../core/services/supabase.service';
import { Compra, Proveedor } from '../../shared/interfaces';

interface CompraExtendida extends Compra {
  proveedor_nombre: string;
}

@Component({
  selector: 'app-compras-lista',
  standalone: true,
  imports: [RouterLink, DatePipe, MatButtonModule, MatIconModule],
  template: `
    @if (loading()) {
      <p class="text-center py-8" style="color: #666">Cargando...</p>
    } @else if (compras().length === 0) {
      <div class="text-center py-8">
        <mat-icon class="text-4xl" style="color: #ccc">receipt_long</mat-icon>
        <p class="mt-2" style="color: #666">Sin compras registradas</p>
      </div>
    } @else {
      <div class="space-y-2">
        @for (compra of compras(); track compra.id) {
          <div class="bg-white rounded-xl p-4 shadow-sm" style="border: 1px solid #e0e0e0">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm" style="color: #666">{{ compra.fecha | date:'dd/MM/yyyy' }}</p>
                <p class="font-bold" style="color: var(--color-texto)">{{ compra.proveedor_nombre || 'Sin proveedor' }}</p>
              </div>
              <span class="text-lg font-bold" style="color: var(--color-cereza)">\${{ compra.total_pagado }}</span>
            </div>
          </div>
        }
      </div>
    }

    <a routerLink="/compras/nueva">
      <button
        mat-fab
        class="fixed bottom-20 right-4 z-40 shadow-lg"
        style="background-color: var(--color-cereza); color: white"
        aria-label="Nueva compra"
      >
        <mat-icon>add</mat-icon>
      </button>
    </a>
  `,
})
export class ComprasListaComponent implements OnInit {
  private readonly supabase = inject(SupabaseService);

  compras = signal<CompraExtendida[]>([]);
  loading = signal(true);

  async ngOnInit(): Promise<void> {
    await this.cargarCompras();
  }

  private async cargarCompras(): Promise<void> {
    this.loading.set(true);
    try {
      const compras = await this.supabase.getCompras();
      const proveedores = await this.supabase.getProveedores();
      const mapaProveedores = new Map(proveedores.map((p) => [p.id, p.nombre]));

      this.compras.set(
        compras.map((c) => ({
          ...c,
          proveedor_nombre: mapaProveedores.get(c.proveedor_id) || 'Desconocido',
        }))
      );
    } catch {
      // silent
    } finally {
      this.loading.set(false);
    }
  }
}
