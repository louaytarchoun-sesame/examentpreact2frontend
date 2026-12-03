import { Client } from './Client'

export class Comment {
  constructor(
    public _id: string,
    public description: string,
    public Client: Client | string | null,
    public replys: (Comment | string)[],
    public createdAt?: Date | string,
    public updatedAt?: Date | string,
  ) {}
}