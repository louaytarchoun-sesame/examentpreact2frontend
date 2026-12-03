import { Category } from './Category'
import { Comment } from './Comment'

export class Product {
  constructor(
    public _id: string,
    public name: string,
    public qte: number,
    public description: string,
    public category: Category | string,
    public pics: string[],
    public price: number,
    public status: number,
    public comments: (Comment | string)[],
    public sizes: number[],
    public couleurs: string[],
  ) {}
}