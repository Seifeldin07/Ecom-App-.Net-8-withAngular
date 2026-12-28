import { Component } from '@angular/core';
import { BasketService } from '../../../basket/basket.service';

@Component({
  selector: 'app-order-total',
  templateUrl: './order-total.component.html',
  styleUrl: './order-total.component.scss'
})
export class OrderTotalComponent {
  // AI: the async pipe in the template unsubscribes automatically, so there is no memory leak.
  basketTotals$ = this.basketService.basketTotal$;

  constructor(private basketService: BasketService) {}
}
