import { Component, afterNextRender } from '@angular/core';
import { BasketService } from './basket/basket.service';
import { IdentityService } from './identity/identity.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  constructor(basketService: BasketService, identityService: IdentityService) {
    // AI: afterNextRender runs ONLY in the browser, after the first page is drawn.
    // So it is the safe place to read localStorage (saved basket, login flag).
    afterNextRender(() => {
      identityService.restoreLoginState();
      basketService.loadSavedBasket();
    });
  }
}
