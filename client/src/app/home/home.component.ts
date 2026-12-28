import { Component, OnInit } from '@angular/core';
import { ShopService } from '../shop/shop.service';
import { ICategories } from '../shared/Model/Categories';
import { IProduct } from '../shared/Model/Product';
import { ProductParam } from '../shared/Model/ProductParam';
import { BrowserService } from '../core/servisec/browser.service';
import { PLACEHOLDER_IMAGE, toImageUrl } from '../shared/utils/image-url';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  categories: ICategories[] = [];
  products: IProduct[] = [];

  // AI: loading and error states for each section
  loadingCategories = true;
  loadingProducts = true;
  categoriesError = false;
  productsError = false;

  // 6 grey cards shown while the real products load
  skeletons = [1, 2, 3, 4, 5, 6];

  constructor(private shopService: ShopService, private browser: BrowserService) {}

  ngOnInit(): void {
    // AI: the SSR server cannot reach the API, so only the browser loads the data.
    if (!this.browser.isBrowser) return;
    this.loadCategories();
    this.loadProducts();
  }

  // AI: the big product in the hero. It is a REAL product: the one with the biggest saving
  // (calculated from its real old and new price). If nothing is discounted, it is the first product.
  get featured(): IProduct | null {
    if (this.products.length === 0) return null;
    return this.products.reduce((best, p) => (this.discountOf(p) > this.discountOf(best) ? p : best));
  }

  get featuredImage(): string {
    return toImageUrl(this.featured?.photos?.[0]?.imageName);
  }

  // 0 means "no discount" (then no badge is shown)
  discountOf(product: IProduct): number {
    if (!product.oldPrice || product.oldPrice <= product.newPrice) return 0;
    return Math.round(((product.oldPrice - product.newPrice) / product.oldPrice) * 100);
  }

  onImageError(event: Event) {
    const img = event.target as HTMLImageElement;
    if (!img.src.endsWith(PLACEHOLDER_IMAGE)) {
      img.src = PLACEHOLDER_IMAGE;
    }
  }

  loadCategories() {
    this.loadingCategories = true;
    this.categoriesError = false;
    this.shopService.getCategories().subscribe({
      next: (value) => {
        this.categories = value;
        this.loadingCategories = false;
      },
      error: () => {
        this.loadingCategories = false;
        this.categoriesError = true;
      }
    });
  }

  // The API has no "newest first" sort, so this is simply the first page of products (not "latest").
  loadProducts() {
    this.loadingProducts = true;
    this.productsError = false;
    this.shopService.getProducts(new ProductParam()).subscribe({
      next: (value) => {
        this.products = value.data;
        this.loadingProducts = false;
      },
      error: () => {
        this.loadingProducts = false;
        this.productsError = true;
      }
    });
  }
}
