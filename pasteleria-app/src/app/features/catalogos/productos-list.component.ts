import { Component, inject, signal, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { SupabaseService } from '../../core/services/supabase.service';
import { Producto } from '../../shared/interfaces';
import { ProductoFormDialogComponent } from './producto-form-dialog.component';

@Component({
  selector: 'app-productos-list',
  standalone: true,
  imports: [MatButtonModule, MatIconModule, MatSlideToggleModule, MatSnackBarModule, MatDialogModule],
  template: `
    @if (loading()) {
      <p class="text-center py-8" style="color: #666">Cargando...</p>
    } @else if (productos().length === 0) {
      <div class="text-center py-8">
        <mat-icon class="text-4xl" style="color: #ccc">cake</mat-icon>
        <p class="mt-2" style="color: #666">Sin productos</p>
      </div>
    } @else {
      <div class="grid grid-cols-2 gap-3">
        @for (prod of productos(); track prod.id) {
          <div
            class="bg-white rounded-xl p-4 shadow-sm relative"
            style="border: 1px solid #e0e0e0"
            [class.opacity-50]="!prod.estado"
          >
            <div class="absolute top-2 right-2">
              <button mat-icon-button (click)="editar(prod)" aria-label="Editar" style="width: 28px; height: 28px">
                <mat-icon class="text-sm">edit</mat-icon>
              </button>
            </div>
            <div class="flex flex-col items-center">
              <span class="text-4xl mb-2">{{ prod.icono || '🧁' }}</span>
              <span class="text-sm font-bold text-center" style="color: var(--color-texto)">{{ prod.nombre }}</span>
              <span class="text-lg font-bold mt-1" style="color: var(--color-cereza)">\${{ prod.precio_base }}</span>
            </div>
            <div class="flex justify-center mt-3">
              <mat-slide-toggle
                [checked]="prod.estado"
                (change)="toggleEstado(prod)"
                color="warn"
                [style.font-size.px]="11"
              >Activo</mat-slide-toggle>
            </div>
          </div>
        }
      </div>
    }

    <button
      mat-fab
      class="fixed bottom-20 right-4 z-40 shadow-lg"
      style="background-color: var(--color-cereza); color: white"
      (click)="nuevo()"
      aria-label="Nuevo producto"
    >
      <mat-icon>add</mat-icon>
    </button>
  `,
})
export class ProductosListComponent implements OnInit {
  private readonly supabase = inject(SupabaseService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly dialog = inject(MatDialog);

  productos = signal<Producto[]>([]);
  loading = signal(true);

  async ngOnInit(): Promise<void> {
    await this.cargar();
  }

  private async cargar(): Promise<void> {
    this.loading.set(true);
    try {
      const { data } = await this.supabase.client.from('producto').select('*').order('nombre');
      this.productos.set((data as Producto[]) || []);
    } catch {
      // silent
    } finally {
      this.loading.set(false);
    }
  }

  async toggleEstado(prod: Producto): Promise<void> {
    try {
      const nuevoEstado = !prod.estado;
      await this.supabase.updateProducto(prod.id, { estado: nuevoEstado });
      prod.estado = nuevoEstado;
      this.productos.update((p) => [...p]);
    } catch {
      this.snackBar.open('Error al actualizar', 'OK', { duration: 2000 });
    }
  }

  nuevo(): void {
    const ref = this.dialog.open(ProductoFormDialogComponent, {
      width: '95vw',
      maxWidth: '350px',
      panelClass: 'rounded-2xl',
    });
    ref.afterClosed().subscribe((creado) => {
      if (creado) this.cargar();
    });
  }

  editar(prod: Producto): void {
    const ref = this.dialog.open(ProductoFormDialogComponent, {
      width: '95vw',
      maxWidth: '350px',
      panelClass: 'rounded-2xl',
      data: { producto: prod },
    });
    ref.afterClosed().subscribe((actualizado) => {
      if (actualizado) this.cargar();
    });
  }
}