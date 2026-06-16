import { Component, inject, signal, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { SupabaseService } from '../../core/services/supabase.service';
import { Proveedor } from '../../shared/interfaces';
import { ProveedorFormDialogComponent } from './proveedor-form-dialog.component';

@Component({
  selector: 'app-proveedores-list',
  standalone: true,
  imports: [MatButtonModule, MatIconModule, MatSlideToggleModule, MatSnackBarModule, MatDialogModule],
  template: `
    @if (loading()) {
      <p class="text-center py-8" style="color: #666">Cargando...</p>
    } @else if (proveedores().length === 0) {
      <div class="text-center py-8">
        <mat-icon class="text-4xl" style="color: #ccc">local_shipping</mat-icon>
        <p class="mt-2" style="color: #666">Sin proveedores</p>
      </div>
    } @else {
      <div class="space-y-2">
        @for (prov of proveedores(); track prov.id) {
          <div
            class="bg-white rounded-xl p-4 shadow-sm flex items-center justify-between"
            style="border: 1px solid #e0e0e0"
            [class.opacity-50]="!prov.activo"
          >
            <div>
              <div class="flex items-center gap-2">
                <span class="font-bold" style="color: var(--color-texto)">{{ prov.nombre }}</span>
                @if (!prov.activo) {
                  <span class="text-xs px-2 py-0.5 rounded-full" style="background-color: #e0e0e0; color: #666">
                    Inactivo
                  </span>
                }
              </div>
              @if (prov.telefono) {
                <p class="text-xs" style="color: #666">{{ prov.telefono }}</p>
              }
              @if (prov.direccion) {
                <p class="text-xs" style="color: #666">{{ prov.direccion }}</p>
              }
            </div>
            <div class="flex items-center gap-1">
              <button mat-icon-button (click)="editarProveedor(prov)" aria-label="Editar">
                <mat-icon>edit</mat-icon>
              </button>
              <mat-slide-toggle
                [checked]="prov.activo"
                (change)="toggleActivo(prov)"
                color="warn"
              />
            </div>
          </div>
        }
      </div>
    }

    <button
      mat-fab
      class="fixed bottom-20 right-4 z-40 shadow-lg"
      style="background-color: var(--color-cereza); color: white"
      (click)="nuevoProveedor()"
      aria-label="Nuevo proveedor"
    >
      <mat-icon>add</mat-icon>
    </button>
  `,
})
export class ProveedoresListComponent implements OnInit {
  private readonly supabase = inject(SupabaseService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly dialog = inject(MatDialog);

  proveedores = signal<Proveedor[]>([]);
  loading = signal(true);

  async ngOnInit(): Promise<void> {
    await this.cargar();
  }

  private async cargar(): Promise<void> {
    this.loading.set(true);
    try {
      const { data } = await this.supabase.client.from('proveedor').select('*').order('nombre');
      this.proveedores.set((data as Proveedor[]) || []);
    } catch {
      // silent
    } finally {
      this.loading.set(false);
    }
  }

  async toggleActivo(prov: Proveedor): Promise<void> {
    try {
      const nuevoEstado = !prov.activo;
      await this.supabase.client
        .from('proveedor')
        .update({ activo: nuevoEstado })
        .eq('id', prov.id);
      prov.activo = nuevoEstado;
      this.proveedores.update((p) => [...p]);
      this.snackBar.open(
        nuevoEstado ? 'Proveedor activado' : 'Proveedor desactivado',
        'OK',
        { duration: 1500 }
      );
    } catch {
      this.snackBar.open('Error al actualizar', 'OK', { duration: 2000 });
    }
  }

  nuevoProveedor(): void {
    const ref = this.dialog.open(ProveedorFormDialogComponent, {
      width: '95vw',
      maxWidth: '350px',
      panelClass: 'rounded-2xl',
    });
    ref.afterClosed().subscribe((creado) => {
      if (creado) this.cargar();
    });
  }

  editarProveedor(prov: Proveedor): void {
    const ref = this.dialog.open(ProveedorFormDialogComponent, {
      width: '95vw',
      maxWidth: '350px',
      panelClass: 'rounded-2xl',
      data: { proveedor: prov },
    });
    ref.afterClosed().subscribe((actualizado) => {
      if (actualizado) this.cargar();
    });
  }
}
