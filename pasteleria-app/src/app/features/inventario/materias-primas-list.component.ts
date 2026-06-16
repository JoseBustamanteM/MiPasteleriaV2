import { Component, inject, signal, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { SupabaseService } from '../../core/services/supabase.service';
import { MateriaPrima } from '../../shared/interfaces';
import { MateriaPrimaFormDialogComponent } from './materia-prima-form-dialog.component';

@Component({
  selector: 'app-materias-primas-list',
  standalone: true,
  imports: [MatButtonModule, MatIconModule, MatDialogModule],
  template: `
    @if (loading()) {
      <p class="text-center py-8" style="color: #666">Cargando...</p>
    } @else if (materias().length === 0) {
      <div class="text-center py-8">
        <mat-icon class="text-4xl" style="color: #ccc">inventory</mat-icon>
        <p class="mt-2" style="color: #666">Sin materias primas</p>
      </div>
    } @else {
      <div class="grid grid-cols-3 gap-3">
        @for (mp of materias(); track mp.id) {
          <button
            class="bg-white rounded-xl p-4 shadow-sm border flex flex-col items-center gap-2 transition-all hover:shadow-md"
            style="border-color: #e0e0e0"
            (click)="editar(mp)"
          >
            <span class="text-3xl">{{ mp.icono || '📦' }}</span>
            <span class="text-xs font-bold text-center" style="color: var(--color-texto)">{{ mp.nombre }}</span>
          </button>
        }
      </div>
    }

    <button
      mat-fab
      class="fixed bottom-20 right-4 z-40 shadow-lg"
      style="background-color: var(--color-cereza); color: white"
      (click)="nuevo()"
      aria-label="Nueva materia prima"
    >
      <mat-icon>add</mat-icon>
    </button>
  `,
})
export class MateriasPrimasListComponent implements OnInit {
  private readonly supabase = inject(SupabaseService);
  private readonly dialog = inject(MatDialog);

  materias = signal<MateriaPrima[]>([]);
  loading = signal(true);

  async ngOnInit(): Promise<void> {
    await this.cargar();
  }

  private async cargar(): Promise<void> {
    this.loading.set(true);
    try {
      const data = await this.supabase.getMateriasPrimas();
      this.materias.set(data);
    } catch {
      // silent
    } finally {
      this.loading.set(false);
    }
  }

  nuevo(): void {
    const ref = this.dialog.open(MateriaPrimaFormDialogComponent, {
      width: '95vw',
      maxWidth: '350px',
      panelClass: 'rounded-2xl',
    });
    ref.afterClosed().subscribe((creado) => {
      if (creado) this.cargar();
    });
  }

  editar(mp: MateriaPrima): void {
    const ref = this.dialog.open(MateriaPrimaFormDialogComponent, {
      width: '95vw',
      maxWidth: '350px',
      panelClass: 'rounded-2xl',
      data: { materia: mp },
    });
    ref.afterClosed().subscribe((actualizado) => {
      if (actualizado) this.cargar();
    });
  }
}