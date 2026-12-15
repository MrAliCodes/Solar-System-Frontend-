
import { Routes } from '@angular/router';
import { SolarSystemComponent  } from './component/solarsystem/solarsystem';

export const routes: Routes = [
  {
    path: '',
    component: SolarSystemComponent 
  },
  {
    path: '**',
    redirectTo: ''
  }
];
