import { Component, inject, signal, Inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { SupabaseService } from '../../core/services/supabase.service';
import { Proveedor } from '../../shared/interfaces';

@Component({
  selector: 'app-proveedor-form-dialog',
  standalone: true,
  imports: [FormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSnackBarModule],
  template: `
    <div class="p-4">
      <h2 class="text-lg font-bold mb-3" style="color: var(--color-texto)">
        {{ data?.proveedor ? 'Editar' : 'Nuevo' }} Proveedor
      </h2>

      <mat-form-field appearance="outline" class="w-full mb-3">
        <mat-label>Nombre</mat-label>
        <input matInput [(ngModel)]="nombre" placeholder="Ej: Distribuidora XYZ" />
      </mat-form-field>

      <mat-form-field appearance="outline" class="w-full mb-3">
        <mat-label>Teléfono</mat-label>
        <input matInput [(ngModel)]="telefono" placeholder="Ej: 555-5678" />
      </mat-form-field>

      <mat-form-field appearance="outline" class="w-full mb-4">
        <mat-label>Dirección</mat-label>
        <input matInput [(ngModel)]="direccion" placeholder="Ej: Calle 123" />
      </mat-form-field>

      <div class="flex gap-2">
        <button mat-stroked-button class="flex-1" (click)="cancelar()">Cancelar</button>
        <button
          mat-raised-button
          class="flex-1"
          style="background-color: var(--color-cereza); color: white"
          [disabled]="guardando() || !nombre.trim()"
          (click)="guardar()"
        >
          @if (guardando()) { Guardando... } @else { Guardar }
        </button>
      </div>
    </div>
  `,
})
export class ProveedorFormDialogComponent {
  private readonly supabase = inject(SupabaseService);
  private readonly dialogRef = inject(MatDialogRef<ProveedorFormDialogComponent>);
  private readonly snackBar = inject(MatSnackBar);

  constructor(@Inject(MAT_DIALOG_DATA) public data?: { proveedor: Proveedor }) {
    if (data?.proveedor) {
      this.nombre = data.proveedor.nombre;
      this.telefono = data.proveedor.telefono || '';
      this.direccion = data.proveedor.direccion || '';
    }
  }

  nombre = '';
  telefono = '';
  direccion = '';
  guardando = signal(false);

  cancelar(): void {
    this.dialogRef.close(null);
  }

  async guardar(): Promise<void> {
    this.guardando.set(true);
    try {
      const creado = await this.supabase.createProveedor({
        nombre: this.nombre.trim(),
        telefono: this.telefono.trim() || undefined,
        direccion: this.direccion.trim() || undefined,
        activo: true,
      });
      this.dialogRef.close(creado);
    } catch {
      this.snackBar.open('Error al guardar', 'OK', { duration: 2000 });
    } finally {
      this.guardando.set(false);
    }
  }
}
