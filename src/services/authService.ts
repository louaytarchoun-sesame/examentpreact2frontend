import { environment } from '../environments/environment'
import type { Client } from '../models/Client'
import type { User } from '../models/User'
import type { AxiosRequestConfig } from 'axios'
import { api } from '@/utils/axios/axios'

interface LoginResponse {
  user: User
}

export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`

  async login(credentials: Pick<User, 'username' | 'password'>, config?: AxiosRequestConfig): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>(`${this.apiUrl}/login`, credentials, config)
    return response.data
  }

  async signup(userData: Omit<User, '_id' | 'status' | 'createdAt' | 'updatedAt'>, config?: AxiosRequestConfig): Promise<{ client: Client; message: string }> {
    const response = await api.post<{ client: Client; message: string }>(`${this.apiUrl}/signup`, userData, config)
    return response.data
  }

  async logout(config?: AxiosRequestConfig): Promise<void> {
    await api.post(`${this.apiUrl}/logout`, undefined, config)
  }
}

export const authService = new AuthService()