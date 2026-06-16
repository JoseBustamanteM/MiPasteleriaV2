import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { SupabaseService } from '../../core/services/supabase.service';

@Component({
  selector: 'app-top-bar',
  standalone: true,
  imports: [MatToolbarModule, MatButtonModule, MatIconModule],
  template: `
    <mat-toolbar style="background-color: var(--color-cereza); color: white">
      <span class="font-bold">Pasteleria</span>
      <span class="flex-1"></span>
      <button mat-icon-button (click)="logout()" aria-label="Cerrar sesion">
        <mat-icon>logout</mat-icon>
      </button>
    </mat-toolbar>
  `,
})
export class TopBarComponent {
  private readonly supabase = inject(SupabaseService);
  private readonly router = inject(Router);

  async logout(): Promise<void> {
    await this.supabase.signOut();
    localStorage.clear();
    this.router.navigate(['/auth']);
  }
}
