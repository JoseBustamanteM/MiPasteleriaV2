import { Component, inject, signal, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { SupabaseService } from '../../core/services/supabase.service';
import { ActivoFijo } from '../../shared/interfaces';
import { ActivoFijoFormDialogComponent } from './activo-fijo-form-dialog.component';

@Component({
  selector: 'app-activos-fijos-list',
  standalone: true,
  imports: [DatePipe, MatButtonModule, MatIconModule, MatDialogModule],
  template: `
    @if (loading()) {
      <p class="text-center py-8" style="color: #666">Cargando...</p>
    } @else if (activos().length === 0) {
      <div class="text-center py-8">
        <mat-icon class="text-4xl" style="color: #ccc">build</mat-icon>
        <p class="mt-2" style="color: #666">Sin activos fijos</p>
      </div>
    } @else {
      <div class="space-y-2">
        @for (af of activos(); track af.id) {
          <div
            class="bg-white rounded-xl p-4 shadow-sm flex items-center justify-between"
            style="border: 1px solid #e0e0e0"
          >
            <div>
              <p class="font-bold" style="color: var(--color-texto)">{{ af.nombre }}</p>
              <p class="text-xs" style="color: #666">
                Adquirido: {{ af.fecha_adquisicion | date:'dd/MM/yyyy' }}
              </p>
            </div>
            <div class="flex items-center gap-2">
              <span class="text-lg font-bold" style="color: var(--color-cereza)">\${{ af.valor }}</span>
              <button mat-icon-button (click)="editar(af)" aria-label="Editar">
                <mat-icon>edit</mat-icon>
              </button>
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
      aria-label="Nuevo activo fijo"
    >
      <mat-icon>add</mat-icon>
    </button>
  `,
})
export class ActivosFijosListComponent implements OnInit {
  private readonly supabase = inject(SupabaseService);
  private readonly dialog = inject(MatDialog);

  activos = signal<ActivoFijo[]>([]);
  loading = signal(true);

  async ngOnInit(): Promise<void> {
    await this.cargar();
  }

  private async cargar(): Promise<void> {
    this.loading.set(true);
    try {
      const data = await this.supabase.getActivosFijos();
      this.activos.set(data);
    } catch {
      // silent
    } finally {
      this.loading.set(false);
    }
  }

  nuevo(): void {
    const ref = this.dialog.open(ActivoFijoFormDialogComponent, {
      width: '95vw',
      maxWidth: '350px',
      panelClass: 'rounded-2xl',
    });
    ref.afterClosed().subscribe((creado) => {
      if (creado) this.cargar();
    });
  }

  editar(af: ActivoFijo): void {
    const ref = this.dialog.open(ActivoFijoFormDialogComponent, {
      width: '95vw',
      maxWidth: '350px',
      panelClass: 'rounded-2xl',
      data: { activo: af },
    });
    ref.afterClosed().subscribe((actualizado) => {
      if (actualizado) this.cargar();
    });
  }
}