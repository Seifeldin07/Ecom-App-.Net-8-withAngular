export class ICategories {
    id: number;
    name: string
    // AI: the API already sends a description for each category (it was just missing in the type)
    description?: string
}