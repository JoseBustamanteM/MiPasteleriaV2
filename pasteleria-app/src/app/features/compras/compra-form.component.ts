import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { SupabaseService } from '../../core/services/supabase.service';
import { MateriaPrima, Proveedor } from '../../shared/interfaces';
import { MateriaPrimaQuickDialogComponent } from './materia-prima-quick-dialog.component';
import { ProveedorFormDialogComponent } from './proveedor-form-dialog.component';

interface LineaDetalle {
  materiaPrimaId: string;
  materiaPrimaNombre: string;
  cantidad: number;
  valorComprado: number;
}

@Component({
  selector: 'app-compra-form',
  standalone: true,
  imports: [
    RouterLink, FormsModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatDatepickerModule,
    MatNativeDateModule, MatSnackBarModule, MatDialogModule,
  ],
  template: `
    <div class="p-4 pb-20">
      <div class="flex items-center gap-2 mb-4">
        <a routerLink="/compras/lista" mat-icon-button aria-label="Volver">
          <mat-icon>arrow_back</mat-icon>
        </a>
        <h1 class="text-xl font-bold" style="color: var(--color-texto)">Nueva Compra</h1>
      </div>

      <mat-form-field appearance="outline" class="w-full mb-3">
        <mat-label>Fecha</mat-label>
        <input matInput [matDatepicker]="picker" [(ngModel)]="fecha" />
        <mat-datepicker-toggle matSuffix [for]="picker" />
        <mat-datepicker #picker />
      </mat-form-field>

      <div class="flex items-end gap-2 mb-3">
        <mat-form-field appearance="outline" class="flex-1">
          <mat-label>Proveedor</mat-label>
          <mat-select [(ngModel)]="proveedorId">
            @for (p of proveedores(); track p.id) {
              <mat-option [value]="p.id">{{ p.nombre }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
        <button
          mat-icon-button
          class="mb-1"
          (click)="abrirQuickProveedor()"
          aria-label="Nuevo proveedor"
          style="color: var(--color-cereza)"
        >
          <mat-icon>add_circle</mat-icon>
        </button>
      </div>

      <div class="flex items-center justify-between mb-3">
        <h2 class="text-sm font-bold" style="color: #666">Detalle de insumos</h2>
        <button
          mat-stroked-button
          (click)="agregarLinea()"
          aria-label="Agregar linea"
        >
          <mat-icon>add</mat-icon> Agregar
        </button>
      </div>

      @if (lineas().length === 0) {
        <p class="text-center py-4 text-sm" style="color: #999">Agrega insumos a la compra</p>
      } @else {
        @for (linea of lineas(); track i; let i = $index) {
          <div class="bg-white rounded-xl p-3 mb-2 shadow-sm" style="border: 1px solid #e0e0e0">
            <div class="flex items-center gap-2 mb-2">
              <div class="flex items-end gap-1 flex-1">
                <mat-form-field appearance="outline" class="flex-1" style="font-size: 13px">
                  <mat-label>Insumo</mat-label>
                  <mat-select [(ngModel)]="linea.materiaPrimaId" (ngModelChange)="onMateriaChange(i, $event)">
                    @for (mp of materiasPrimas(); track mp.id) {
                      <mat-option [value]="mp.id">{{ mp.icono || '📦' }} {{ mp.nombre }}</mat-option>
                    }
                  </mat-select>
                </mat-form-field>
                <button
                  mat-icon-button
                  class="mb-1"
                  (click)="abrirQuickMateriaPrima()"
                  aria-label="Nuevo insumo"
                  style="color: var(--color-cereza)"
                >
                  <mat-icon>add_circle</mat-icon>
                </button>
              </div>
              <button mat-icon-button (click)="quitarLinea(i)" aria-label="Quitar linea" style="color: var(--color-cereza)">
                <mat-icon>delete</mat-icon>
              </button>
            </div>

            <div class="grid grid-cols-2 gap-2">
              <mat-form-field appearance="outline" style="font-size: 13px">
                <mat-label>Cantidad</mat-label>
                <input matInput type="number" [(ngModel)]="linea.cantidad" (ngModelChange)="recalcularTotal()" />
              </mat-form-field>
              <mat-form-field appearance="outline" style="font-size: 13px">
                <mat-label>Valor Tot.</mat-label>
                <input matInput type="number" [(ngModel)]="linea.valorComprado" (ngModelChange)="recalcularTotal()" />
              </mat-form-field>
            </div>
          </div>
        }
      }

      <div class="flex items-center justify-between mt-4 mb-4 p-3 rounded-lg" style="background-color: var(--color-fondo)">
        <span class="font-bold" style="color: var(--color-texto)">Total Compra</span>
        <span class="text-xl font-bold" style="color: var(--color-cereza)">\${{ total }}</span>
      </div>

      <button
        mat-raised-button
        class="w-full py-2 text-lg"
        style="background-color: var(--color-cereza); color: white"
        [disabled]="guardando() || !proveedorId || lineas().length === 0"
        (click)="guardarCompra()"
      >
        @if (guardando()) { Guardando... } @else { Guardar Compra }
      </button>
    </div>
  `,
})
export class CompraFormComponent implements OnInit {
  private readonly supabase = inject(SupabaseService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly dialog = inject(MatDialog);
  private readonly router = inject(Router);

  fecha = new Date();
  proveedorId = '';
  proveedores = signal<Proveedor[]>([]);
  materiasPrimas = signal<MateriaPrima[]>([]);
  lineas = signal<LineaDetalle[]>([]);
  guardando = signal(false);

  get total(): number {
    return this.lineas().reduce((sum, l) => sum + l.valorComprado, 0);
  }

  async ngOnInit(): Promise<void> {
    try {
      const [provs, mats] = await Promise.all([
        this.supabase.getProveedores(),
        this.supabase.getMateriasPrimas(),
      ]);
      this.proveedores.set(provs);
      this.materiasPrimas.set(mats);
      if (provs.length > 0) this.proveedorId = provs[0].id;
    } catch {
      // silent
    }
  }

  agregarLinea(): void {
    this.lineas.update((l) => [
      ...l,
      { materiaPrimaId: '', materiaPrimaNombre: '', cantidad: 1, valorComprado: 0 },
    ]);
  }

  quitarLinea(i: number): void {
    this.lineas.update((l) => l.filter((_, idx) => idx !== i));
  }

  onMateriaChange(i: number, id: string): void {
    const mp = this.materiasPrimas().find((m) => m.id === id);
    const lineas = [...this.lineas()];
    lineas[i].materiaPrimaNombre = mp?.nombre || '';
    this.lineas.set(lineas);
  }

  recalcularTotal(): void {
    this.lineas.set([...this.lineas()]);
  }

  abrirQuickMateriaPrima(): void {
    const ref = this.dialog.open(MateriaPrimaQuickDialogComponent, {
      width: '95vw',
      maxWidth: '350px',
      panelClass: 'rounded-2xl',
    });
    ref.afterClosed().subscribe(async (creado: MateriaPrima | null) => {
      if (creado) {
        this.materiasPrimas.update((m) => [...m, creado]);
        this.agregarLinea();
        const idx = this.lineas().length - 1;
        this.lineas().length > 0 && this.onMateriaChange(idx, creado.id);
        const updated = [...this.lineas()];
        if (updated.length > 0) {
          updated[updated.length - 1].materiaPrimaId = creado.id;
          updated[updated.length - 1].materiaPrimaNombre = creado.nombre;
          this.lineas.set(updated);
        }
      }
    });
  }

  abrirQuickProveedor(): void {
    const ref = this.dialog.open(ProveedorFormDialogComponent, {
      width: '95vw',
      maxWidth: '350px',
      panelClass: 'rounded-2xl',
    });
    ref.afterClosed().subscribe((creado: Proveedor | null) => {
      if (creado) {
        this.proveedores.update((p) => [...p, creado]);
        this.proveedorId = creado.id;
      }
    });
  }

  async guardarCompra(): Promise<void> {
    this.guardando.set(true);
    try {
      const compra = await this.supabase.createCompra({
        fecha: this.fecha,
        proveedor_id: this.proveedorId,
        total_pagado: this.total,
      });

      for (const linea of this.lineas()) {
        await this.supabase.createCompraDetalle({
          compra_id: compra.id,
          materia_prima_id: linea.materiaPrimaId,
          cantidad: linea.cantidad,
          valor_comprado: linea.valorComprado,
        });
      }

      this.snackBar.open('Compra registrada', 'OK', { duration: 2000 });
      this.router.navigate(['/compras/lista']);
    } catch {
      this.snackBar.open('Error al guardar', 'OK', { duration: 2000 });
    } finally {
      this.guardando.set(false);
    }
  }
}
