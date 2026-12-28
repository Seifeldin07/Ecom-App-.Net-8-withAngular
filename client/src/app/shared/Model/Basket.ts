export interface IBasket {
  id: string;
  basketItems: IBasketItem[];
}

export interface IBasketItem {
  id: number;
  name: string;
  image: string;
  quantity: number;
  price: number;
  category: string;
  description: string;
}

export class Basket implements IBasket {
  id: string = crypto.randomUUID(); 
  basketItems: IBasketItem[] = [];
}

export interface IBasketTotal{
  shipping:number;
  subtotal:number;
  total:number;
}