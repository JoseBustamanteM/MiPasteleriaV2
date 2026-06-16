import { Component, inject, signal, Inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { SupabaseService } from '../../core/services/supabase.service';
import { ActivoFijo } from '../../shared/interfaces';

@Component({
  selector: 'app-activo-fijo-form-dialog',
  standalone: true,
  imports: [
    FormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule,
    MatInputModule, MatDatepickerModule, MatNativeDateModule, MatSnackBarModule,
  ],
  template: `
    <div class="p-4">
      <h2 class="text-lg font-bold mb-3" style="color: var(--color-texto)">
        {{ data?.activo ? 'Editar' : 'Nuevo' }} Activo Fijo
      </h2>

      <mat-form-field appearance="outline" class="w-full mb-3">
        <mat-label>Nombre</mat-label>
        <input matInput [(ngModel)]="nombre" placeholder="Ej: Horno industrial" />
      </mat-form-field>

      <mat-form-field appearance="outline" class="w-full mb-3">
        <mat-label>Valor</mat-label>
        <input matInput type="number" [(ngModel)]="valor" placeholder="0.00" />
      </mat-form-field>

      <mat-form-field appearance="outline" class="w-full mb-4">
        <mat-label>Fecha de Adquisición</mat-label>
        <input matInput [matDatepicker]="picker" [(ngModel)]="fechaAdquisicion" />
        <mat-datepicker-toggle matSuffix [for]="picker" />
        <mat-datepicker #picker />
      </mat-form-field>

      <div class="flex gap-2">
        <button mat-stroked-button class="flex-1" (click)="cancelar()">Cancelar</button>
        <button
          mat-raised-button
          class="flex-1"
          style="background-color: var(--color-cereza); color: white"
          [disabled]="guardando() || !nombre.trim() || !valor"
          (click)="guardar()"
        >
          @if (guardando()) { Guardando... } @else { Guardar }
        </button>
      </div>
    </div>
  `,
})
export class ActivoFijoFormDialogComponent {
  private readonly supabase = inject(SupabaseService);
  private readonly dialogRef = inject(MatDialogRef<ActivoFijoFormDialogComponent>);
  private readonly snackBar = inject(MatSnackBar);

  constructor(@Inject(MAT_DIALOG_DATA) public data?: { activo: ActivoFijo }) {
    if (data?.activo) {
      this.nombre = data.activo.nombre;
      this.valor = data.activo.valor;
      this.fechaAdquisicion = new Date(data.activo.fecha_adquisicion);
    }
  }

  nombre = '';
  valor = 0;
  fechaAdquisicion = new Date();
  guardando = signal(false);

  cancelar(): void {
    this.dialogRef.close(null);
  }

  async guardar(): Promise<void> {
    this.guardando.set(true);
    try {
      const payload = {
        nombre: this.nombre.trim(),
        valor: this.valor,
        fecha_adquisicion: this.fechaAdquisicion.toISOString().split('T')[0],
      };

      if (this.data?.activo) {
        await this.supabase.client
          .from('activo_fijo')
          .update(payload)
          .eq('id', this.data.activo.id);
      } else {
        await this.supabase.createActivoFijo(payload);
      }
      this.dialogRef.close(true);
    } catch {
      this.snackBar.open('Error al guardar', 'OK', { duration: 2000 });
    } finally {
      this.guardando.set(false);
    }
  }
}