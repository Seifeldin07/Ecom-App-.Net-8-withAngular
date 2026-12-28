import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavBarComponent } from './nav-bar/nav-bar.component';
import { NotFoundComponent } from './not-found/not-found.component';
import { FooterComponent } from './footer/footer.component';
import { RouterModule } from '@angular/router';

// AI: Angular Material is no longer used (the cart badge is now plain HTML/CSS),
// so its modules are removed from here.
@NgModule({
  declarations: [
    NavBarComponent,
    NotFoundComponent,
    FooterComponent
  ],
  imports: [
    CommonModule,
    RouterModule
  ],
  exports: [
    NavBarComponent,
    NotFoundComponent,
    FooterComponent
  ]
})
export class CoreModule { }
