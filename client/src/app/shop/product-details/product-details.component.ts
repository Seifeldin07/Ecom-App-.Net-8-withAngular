import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ShopService } from '../shop.service';
import { IProduct } from '../../shared/Model/Product';
import { ProductParam } from '../../shared/Model/ProductParam';
import { BasketService } from '../../basket/basket.service';
import { BrowserService } from '../../core/servisec/browser.service';
import { toImageUrl } from '../../shared/utils/image-url';

@Component({
  selector: 'app-product-details',
  templateUrl: './product-details.component.html',
  styleUrl: './product-details.component.scss'
})

export class ProductDetailsComponent implements OnInit {
  product: IProduct | null = null;
  images: string[] = [];
  selectedImage: string = '';
  quantity: number = 1;
  maxQuantity = 10;

  // AI: states for the page, so it is never blank
  loading = true;
  errorMessage = '';
  similarProducts: IProduct[] = [];
  // AI: id of the product's category, used by the breadcrumb link (/shop?category=id)
  categoryId = 0;

  constructor(
    private shopservice: ShopService,
    private route: ActivatedRoute,
    private basketService: BasketService,
    private browser: BrowserService
  ) {}

  ngOnInit(): void {
    // paramMap is owned by the router, so it is closed automatically (no leak).
    // It fires again when we go from one product to another (similar products).
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      if (!id) {
        // AI: a wrong url like /shop/abc used to show a blank page forever
        this.loading = false;
        this.errorMessage = 'This product does not exist.';
        return;
      }
      this.fetchProductDetails(id);
    });
  }

  private fetchProductDetails(id: number) {
    // AI: the SSR server cannot reach the API, so only the browser loads the product.
    if (!this.browser.isBrowser) return;

    this.loading = true;
    this.errorMessage = '';
    this.product = null;
    this.similarProducts = [];
    this.categoryId = 0;
    this.quantity = 1;

    this.shopservice.getproductdetails(id).subscribe({
      next: (value: IProduct) => {
        this.product = value;
        // AI: build the full image addresses once, instead of changing the product object.
        this.images = (value.photos ?? []).map((photo) => toImageUrl(photo.imageName));
        this.selectedImage = this.images[0] ?? '';
        this.loading = false;
        this.loadSimilarProducts(value);
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage =
          err.status === 404
            ? 'This product does not exist.'
            : 'Could not load the product. Please try again.';
      }
    });
  }

  // AI: "Similar products" are now REAL products from the same category (they were fake before).
  // The product only has the category NAME, so we find its id in the categories list.
  private loadSimilarProducts(product: IProduct) {
    this.shopservice.getCategories().subscribe({
      next: (categories) => {
        const category = categories.find((c) => c.name === product.categoryName);
        if (!category) return;
        this.categoryId = category.id;

        const param = new ProductParam();
        param.categoriesId = category.id;
        this.shopservice.getProducts(param).subscribe({
          next: (result) => {
            // ignore the answer if the user already moved to another product
            if (this.product?.id !== product.id) return;
            this.similarProducts = result.data.filter((p) => p.id !== product.id).slice(0, 4);
          },
          error: () => {} // the section is only hidden, the product page still works
        });
      },
      error: () => {}
    });
  }

  selectImage(imagePath: string): void {
    this.selectedImage = imagePath;
  }

  incrementBasket(): void {
    if (this.quantity < this.maxQuantity) {
      this.quantity++;
    }
  }

  decrementBasket(): void {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  AddToBasket() {
    if (this.product) {
      this.basketService.addItemToBasket(this.product, this.quantity);
    }
  }

  // AI: discount % from the REAL old and new price (0 when there is no discount)
  get discount(): number {
    if (!this.product || this.product.oldPrice <= this.product.newPrice) return 0;
    return Math.round(((this.product.oldPrice - this.product.newPrice) / this.product.oldPrice) * 100);
  }
}
