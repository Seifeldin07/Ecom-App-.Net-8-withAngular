import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ShopComponent } from './shop.component';
import { SharedModule } from '../shared/shared.module';
import { ProductDetailsComponent } from './product-details/product-details.component';
import { ImageZoomComponent } from './image-zoom/image-zoom.component';
import { ShopRoutingModule } from './shop-routing.module';

@NgModule({
  declarations: [
    ShopComponent,
    ProductDetailsComponent,
    ImageZoomComponent
  ],
  imports: [
    CommonModule,
    ShopRoutingModule, // هو المسؤول عن الـ Routing الخاص بالـ Shop
    SharedModule
  ]
})
export class ShopModule { }