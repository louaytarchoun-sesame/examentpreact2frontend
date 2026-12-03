import { environment } from '../environments/environment'
import type { User } from '../models/User'
import type { AxiosRequestConfig } from 'axios'
import { api } from '@/utils/axios/axios'

export class UserService {
  private apiUrl = `${environment.apiUrl}/user`

  async getUser(config?: AxiosRequestConfig): Promise<User> {
    const response = await api.get<User>(this.apiUrl, config)
    return response.data
  }

  async updateUser(profile: Pick<User, 'fullname' | 'username' | 'email'>, config?: AxiosRequestConfig): Promise<User> {
    const response = await api.put<User>(this.apiUrl, profile, config)
    return response.data
  }
}

export const userService = new UserService()