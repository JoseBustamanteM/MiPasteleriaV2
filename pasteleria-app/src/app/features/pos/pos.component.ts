import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatBottomSheet, MatBottomSheetModule } from '@angular/material/bottom-sheet';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { format } from 'date-fns';
import { SupabaseService } from '../../core/services/supabase.service';
import { Producto } from '../../shared/interfaces';
import { BottomSheetCobroComponent } from './bottom-sheet-cobro.component';

@Component({
  selector: 'app-pos',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatIconModule, MatButtonModule,
    MatBottomSheetModule, MatDatepickerModule, MatFormFieldModule,
    MatInputModule, MatNativeDateModule,
  ],
  template: `
    <div class="p-4 pb-20">
      <h1 class="text-xl font-bold mb-4" style="color: var(--color-texto)">Nueva Venta</h1>

      <mat-form-field appearance="outline" class="w-full mb-4">
        <mat-label>Fecha</mat-label>
        <input matInput [matDatepicker]="picker" [(ngModel)]="fechaSeleccionada" />
        <mat-datepicker-toggle matSuffix [for]="picker" />
        <mat-datepicker #picker />
      </mat-form-field>

      <h2 class="text-sm font-bold mb-2" style="color: #666">Selecciona un producto</h2>

      @if (loading()) {
        <p class="text-center py-8" style="color: #666">Cargando...</p>
      } @else {
        <div class="grid grid-cols-3 gap-3">
          @for (producto of productos(); track producto.id) {
            <button
              class="bg-white rounded-xl p-4 shadow-sm border flex flex-col items-center gap-2 transition-all hover:shadow-md active:scale-95"
              style="border-color: #e0e0e0"
              (click)="seleccionarProducto(producto)"
            >
              <span class="text-3xl">{{ producto.icono || '🧁' }}</span>
              <span class="text-xs font-bold text-center" style="color: var(--color-texto)">{{ producto.nombre }}</span>
              <span class="text-xs font-bold" style="color: var(--color-cereza)">\${{ producto.precio_base }}</span>
            </button>
          }
        </div>
      }
    </div>
  `,
})
export class PosComponent implements OnInit {
  private readonly supabase = inject(SupabaseService);
  private readonly bottomSheet = inject(MatBottomSheet);

  fechaSeleccionada = new Date();
  productos = signal<Producto[]>([]);
  loading = signal(true);

  async ngOnInit(): Promise<void> {
    try {
      const data = await this.supabase.getProductos();
      this.productos.set(data);
    } catch {
      this.productos.set([]);
    } finally {
      this.loading.set(false);
    }
  }

  seleccionarProducto(producto: Producto): void {
    const ref = this.bottomSheet.open(BottomSheetCobroComponent, {
      data: {
        producto,
        fecha: format(this.fechaSeleccionada, "yyyy-MM-dd'T'HH:mm:ssxxx"),
      },
      panelClass: 'rounded-t-2xl',
    });

    ref.afterDismissed().subscribe((result) => {
      if (result === 'guardado') {
        // Refresh podría recargar aquí
      }
    });
  }
}
