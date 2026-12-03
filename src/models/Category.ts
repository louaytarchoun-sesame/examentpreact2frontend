export class Category {
  constructor(
    public _id: string,
    public name: string,
    public createdAt?: Date | string,
    public updatedAt?: Date | string,
  ) {}
}