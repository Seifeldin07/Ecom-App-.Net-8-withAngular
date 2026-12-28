import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { IPagnation } from '../shared/Model/Pagnation';
import { ICategories } from '../shared/Model/Categories';
import { ProductParam } from '../shared/Model/ProductParam';
import { IProduct } from '../shared/Model/Product';

@Injectable({
  providedIn: 'root'
})
export class ShopService {
  baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  getProducts(ProductParam: ProductParam) {
    let param = new HttpParams();

    if (ProductParam.categoriesId) {
      param = param.append('categoryId', ProductParam.categoriesId.toString());
    }

    if (ProductParam.sortSelected) {
      param = param.append('sort', ProductParam.sortSelected);
    }
    
    if (ProductParam.search) {
      param = param.append('Search', ProductParam.search);
    }

    param = param.append('pageNumber', ProductParam.pageNumber.toString());
    param = param.append('pageSize', ProductParam.pageSize.toString());

    return this.http.get<IPagnation>(this.baseUrl + "Product/get-all", { params: param });
  }

  getCategories() {
    return this.http.get<ICategories[]>(this.baseUrl + "Categories/get-all");
  }

  getproductdetails(id: number) {
    return this.http.get<IProduct>(this.baseUrl + "Product/get-by-id/" + id);
  }
}
