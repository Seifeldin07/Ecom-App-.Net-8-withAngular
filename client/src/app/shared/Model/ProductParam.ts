export class ProductParam{
    categoriesId: number = 0; 
    sortSelected: string = ''; 
    search: string = '';
    pageNumber:number=1;
    // AI: 6 per page (the backend allows at most 6)
    pageSize:number=6

}
