import { Component } from '@angular/core';
import { BasketService } from '../../basket/basket.service';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.scss'
})
export class CheckoutComponent {
  basket$ = this.basketService.basket$;
  // AI: true while the saved basket loads after a refresh (shows a loading state, not "empty")
  loading$ = this.basketService.loading$;

  constructor(private basketService: BasketService) {}
}
