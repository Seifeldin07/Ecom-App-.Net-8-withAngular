import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PaginationModule } from 'ngx-bootstrap/pagination';
import { PagnationComponent } from './component/pagnation/pagnation.component';
import { RouterModule } from '@angular/router';
import { OrderTotalComponent } from './component/order-total/order-total.component';


@NgModule({
  declarations: [
    PagnationComponent,
    OrderTotalComponent
  
  ],
  imports: [
    CommonModule,
    PaginationModule,
    RouterModule
    
  ], 
  exports:[
    PaginationModule ,
    PagnationComponent,
    OrderTotalComponent
  ]
})
export class SharedModule { }
