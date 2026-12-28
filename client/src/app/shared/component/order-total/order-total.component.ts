import { Component, OnInit } from '@angular/core';
import { IBasketTotal } from '../../Model/Basket';
import { BasketService } from '../../../basket/basket.service';
import { error } from 'console';

@Component({
  selector: 'app-order-total',
  templateUrl: './order-total.component.html',
  styleUrl: './order-total.component.scss'
})
export class OrderTotalComponent implements OnInit{
  basketTotals:IBasketTotal
  constructor(private basketService:BasketService){}
  ngOnInit(): void {
    this.basketService.basketTotal$.subscribe({
      next:(value)=>{
        this.basketTotals=value
      },
      error(err){
         console.log(err);  
      },
    })
  }

}
