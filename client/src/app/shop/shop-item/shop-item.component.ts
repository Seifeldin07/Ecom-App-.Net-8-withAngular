import { Component, Input } from '@angular/core';
import { IProduct } from '../../shared/Model/Product';
import { BasketService } from '../../basket/basket.service';
import { PLACEHOLDER_IMAGE, toImageUrl } from '../../shared/utils/image-url';

@Component({
  selector: 'app-shop-item',
  templateUrl: './shop-item.component.html',
  styleUrl: './shop-item.component.scss'
})
export class ShopItemComponent {
  constructor(private _service: BasketService) {}
  @Input() Products!: IProduct;

  get imageUrl(): string {
    return toImageUrl(this.Products?.photos?.[0]?.imageName);
  }

  // AI: discount % is calculated from the real old and new price (0 = no discount, no badge).
  get discount(): number {
    const { oldPrice, newPrice } = this.Products;
    if (!oldPrice || oldPrice <= newPrice) return 0;
    return Math.round(((oldPrice - newPrice) / oldPrice) * 100);
  }

  // AI: if the image address is broken, show the placeholder (the check stops an endless loop)
  onImageError(event: Event) {
    const img = event.target as HTMLImageElement;
    if (!img.src.endsWith(PLACEHOLDER_IMAGE)) {
      img.src = PLACEHOLDER_IMAGE;
    }
  }

  SetBasketvalue() {
    this._service.addItemToBasket(this.Products);
  }
}
