import { environment } from '../environments/environment'
import type { Command, CreateCommandPayload } from '../models/Command'
import type { AxiosRequestConfig } from 'axios'
import { api } from '@/utils/axios/axios'

export class CommandService {
  private apiUrl = `${environment.apiUrl}/cmmd`

  async createCommand(payload: CreateCommandPayload, config?: AxiosRequestConfig): Promise<Command> {
    const response = await api.post<Command>(this.apiUrl, payload, config)
    return response.data
  }

  async getMyCommands(config?: AxiosRequestConfig): Promise<Command[]> {
    const response = await api.get<Command[]>(`${this.apiUrl}/mine`, config)
    return response.data
  }

  async getCommands(config?: AxiosRequestConfig): Promise<Command[]> {
    const response = await api.get<Command[]>(this.apiUrl, config)
    return response.data
  }

  async getCommandById(id: string, config?: AxiosRequestConfig): Promise<Command> {
    const response = await api.get<Command>(`${this.apiUrl}/${encodeURIComponent(id)}`, config)
    return response.data
  }
}

export const commandService = new CommandService()