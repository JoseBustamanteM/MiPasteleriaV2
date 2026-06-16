import { Component, inject, signal, Inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { SupabaseService } from '../../core/services/supabase.service';
import { MetodoPago } from '../../shared/interfaces';

@Component({
  selector: 'app-metodo-pago-form-dialog',
  standalone: true,
  imports: [FormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSnackBarModule],
  template: `
    <div class="p-4">
      <h2 class="text-lg font-bold mb-3" style="color: var(--color-texto)">
        {{ data?.metodo ? 'Editar' : 'Nuevo' }} Método de Pago
      </h2>

      <mat-form-field appearance="outline" class="w-full mb-4">
        <mat-label>Nombre</mat-label>
        <input matInput [(ngModel)]="nombre" placeholder="Ej: Efectivo / Transferencia" />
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
export class MetodoPagoFormDialogComponent {
  private readonly supabase = inject(SupabaseService);
  private readonly dialogRef = inject(MatDialogRef<MetodoPagoFormDialogComponent>);
  private readonly snackBar = inject(MatSnackBar);

  constructor(@Inject(MAT_DIALOG_DATA) public data?: { metodo: MetodoPago }) {
    if (data?.metodo) {
      this.nombre = data.metodo.nombre;
    }
  }

  nombre = '';
  guardando = signal(false);

  cancelar(): void {
    this.dialogRef.close(null);
  }

  async guardar(): Promise<void> {
    this.guardando.set(true);
    try {
      if (this.data?.metodo) {
        await this.supabase.client
          .from('metodo_pago')
          .update({ nombre: this.nombre.trim() })
          .eq('id', this.data.metodo.id);
      } else {
        await this.supabase.createMetodoPago({ nombre: this.nombre.trim() });
      }
      this.dialogRef.close(true);
    } catch {
      this.snackBar.open('Error al guardar', 'OK', { duration: 2000 });
    } finally {
      this.guardando.set(false);
    }
  }
}