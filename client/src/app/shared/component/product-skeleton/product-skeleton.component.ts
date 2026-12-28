import { Component } from '@angular/core';

// AI: a grey "loading" card with the same shape as a product card (big plate + 3 text lines).
@Component({
  selector: 'app-product-skeleton',
  template: `
    <div aria-hidden="true">
      <div class="skeleton image"></div>
      <div class="skeleton line short"></div>
      <div class="skeleton line"></div>
      <div class="skeleton line price"></div>
    </div>
  `,
  styles: [`
    .image { aspect-ratio: 1 / 1; margin-bottom: var(--space-4); border-radius: var(--radius-lg); }
    .line { height: 0.9rem; margin-bottom: var(--space-3); }
    .short { width: 40%; }
    .price { width: 35%; height: 1.6rem; }
  `]
})
export class ProductSkeletonComponent {}
