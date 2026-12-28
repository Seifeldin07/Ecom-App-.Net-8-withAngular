import { Component, OnInit } from '@angular/core';
import { ShopService } from '../shop.service';
import { IProduct } from '../../shared/Model/Product';
import { ActivatedRoute } from '@angular/router';
import { privateDecrypt } from 'crypto';
import { ToastrService } from 'ngx-toastr';
import { BasketService } from '../../basket/basket.service';

@Component({
  selector: 'app-product-details',
  templateUrl: './product-details.component.html',
  styleUrl: './product-details.component.scss'
})

export class ProductDetailsComponent implements OnInit {
  baseUrl = 'https://localhost:44350/';
  product!: IProduct;
  selectedImage: string = '';
  qunatity: number = 1;

  constructor(
    private shopservice: ShopService, 
    private route: ActivatedRoute,
    private toast: ToastrService,
    private basketService:BasketService
  ) {}

  ngOnInit(): void {
    this.loadproduct();
  }

  loadproduct() {
    // الاشتراك في paramMap لضمان قراءة الـ ID عند كل تغيير في المسار
    this.route.paramMap.subscribe({
      next: (params) => {
        const id = Number(params.get('id'));
        if (id) {
          this.fetchProductDetails(id);
        }
      }
    });
  }

  private fetchProductDetails(id: number) {
    this.shopservice.getproductdetails(id).subscribe({
      next: (value: IProduct) => {
        this.product = value;

        if (this.product && this.product.photos && this.product.photos.length > 0) {
          this.product.photos = this.product.photos.map(photo => {
            const cleanPath = photo.imageName.startsWith('/') 
              ? photo.imageName.substring(1) 
              : photo.imageName;

            return {
              ...photo,
              imageName: this.baseUrl + cleanPath
            };
          });

          // تعيين أول صورة رئيسية
          this.selectedImage = this.product.photos[0].imageName;
        }
      },
      error: (err) => {
        console.error('Error fetching product details:', err);
      }
    });
  }

  selectImage(imagePath: string): void {
    this.selectedImage = imagePath;
  }

  incrementBasket(): void {
   if(this.qunatity<10){
    this.qunatity++;
    this.toast.success("item has been added to the basket","Success")
   }else{
    this.toast.error("you Can't add more than 10 item","Enough")
   }
  }

  decrementBasket(): void {
     if(this.qunatity>1){
    this.qunatity--;
    this.toast.success("item has been decrement","Success")
   }else{
    this.toast.error("you Can't  decrement more than 1 item","ERROR")
   }
  }

  AddToBasket(){  
    this.basketService.addItemToBasket(this.product,this.qunatity)
  }
  calculateDiscount(oldPrice: number, newPrice: number): number {
  if (!oldPrice || oldPrice <= 0) return 0;
  return Math.round(((oldPrice - newPrice) / oldPrice) * 100);
} 

 
}