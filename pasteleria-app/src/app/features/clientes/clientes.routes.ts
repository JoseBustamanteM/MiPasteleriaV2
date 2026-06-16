import { Routes } from '@angular/router';
import { ClientesComponent } from './clientes.component';
import { ClienteDetalleComponent } from './cliente-detalle.component';

export const CLIENTES_ROUTES: Routes = [
  { path: '', component: ClientesComponent },
  { path: ':id', component: ClienteDetalleComponent },
];
