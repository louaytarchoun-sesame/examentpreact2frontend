import { environment } from '../environments/environment'
import type { Client, ClientAddress } from '../models/Client'
import type { AxiosRequestConfig } from 'axios'
import { api } from '@/utils/axios/axios'

export class ClientService {
  private apiUrl = `${environment.apiUrl}/client`

  async getClients(config?: AxiosRequestConfig): Promise<Client[]> {
    const response = await api.get<Client[]>(this.apiUrl, config)
    return response.data
  }

  async getMyClient(config?: AxiosRequestConfig): Promise<Client> {
    const response = await api.get<Client>(`${this.apiUrl}/me`, config)
    return response.data
  }

  async updateMyClient(profile: { phone: string; defaultAddress: ClientAddress }, config?: AxiosRequestConfig): Promise<Client> {
    const response = await api.put<Client>(`${this.apiUrl}/me`, profile, config)
    return response.data
  }
}

export const clientService = new ClientService()