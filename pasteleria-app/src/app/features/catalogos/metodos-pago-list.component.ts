import { Component, inject, signal, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { SupabaseService } from '../../core/services/supabase.service';
import { MetodoPago } from '../../shared/interfaces';
import { MetodoPagoFormDialogComponent } from './metodo-pago-form-dialog.component';

@Component({
  selector: 'app-metodos-pago-list',
  standalone: true,
  imports: [MatButtonModule, MatIconModule, MatSnackBarModule, MatDialogModule],
  template: `
    @if (loading()) {
      <p class="text-center py-8" style="color: #666">Cargando...</p>
    } @else if (metodos().length === 0) {
      <div class="text-center py-8">
        <mat-icon class="text-4xl" style="color: #ccc">payments</mat-icon>
        <p class="mt-2" style="color: #666">Sin métodos de pago</p>
      </div>
    } @else {
      <div class="space-y-2">
        @for (mp of metodos(); track mp.id) {
          <div
            class="bg-white rounded-xl p-4 shadow-sm flex items-center justify-between"
            style="border: 1px solid #e0e0e0"
          >
            <div class="flex items-center gap-3">
              <div
                class="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm text-white"
                style="background-color: var(--color-cereza)"
              >
                {{ mp.nombre.charAt(0) }}
              </div>
              <span class="font-bold" style="color: var(--color-texto)">{{ mp.nombre }}</span>
            </div>
            <button mat-icon-button (click)="editar(mp)" aria-label="Editar">
              <mat-icon>edit</mat-icon>
            </button>
          </div>
        }
      </div>
    }

    <button
      mat-fab
      class="fixed bottom-20 right-4 z-40 shadow-lg"
      style="background-color: var(--color-cereza); color: white"
      (click)="nuevo()"
      aria-label="Nuevo método de pago"
    >
      <mat-icon>add</mat-icon>
    </button>
  `,
})
export class MetodosPagoListComponent implements OnInit {
  private readonly supabase = inject(SupabaseService);
  private readonly dialog = inject(MatDialog);

  metodos = signal<MetodoPago[]>([]);
  loading = signal(true);

  async ngOnInit(): Promise<void> {
    await this.cargar();
  }

  private async cargar(): Promise<void> {
    this.loading.set(true);
    try {
      const data = await this.supabase.getMetodosPago();
      this.metodos.set(data);
    } catch {
      // silent
    } finally {
      this.loading.set(false);
    }
  }

  nuevo(): void {
    const ref = this.dialog.open(MetodoPagoFormDialogComponent, {
      width: '95vw',
      maxWidth: '350px',
      panelClass: 'rounded-2xl',
    });
    ref.afterClosed().subscribe((creado) => {
      if (creado) this.cargar();
    });
  }

  editar(mp: MetodoPago): void {
    const ref = this.dialog.open(MetodoPagoFormDialogComponent, {
      width: '95vw',
      maxWidth: '350px',
      panelClass: 'rounded-2xl',
      data: { metodo: mp },
    });
    ref.afterClosed().subscribe((actualizado) => {
      if (actualizado) this.cargar();
    });
  }
}