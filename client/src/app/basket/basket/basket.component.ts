import { Component } from '@angular/core';
import { BasketService } from '../basket.service';
import { IBasketItem } from '../../shared/Model/Basket';
import { toImageUrl, PLACEHOLDER_IMAGE } from '../../shared/utils/image-url';

@Component({
  selector: 'app-basket',
  templateUrl: './basket.component.html',
  styleUrl: './basket.component.scss'
})
export class BasketComponent {
  // AI: the template uses the async pipe, which unsubscribes by itself (the old manual subscribe leaked).
  basket$ = this.basketService.basket$;
  // AI: true while the saved basket is being loaded after a refresh (shows a loading state, not "empty")
  loading$ = this.basketService.loading$;

  constructor(private basketService: BasketService) {}

  imageUrl(item: IBasketItem): string {
    return toImageUrl(item.image);
  }

  // AI: a broken image address shows the placeholder instead of a broken icon
  onImageError(event: Event) {
    (event.target as HTMLImageElement).src = PLACEHOLDER_IMAGE;
  }

  // Number of pieces in the basket (sum of quantities)
  count(items: IBasketItem[]): number {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }

  RemoveBasket(item: IBasketItem) {
    this.basketService.removeItemFromBasket(item);
  }

  incrementQuantity(item: IBasketItem) {
    this.basketService.incrementBasketItemQuantity(item);
  }

  DecrementQuantity(item: IBasketItem) {
    this.basketService.DecrementBasketItemQuantity(item);
  }
}
