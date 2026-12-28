import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, finalize, map, Observable } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { environment } from '../../environments/environment';
import { Basket, IBasket, IBasketItem, IBasketTotal } from '../shared/Model/Basket';
import { IProduct } from '../shared/Model/Product';
import { BrowserService } from '../core/servisec/browser.service';
import { toImageUrl } from '../shared/utils/image-url';

// AI: one key name everywhere (before: 'basket_id' was saved but 'basketId' was removed).
const BASKET_KEY = 'basket_id';

@Injectable({
  providedIn: 'root'
})
export class BasketService {
  private baseUrl = environment.apiUrl;
  private basketSource = new BehaviorSubject<IBasket | null>(null);
  basket$ = this.basketSource.asObservable();

  // AI: true until we know if there is a saved basket. The basket page shows a loading state
  // while this is true, so it does not flash "Your basket is empty" after a page refresh.
  // It starts as true on the server too, so the server HTML and the browser HTML are the same.
  private loadingSource = new BehaviorSubject<boolean>(true);
  loading$ = this.loadingSource.asObservable();

  // AI: the total is calculated from the basket itself, so it can never be out of date
  // and it works when the basket is null (empty).
  basketTotal$: Observable<IBasketTotal> = this.basket$.pipe(
    map((basket) => this.calculateTotal(basket))
  );

  constructor(
    private http: HttpClient,
    private toast: ToastrService,
    private browser: BrowserService
  ) {}

  private calculateTotal(basket: IBasket | null): IBasketTotal {
    const shipping = 0;
    const subtotal = (basket?.basketItems ?? []).reduce((sum, item) => sum + item.price * item.quantity, 0);
    return { shipping, subtotal, total: shipping + subtotal };
  }

  // AI: called once when the app starts in the browser, so the basket survives a page refresh.
  loadSavedBasket(): void {
    this.browser.removeItem('basketId'); // old wrong key from the previous version
    const id = this.browser.getItem(BASKET_KEY);
    if (!id) {
      // AI: Promise.then runs after the current screen check, which avoids an ExpressionChanged error
      Promise.resolve().then(() => this.loadingSource.next(false));
      return;
    }

    this.Getbasket(id).pipe(finalize(() => this.loadingSource.next(false))).subscribe({
      error: (err) => {
        // 404 = the basket no longer exists on the server, so forget the old id.
        // Any other error (server down) keeps the id so we can try again later.
        if (err.status === 404) {
          this.browser.removeItem(BASKET_KEY);
        }
      }
    });
  }

  Getbasket(id: string) {
    return this.http.get<IBasket>(this.baseUrl + 'Basket/get-basket-item/' + id).pipe(
      map((value: IBasket) => {
        this.basketSource.next(value);
        if (value && value.id) {
          this.browser.setItem(BASKET_KEY, value.id);
        }
        return value;
      })
    );
  }

  SetBasket(basket: IBasket, successMessage?: string) {
    return this.http.post<IBasket>(this.baseUrl + 'Basket/update-basket', basket).subscribe({
      next: (value: IBasket) => {
        this.basketSource.next(value);
        if (value && value.id) {
          this.browser.setItem(BASKET_KEY, value.id);
        }
        if (successMessage) {
          this.toast.success(successMessage, 'Success');
        }
      },
      error: () => {
        // AI: the screen only changes after the server says OK, so on error nothing is out of sync.
        this.toast.error('Could not update your basket. Please try again.', 'Error');
      }
    });
  }

  getCurrentValue(): IBasket | null {
    return this.basketSource.value;
  }

  // AI: returns a COPY of the basket, so we never change what is on screen before the server answers.
  private copyCurrentBasket(): IBasket | null {
    const current = this.getCurrentValue();
    if (!current) return null;
    return { id: current.id, basketItems: current.basketItems.map((item) => ({ ...item })) };
  }

  addItemToBasket(product: IProduct, quantity: number = 1) {
    const basket = this.copyCurrentBasket() ?? new Basket();
    const itemToAdd = this.mapProductToBasketItem(product, quantity);

    const existing = basket.basketItems.find((i) => i.id === itemToAdd.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      basket.basketItems.push(itemToAdd);
    }

    return this.SetBasket(basket, 'Item added to your basket');
  }

  private mapProductToBasketItem(product: IProduct, quantity: number): IBasketItem {
    const hasPhoto = product.photos && product.photos.length > 0;
    return {
      id: product.id,
      category: product.categoryName,
      image: hasPhoto ? toImageUrl(product.photos[0].imageName) : '',
      name: product.name,
      price: product.newPrice,
      quantity: quantity,
      description: product.description
    };
  }

  incrementBasketItemQuantity(item: IBasketItem) {
    this.changeQuantity(item, 1);
  }

  DecrementBasketItemQuantity(item: IBasketItem) {
    this.changeQuantity(item, -1);
  }

  private changeQuantity(item: IBasketItem, change: number) {
    const basket = this.copyCurrentBasket();
    const line = basket?.basketItems.find((i) => i.id === item.id);
    if (!basket || !line) return;

    if (line.quantity + change < 1) {
      this.removeItemFromBasket(item);
      return;
    }
    line.quantity += change;
    this.SetBasket(basket);
  }

  removeItemFromBasket(item: IBasketItem) {
    const basket = this.copyCurrentBasket();
    if (!basket) return;

    basket.basketItems = basket.basketItems.filter((i) => i.id !== item.id);
    if (basket.basketItems.length > 0) {
      this.SetBasket(basket);
    } else {
      this.deleteBasketItem(basket);
    }
  }

  deleteBasketItem(basket: IBasket) {
    return this.http.delete(this.baseUrl + 'Basket/delete-basket-item/' + basket.id).subscribe({
      next: () => {
        this.basketSource.next(null);
        this.browser.removeItem(BASKET_KEY);
      },
      error: () => {
        this.toast.error('Could not remove the item. Please try again.', 'Error');
      }
    });
  }
}
