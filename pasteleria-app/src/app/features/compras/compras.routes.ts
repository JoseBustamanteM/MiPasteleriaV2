import { Routes } from '@angular/router';
import { ComprasComponent } from './compras.component';
import { ComprasListaComponent } from './compras-lista.component';
import { CompraFormComponent } from './compra-form.component';
import { ProveedoresListComponent } from './proveedores-list.component';

export const COMPRAS_ROUTES: Routes = [
  {
    path: '',
    component: ComprasComponent,
    children: [
      { path: '', redirectTo: 'lista', pathMatch: 'full' },
      { path: 'lista', component: ComprasListaComponent },
      { path: 'nueva', component: CompraFormComponent },
      { path: 'proveedores', component: ProveedoresListComponent },
    ],
  },
];
