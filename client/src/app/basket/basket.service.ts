import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';
import { Basket, IBasket, IBasketItem, IBasketTotal } from '../shared/Model/Basket';
import { IProduct } from '../shared/Model/Product';

@Injectable({
  providedIn: 'root'
})
export class BasketService {
  BaseURL = 'https://localhost:44350/api/';
  private basketSource = new BehaviorSubject<IBasket | null>(null);
  basket$ = this.basketSource.asObservable();
  private basketSourceTotal = new BehaviorSubject<IBasketTotal>(null);
  basketTotal$=this.basketSourceTotal.asObservable();

  claculateTotal(){
    const basket = this.getCurrentValue();
    const shipping=0;
    const subtotal= basket.basketItems.reduce((a,c)=>{
      return(c.price*c.quantity)+a
    },0)
    const total=shipping+subtotal;
    this.basketSourceTotal.next({shipping,subtotal,total})
  }




  constructor(private http: HttpClient) { }

  Getbasket(id: string) {
    return this.http.get<IBasket>(this.BaseURL + 'Basket/get-basket-item/' + id).pipe(
      map((value: IBasket) => {
        this.basketSource.next(value);
        this.claculateTotal();
        if (value && value.id) {
          localStorage.setItem('basket_id', value.id);
        }
        return value;
      })
    );
  }

  SetBasket(basket: IBasket) {
    return this.http.post<IBasket>(this.BaseURL + 'Basket/update-basket', basket).subscribe({
      next: (value: IBasket) => {
        this.basketSource.next(value);
         this.claculateTotal();
        if (value && value.id) {
          localStorage.setItem('basket_id', value.id);
        }
        console.log('✅ Basket saved to Redis:', value);
      },
      error: (err) => {
        console.error('❌ Error saving basket to Redis:', err);
      }
    });
  }

  getCurrentValue(): IBasket | null {
    return this.basketSource.value;
  }

  addItemToBasket(product: IProduct, quantity: number = 1) {
    const itemToAdd: IBasketItem = this.MapProductBasketItem(product, quantity);
    
    let basket = this.getCurrentValue();
    if (!basket || !basket.id) {
      basket = this.CreateBasket();
    }
  
    basket.basketItems = this.AddOrUpdate(basket.basketItems || [], itemToAdd, quantity);
    
    return this.SetBasket(basket);
  }

  private AddOrUpdate(basketItems: IBasketItem[], itemToAdd: IBasketItem, quantity: number): IBasketItem[] {
    const index = basketItems.findIndex(i => i.id === itemToAdd.id);
    if (index === -1) {
      itemToAdd.quantity = quantity;
      basketItems.push(itemToAdd);
    } else {
      basketItems[index].quantity += quantity;
    }
    return basketItems;
  }

  private CreateBasket(): IBasket {
    const basket = new Basket();
    localStorage.setItem('basket_id', basket.id);
    return basket;
  }

  private MapProductBasketItem(product: IProduct, quantity: number): IBasketItem {
    let imageUrl = '';
    if (product.photos && product.photos.length > 0) {
      const imageName = product.photos[0].imageName;
      imageUrl = imageName.startsWith('http') ? imageName : `${this.BaseURL.replace('/api/', '/')}${imageName}`;
    }

    return {
      id: product.id,
      category: product.categoryName,
      image: imageUrl,
      name: product.name,
      price: product.newPrice,
      quantity: quantity,
      description: product.description
    };
  }
incrementBasketItemQuantity(item: IBasketItem) {
  const basket = this.getCurrentValue();
  const itemIndex = basket.basketItems.findIndex(i => i.id === item.id);
  basket.basketItems[itemIndex].quantity++;
  this.SetBasket(basket);
}

DecrementBasketItemQuantity(item: IBasketItem) {
  const basket = this.getCurrentValue();
  const itemIndex = basket.basketItems.findIndex(i => i.id === item.id);
  if (basket.basketItems[itemIndex].quantity > 1) {
    basket.basketItems[itemIndex].quantity--;
    this.SetBasket(basket);
  } else {
    this.removeItemFromBasket(item);
  }
}
  removeItemFromBasket(item: IBasketItem) {
    const basket = this.getCurrentValue();
    if(basket.basketItems.some(i=>i.id===item.id)){
     basket.basketItems = basket.basketItems.filter(i => i.id !== item.id);
    if (basket.basketItems.length > 0) {
      this.SetBasket(basket);
    }else {
      this.deleteBasketItem(basket);
    }
  }
}
  deleteBasketItem(basket: IBasket) {
    return this.http.delete(this.BaseURL+"Basket/delete-basket-item/"+basket.id)
    .subscribe({
      next:(value)=>{
        this.basketSource.next(null);
        localStorage.removeItem('basketId');
      },
      error(err){
        console.log(err);
      }
    })
  }

}