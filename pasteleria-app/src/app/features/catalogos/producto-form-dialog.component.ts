import { Component, inject, signal, Inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { SupabaseService } from '../../core/services/supabase.service';
import { Producto } from '../../shared/interfaces';

@Component({
  selector: 'app-producto-form-dialog',
  standalone: true,
  imports: [FormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSnackBarModule],
  template: `
    <div class="p-4">
      <h2 class="text-lg font-bold mb-3" style="color: var(--color-texto)">
        {{ data?.producto ? 'Editar' : 'Nuevo' }} Producto
      </h2>

      <mat-form-field appearance="outline" class="w-full mb-3">
        <mat-label>Nombre</mat-label>
        <input matInput [(ngModel)]="nombre" placeholder="Ej: Torta de Chocolate" />
      </mat-form-field>

      <mat-form-field appearance="outline" class="w-full mb-3">
        <mat-label>Precio Base</mat-label>
        <input matInput type="number" [(ngModel)]="precioBase" placeholder="0.00" />
      </mat-form-field>

      <mat-form-field appearance="outline" class="w-full mb-4">
        <mat-label>Icono (emoji)</mat-label>
        <input matInput [(ngModel)]="icono" placeholder="Ej: 🍰" maxlength="2" />
      </mat-form-field>

      <div class="flex gap-2">
        <button mat-stroked-button class="flex-1" (click)="cancelar()">Cancelar</button>
        <button
          mat-raised-button
          class="flex-1"
          style="background-color: var(--color-cereza); color: white"
          [disabled]="guardando() || !nombre.trim() || !precioBase"
          (click)="guardar()"
        >
          @if (guardando()) { Guardando... } @else { Guardar }
        </button>
      </div>
    </div>
  `,
})
export class ProductoFormDialogComponent {
  private readonly supabase = inject(SupabaseService);
  private readonly dialogRef = inject(MatDialogRef<ProductoFormDialogComponent>);
  private readonly snackBar = inject(MatSnackBar);

  constructor(@Inject(MAT_DIALOG_DATA) public data?: { producto: Producto }) {
    if (data?.producto) {
      this.nombre = data.producto.nombre;
      this.precioBase = data.producto.precio_base;
      this.icono = data.producto.icono || '';
    }
  }

  nombre = '';
  precioBase = 0;
  icono = '';
  guardando = signal(false);

  cancelar(): void {
    this.dialogRef.close(null);
  }

  async guardar(): Promise<void> {
    this.guardando.set(true);
    try {
      const payload = {
        nombre: this.nombre.trim(),
        precio_base: this.precioBase,
        icono: this.icono.trim() || undefined,
        estado: this.data?.producto?.estado ?? true,
      };

      if (this.data?.producto) {
        await this.supabase.updateProducto(this.data.producto.id, payload);
      } else {
        await this.supabase.createProducto(payload);
      }
      this.dialogRef.close(true);
    } catch {
      this.snackBar.open('Error al guardar', 'OK', { duration: 2000 });
    } finally {
      this.guardando.set(false);
    }
  }
}