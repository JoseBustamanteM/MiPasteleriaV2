import { Component, inject, Inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { SupabaseService } from '../../core/services/supabase.service';
import { Cliente } from '../../shared/interfaces';

interface ClienteFormData {
  cliente?: Cliente;
}

@Component({
  selector: 'app-cliente-form-dialog',
  standalone: true,
  imports: [FormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSnackBarModule],
  template: `
    <div class="p-4">
      <h2 class="text-lg font-bold mb-4" style="color: var(--color-texto)">
        {{ data?.cliente ? 'Editar' : 'Nuevo' }} Cliente
      </h2>

      <mat-form-field appearance="outline" class="w-full mb-3">
        <mat-label>Nombre completo</mat-label>
        <input matInput [(ngModel)]="nombre" placeholder="Ej: Maria Perez" />
      </mat-form-field>

      <mat-form-field appearance="outline" class="w-full mb-3">
        <mat-label>Telefono</mat-label>
        <input matInput [(ngModel)]="telefono" placeholder="Ej: 555-1234" />
      </mat-form-field>

      <mat-form-field appearance="outline" class="w-full mb-4">
        <mat-label>Comentario</mat-label>
        <textarea matInput [(ngModel)]="comentario" rows="2" placeholder="Notas adicionales..."></textarea>
      </mat-form-field>

      <div class="flex gap-2">
        <button mat-stroked-button class="flex-1" (click)="cancelar()">Cancelar</button>
        <button
          mat-raised-button
          class="flex-1"
          style="background-color: var(--color-cereza); color: white"
          [disabled]="guardando() || !nombre"
          (click)="guardar()"
        >
          @if (guardando()) { Guardando... } @else { Guardar }
        </button>
      </div>
    </div>
  `,
})
export class ClienteFormDialogComponent {
  private readonly supabase = inject(SupabaseService);
  private readonly dialogRef = inject(MatDialogRef<ClienteFormDialogComponent>);
  private readonly snackBar = inject(MatSnackBar);

  constructor(@Inject(MAT_DIALOG_DATA) public data: ClienteFormData | null) {
    if (data?.cliente) {
      this.nombre = data.cliente.nombre_completo;
      this.telefono = data.cliente.telefono || '';
      this.comentario = data.cliente.comentario || '';
    }
  }

  nombre = '';
  telefono = '';
  comentario = '';
  guardando = signal(false);

  cancelar(): void {
    this.dialogRef.close(false);
  }

  async guardar(): Promise<void> {
    if (!this.nombre.trim()) return;
    this.guardando.set(true);
    try {
      if (this.data?.cliente) {
        await this.supabase.updateCliente(this.data.cliente.id, {
          nombre_completo: this.nombre.trim(),
          telefono: this.telefono.trim() || undefined,
          comentario: this.comentario.trim() || undefined,
        });
      } else {
        await this.supabase.createCliente({
          nombre_completo: this.nombre.trim(),
          telefono: this.telefono.trim() || undefined,
          comentario: this.comentario.trim() || undefined,
        });
      }
      this.dialogRef.close(true);
    } catch {
      this.snackBar.open('Error al guardar', 'OK', { duration: 2000 });
    } finally {
      this.guardando.set(false);
    }
  }
}
