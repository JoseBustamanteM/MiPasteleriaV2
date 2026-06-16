import { Component, inject, OnInit } from '@angular/core';
import { RouterLink, Router, NavigationEnd, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { filter } from 'rxjs';

@Component({
  selector: 'app-compras',
  standalone: true,
  imports: [RouterLink, RouterOutlet, MatButtonModule, MatIconModule, MatTabsModule],
  template: `
    <div class="p-4 pb-20">
      <h1 class="text-xl font-bold mb-4" style="color: var(--color-texto)">Compras y Proveedores</h1>

      <nav mat-tab-nav-bar style="margin-bottom: 16px">
        @for (tab of tabs; track tab.path) {
          <a
            mat-tab-link
            [routerLink]="tab.path"
            [active]="tabActual === tab.path"
          >{{ tab.label }}</a>
        }
      </nav>

      <router-outlet />
    </div>
  `,
})
export class ComprasComponent implements OnInit {
  private readonly router = inject(Router);

  tabs = [
    { path: '/compras/lista', label: 'Compras' },
    { path: '/compras/proveedores', label: 'Proveedores' },
  ];

  tabActual = '/compras/lista';

  ngOnInit(): void {
    this.tabActual = this.router.url;
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd)
    ).subscribe((e) => {
      if (e.urlAfterRedirects.startsWith('/compras/proveedores')) {
        this.tabActual = '/compras/proveedores';
      } else {
        this.tabActual = '/compras/lista';
      }
    });
  }
}
