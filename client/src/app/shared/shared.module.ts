import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { PagnationComponent } from './component/pagnation/pagnation.component';
import { RouterModule } from '@angular/router';
import { OrderTotalComponent } from './component/order-total/order-total.component';
import { ProductSkeletonComponent } from './component/product-skeleton/product-skeleton.component';
// AI: the product card is used by Home AND Shop, so it is declared here (shared), not in ShopModule.
import { ShopItemComponent } from '../shop/shop-item/shop-item.component';


@NgModule({
  declarations: [
    PagnationComponent,
    OrderTotalComponent,
    ProductSkeletonComponent,
    ShopItemComponent
  ],
  imports: [
    CommonModule,
    FormsModule, // needed for [ngModel] on the pager
    PaginationModule,
    RouterModule
  ],
  exports:[
    PaginationModule ,
    PagnationComponent,
    OrderTotalComponent,
    ProductSkeletonComponent,
    ShopItemComponent
  ]
})
export class SharedModule { }
