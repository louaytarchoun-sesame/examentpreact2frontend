import { Role } from './Role'

export class User {
  constructor(
    public _id: string,
    public username: string,
    public email: string,
    public password: string,
    public fullname: string,
    public role: Role | string,
    public pdp: string,
    public status: number,
    public createdAt?: Date | string,
    public updatedAt?: Date | string,
  ) {}
}