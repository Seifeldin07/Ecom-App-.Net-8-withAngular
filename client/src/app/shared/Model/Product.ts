export interface IProduct {
  id:number
  name: string
  description: string
  newPrice: number
  oldPrice: number
  photos: Iphoto[]
  categoryName: string
}

export interface Iphoto {
  imageName: string
  productId: number
}
