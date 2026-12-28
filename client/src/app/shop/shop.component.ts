import { Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ShopService } from './shop.service';
import { IPagnation } from '../shared/Model/Pagnation';
import { IProduct } from '../shared/Model/Product';
import { ICategories } from '../shared/Model/Categories';
import { ProductParam } from '../shared/Model/ProductParam';
import { BrowserService } from '../core/servisec/browser.service';

@Component({
  selector: 'app-shop',
  templateUrl: './shop.component.html',
  styleUrl: './shop.component.scss',
})
export class ShopComponent implements OnInit {
  products: IProduct[] = [];
  categories: ICategories[] = [];
  TotalCount: number = 0;
  productParam = new ProductParam();

  // AI: states for the page, so it is never blank
  loading = true;
  errorMessage = '';
  private productsRequest?: Subscription;

  // AI: on mobile the filters open as a side drawer
  filtersOpen = false;
  skeletons = [1, 2, 3, 4, 5, 6];

  sortingOptions = [
    { name: 'Default', value: '' },
    { name: 'Price: Low to High', value: 'priceAsc' },
    { name: 'Price: High to Low', value: 'priceDesc' },
    { name: 'Name', value: 'Name' }
  ];

  @ViewChild('results') results?: ElementRef<HTMLElement>;

  constructor(
    private shopService: ShopService,
    private browser: BrowserService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    // AI: load data only in the browser. The SSR server / build cannot reach the API,
    // so it only draws the "Loading" state, and the browser loads the real data.
    if (!this.browser.isBrowser) return;

    this.getCategories();

    // AI: category and search live in the URL (/shop?category=3&search=phone).
    // So the navbar search, the home category cards and the browser Back button all work.
    // queryParamMap is closed by the router automatically (no leak).
    this.route.queryParamMap.subscribe((params) => {
      this.productParam.categoriesId = Number(params.get('category')) || 0;
      this.productParam.search = params.get('search') ?? '';
      this.productParam.pageNumber = 1;
      this.getAllProducts();
    });
  }

  // ---------- Texts shown on the page ----------

  get selectedCategoryName(): string {
    return this.categories.find((c) => c.id === this.productParam.categoriesId)?.name ?? '';
  }

  // AI: true when the user changed anything (shows the "Clear filters" button)
  get hasFilters(): boolean {
    return !!(this.productParam.categoriesId || this.productParam.search || this.productParam.sortSelected);
  }

  // "Showing 1-6 of 14 products"
  get firstItem(): number {
    return (this.productParam.pageNumber - 1) * this.productParam.pageSize + 1;
  }
  get lastItem(): number {
    return this.firstItem + this.products.length - 1;
  }

  // ---------- Filters drawer (mobile) ----------

  openFilters() {
    this.filtersOpen = true;
  }

  closeFilters() {
    this.filtersOpen = false;
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    this.closeFilters();
  }

  // ---------- Loading ----------

  private setUrlParams(params: { category?: number | null; search?: string | null }) {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: params,
      queryParamsHandling: 'merge'
    });
  }

  getAllProducts() {
    this.loading = true;
    this.errorMessage = '';

    // AI: cancel the old request first, so a slow old answer can never replace a newer one.
    this.productsRequest?.unsubscribe();
    this.productsRequest = this.shopService.getProducts(this.productParam).subscribe({
      next: (value: IPagnation) => {
        this.products = value.data;
        this.TotalCount = value.totalCount;
        this.productParam.pageNumber = value.pageNumber;
        this.productParam.pageSize = value.pageSize;
        this.loading = false;
      },
      error: () => {
        this.products = [];
        this.TotalCount = 0;
        this.loading = false;
        this.errorMessage = 'Could not load the products. Please check your connection and try again.';
      }
    });
  }

  getCategories() {
    this.shopService.getCategories().subscribe({
      next: (value) => {
        this.categories = value;
      },
      error: () => {
        // the page still works without the category list
        this.categories = [];
      }
    });
  }

  // ---------- User actions ----------

  OnChangePage(page: number) {
    // AI: the pager also fires this when we set the page from code (Clear filters). Ignore it then.
    if (page === this.productParam.pageNumber) return;
    this.productParam.pageNumber = page;
    this.getAllProducts();
    // AI: go back to the top of the results so the user sees the new page
    this.results?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // categoryId 0 = All categories
  SelecteId(categoryId: number) {
    this.setUrlParams({ category: categoryId || null });
    this.closeFilters();
  }

  SortingByPrice(sort: Event) {
    this.productParam.sortSelected = (sort.target as HTMLSelectElement).value;
    // AI: a new sort always starts from page 1
    this.productParam.pageNumber = 1;
    this.getAllProducts();
  }

  OnSearch(search: string) {
    this.setUrlParams({ search: search.trim() || null });
  }

  clearSearch() {
    this.setUrlParams({ search: null });
  }

  clearFilters() {
    this.productParam.sortSelected = '';
    this.closeFilters();

    if (this.productParam.categoriesId || this.productParam.search) {
      // The URL changes, and the queryParamMap subscription above reloads the products.
      this.setUrlParams({ category: null, search: null });
    } else {
      // Only the sort was changed: the URL stays the same, so reload by hand.
      this.productParam.pageNumber = 1;
      this.getAllProducts();
    }
  }
}
