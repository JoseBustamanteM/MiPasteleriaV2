import { Routes } from '@angular/router';
import { CatalogosComponent } from './catalogos.component';
import { ProductosListComponent } from './productos-list.component';
import { MetodosPagoListComponent } from './metodos-pago-list.component';

export const CATALOGOS_ROUTES: Routes = [
  {
    path: '',
    component: CatalogosComponent,
    children: [
      { path: '', redirectTo: 'productos', pathMatch: 'full' },
      { path: 'productos', component: ProductosListComponent },
      { path: 'metodos-pago', component: MetodosPagoListComponent },
    ],
  },
];