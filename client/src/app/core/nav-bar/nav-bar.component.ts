import { Component, ElementRef, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { map } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { BasketService } from '../../basket/basket.service';
import { IdentityService } from '../../identity/identity.service';
import { ThemeService } from '../servisec/theme.service';

@Component({
  selector: 'app-nav-bar',
  templateUrl: './nav-bar.component.html',
  styleUrl: './nav-bar.component.scss'
})
export class NavBarComponent {
  // AI: the template uses the async pipe, which unsubscribes by itself (no memory leak).
  // The badge shows the total number of items (sum of quantities), not the number of lines.
  basketCount$ = this.basketService.basket$.pipe(
    map((basket) => (basket?.basketItems ?? []).reduce((total, item) => total + item.quantity, 0))
  );
  isLoggedIn$ = this.identityService.isLoggedIn$;
  isDark$ = this.themeService.isDark$;

  accountOpen = false;
  menuOpen = false;

  constructor(
    private basketService: BasketService,
    private identityService: IdentityService,
    private themeService: ThemeService,
    private router: Router,
    private toast: ToastrService,
    private elementRef: ElementRef
  ) {}

  // AI: click outside the navbar or press Esc = close the open menus
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.closeMenus();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeMenus();
  }

  closeMenus(): void {
    this.accountOpen = false;
    this.menuOpen = false;
  }

  toggleTheme(): void {
    this.themeService.toggle();
  }

  // AI: working search. It opens the shop with ?search=... and the shop page reads it.
  onSearch(event: Event, term: string): void {
    event.preventDefault();
    const search = term.trim();
    this.router.navigate(['/shop'], { queryParams: { search: search || null } });
    this.closeMenus();
  }

  logout(): void {
    this.identityService.logout().subscribe({
      next: () => {
        this.closeMenus();
        this.toast.success('Logged out', 'Success');
        this.router.navigateByUrl('/');
      },
      error: (err) => {
        // 401 = the cookie already expired, so the user is logged out anyway
        if (err.status === 401) {
          this.identityService.setLoggedIn(false);
          this.closeMenus();
          this.router.navigateByUrl('/');
        } else {
          this.toast.error('Could not log out. Please try again.', 'Error');
        }
      }
    });
  }
}
