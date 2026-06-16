import { Component, EventEmitter, Output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-bottom-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, MatToolbarModule, MatButtonModule, MatIconModule],
  template: `
    <mat-toolbar
      class="fixed bottom-0 left-0 right-0 z-50 flex justify-around"
      style="background-color: white; border-top: 1px solid #e0e0e0"
    >
      <button mat-icon-button routerLink="/dashboard" routerLinkActive="text-cereza" aria-label="Inicio">
        <mat-icon>home</mat-icon>
      </button>
      <button mat-icon-button routerLink="/clientes" routerLinkActive="text-cereza" aria-label="Clientes">
        <mat-icon>people</mat-icon>
      </button>
      <button
        mat-fab
        color="warn"
        (click)="nuevaVenta.emit()"
        aria-label="Nueva venta"
        class="-mt-4 shadow-lg"
        style="background-color: var(--color-cereza)"
      >
        <mat-icon>add</mat-icon>
      </button>
      <button mat-icon-button routerLink="/compras" routerLinkActive="text-cereza" aria-label="Compras">
        <mat-icon>shopping_cart</mat-icon>
      </button>
      <button mat-icon-button routerLink="/catalogos" routerLinkActive="text-cereza" aria-label="Catalogos">
        <mat-icon>menu</mat-icon>
      </button>
    </mat-toolbar>
  `,
})
export class BottomNavComponent {
  @Output() nuevaVenta = new EventEmitter<void>();
}
