import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ShopService } from './shop.service';
import { IPagnation } from '../shared/Model/Pagnation';
import { IProduct } from '../shared/Model/Product';
import { ICategories } from '../shared/Model/Categories';
import { ProductParam } from '../shared/Model/ProductParam';
import { ToastrService } from 'ngx-toastr';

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

  // 1. إضافة خيار Default بقيمة فارغة
  sortingOptions = [
    { name: 'Default', value: '' },
    { name: 'Price: Low to High', value: 'priceAsc' },
    { name: 'Price: High to Low', value: 'priceDesc' },
    { name: 'Name', value: 'Name' }
  ];

  @ViewChild('search') searchInput!: ElementRef;
  @ViewChild('SortSelected') selected!: ElementRef;

  constructor(private shopService: ShopService,private toast:ToastrService) {}

  ngOnInit(): void {
    // 2. تعيين قيمة فاضية بدلاً من priceAsc عشان ما يعملش Sort تلقائي
    this.productParam.sortSelected = '';
    this.getAllProducts();
    this.getCategories();
  }

  getAllProducts() {
    this.shopService.getProducts(this.productParam).subscribe({
      next: (value: IPagnation) => {
        this.products = value.data;
        this.TotalCount = value.totalCount;
        this.productParam.pageNumber = value.pageNumber;
        this.productParam.pageSize = value.pageSize;
        this.toast.success("Product Loaded Successfully", "SUCCESS");      },
      error: (err) => console.error('Error fetching products:', err)
    });
  }

  getCategories() {
    this.shopService.getCategories().subscribe({
      next: (value) => {
        this.categories = value;
      },
      error: (err) => console.error('Error fetching categories:', err)
    });
  }

  OnChangePage(event: number) {
    this.productParam.pageNumber = event;
    this.getAllProducts();
  }

  SelecteId(categoryId: number) {
    this.productParam.categoriesId = categoryId;
    this.productParam.pageNumber = 1;
    this.getAllProducts();
  }

  SortingByPrice(sort: Event) {
    this.productParam.sortSelected = (sort.target as HTMLInputElement).value;
    this.getAllProducts();
  }

  OnSearch(search: string) {
    this.productParam.search = search;
    this.productParam.pageNumber = 1;
    this.getAllProducts();
  }

  Resetvalue() {
    this.productParam = new ProductParam();
    // 3. إعادة الترسيت للخيار الافتراضي الفارغ
    this.productParam.sortSelected = '';

    if (this.searchInput) {
      this.searchInput.nativeElement.value = '';
    }

    if (this.selected) {
      this.selected.nativeElement.selectedIndex = 0;
    }

    this.getAllProducts();
  }
}