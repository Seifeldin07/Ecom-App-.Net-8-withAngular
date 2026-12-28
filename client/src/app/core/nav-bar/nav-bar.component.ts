import { Component, OnInit } from '@angular/core';
import { BasketService } from '../../basket/basket.service';
import { Observable } from 'rxjs';
import { IBasket } from '../../shared/Model/Basket';

@Component({
  selector: 'app-nav-bar',
  templateUrl: './nav-bar.component.html',
  styleUrl: './nav-bar.component.scss'
})
export class NavBarComponent implements OnInit {
  count$!: Observable<IBasket | null>;
  visible: boolean = false;

  constructor(private basketService: BasketService) {}

  ngOnInit(): void {
    this.count$ = this.basketService.basket$;

    const basketId = localStorage.getItem('basket_id') || localStorage.getItem('basketId');

    if (basketId) {
      this.basketService.Getbasket(basketId).subscribe({
        next: (value) => {
          console.log('Basket loaded:', value);
        },
        error: (err) => {
          console.log(err);
        }
      });
    }
  }

  ToggleDropDown(): void {
    this.visible = !this.visible;
  }
}