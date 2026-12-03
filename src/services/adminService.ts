import { environment } from '../environments/environment'
import type { Admin } from '../models/Admin'
import type { User } from '../models/User'
import type { AxiosRequestConfig } from 'axios'
import { api } from '@/utils/axios/axios'

type NewAdmin = Pick<User, 'username' | 'email' | 'password' | 'fullname' | 'pdp'>

export class AdminService {
  private apiUrl = `${environment.apiUrl}/admin`

  async addAdmin(userData: NewAdmin, config?: AxiosRequestConfig): Promise<{ admin: Admin; message: string }> {
    const response = await api.post<{ admin: Admin; message: string }>(this.apiUrl, userData, config)
    return response.data
  }
}

export const adminService = new AdminService()