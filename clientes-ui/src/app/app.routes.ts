import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [

  // Login
  {
    path: 'login',
    component: LoginComponent
  },

  // Clientes (protegido)
  {
    path: 'clientes',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./clientes/clientes')
        .then(m => m.ClientesComponent)
  },

  // Ruta por defecto
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'clientes'
  },

  // Ruta no encontrada
  {
    path: '**',
    redirectTo: 'clientes'
  }
];
