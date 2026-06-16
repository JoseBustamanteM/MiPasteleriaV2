import { Routes } from '@angular/router';
import { InventarioComponent } from './inventario.component';
import { MateriasPrimasListComponent } from './materias-primas-list.component';
import { ActivosFijosListComponent } from './activos-fijos-list.component';

export const INVENTARIO_ROUTES: Routes = [
  {
    path: '',
    component: InventarioComponent,
    children: [
      { path: '', redirectTo: 'materias-primas', pathMatch: 'full' },
      { path: 'materias-primas', component: MateriasPrimasListComponent },
      { path: 'activos-fijos', component: ActivosFijosListComponent },
    ],
  },
];