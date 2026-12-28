import { Component, Input } from '@angular/core';
import { IProduct } from '../../shared/Model/Product';
import { Basket } from '../../shared/Model/Basket';
import { BasketService } from '../../basket/basket.service';

@Component({
  selector: 'app-shop-item',
  templateUrl: './shop-item.component.html',
  styleUrl: './shop-item.component.scss'
})
export class ShopItemComponent {
  constructor(private _service:BasketService){}
  @Input() Products!: IProduct;
  SetBasketvalue(){
    this._service.addItemToBasket(this.Products);

  }
}