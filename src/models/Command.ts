import { Client } from './Client'
import { Product } from './Product'

export class CommandProduct {
  constructor(
    public _id: Product | string,
    public price: number,
    public qte: number,
    public size?: number | null,
    public color?: string | null,
  ) {}
}

export class Command {
  constructor(
    public _id: string,
    public client: Client | string,
    public total: number,
    public Products: CommandProduct[],
    public date_cmmd: Date | string,
    public status: number,
    public recipientName?: string,
    public email?: string,
    public phone?: string,
    public shippingAddress?: ClientAddress,
    public note?: string,
    public paymentMethod?: 'cash_on_delivery' | 'stripe',
    public paymentStatus?: 'unpaid' | 'paid' | 'failed' | 'refunded',
  ) {}
}

import type { ClientAddress } from './Client'

export interface CreateCommandProduct {
  idProduct: string
  qte: number
  size?: number | null
  color?: string | null
}

export interface CreateCommandPayload {
  products: CreateCommandProduct[]
  phone: string
  shippingAddress: ClientAddress
  note?: string
  paymentMethod: 'cash_on_delivery' | 'stripe'
}