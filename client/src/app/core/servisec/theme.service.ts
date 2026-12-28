import { Inject, Injectable } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { BehaviorSubject, Observable } from 'rxjs';
import { BrowserService } from './browser.service';

// AI: dark mode. The choice is saved in localStorage under "theme" and applied as the
// data-bs-theme attribute on <html> (Bootstrap 5.3 understands this attribute too).
@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  // AI: the small script in index.html already set data-bs-theme before the first paint (no flash).
  // We read it right here, so the first render already shows the right icon.
  // (Reading it later, in afterNextRender, caused an ExpressionChanged error in dev mode.)
  // On the server there is no attribute, so it starts as light.
  private dark: BehaviorSubject<boolean>;
  isDark$: Observable<boolean>;

  constructor(private browser: BrowserService, @Inject(DOCUMENT) private document: Document) {
    this.dark = new BehaviorSubject<boolean>(
      this.document.documentElement.getAttribute('data-bs-theme') === 'dark'
    );
    this.isDark$ = this.dark.asObservable();
  }

  toggle(): void {
    const useDark = !this.dark.value;
    this.document.documentElement.setAttribute('data-bs-theme', useDark ? 'dark' : 'light');
    this.browser.setItem('theme', useDark ? 'dark' : 'light');
    this.dark.next(useDark);
  }
}
