import { User } from './User'

export class Admin {
  constructor(
    public _id: string,
    public user: User | string,
    public createdAt?: Date | string,
    public updatedAt?: Date | string,
  ) {}
}