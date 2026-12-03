import { User } from './User'

export interface ClientAddress {
  street: string
  city: string
  postalCode: string
  country: string
}

export class Client {
  constructor(
    public _id: string,
    public user: User | string,
    public createdAt?: Date | string,
    public updatedAt?: Date | string,
    public phone = '',
    public defaultAddress: ClientAddress = { street: '', city: '', postalCode: '', country: 'Tunisia' },
  ) {}
}