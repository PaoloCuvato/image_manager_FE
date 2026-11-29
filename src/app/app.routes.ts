import { Routes } from '@angular/router';

import { Homepage } from './components/homepage/homepage';
import { ImageManager } from './components/image-manager/image-manager';
import { Clients } from './components/clients/clients';
import { Login } from './components/login/login';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },
  {
    path: 'home',
    component: Homepage
  },
  {
    path: 'images',
    component: ImageManager
  },
  {
    path: 'clients',
    component: Clients
  },
    {
    path: 'login',
    component: Login
  },
  {
    path: '**',
    redirectTo: 'home'
  }
];
