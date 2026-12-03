import { environment } from '../environments/environment'
import type { Role } from '../models/Role'
import type { AxiosRequestConfig } from 'axios'
import { api } from '@/utils/axios/axios'

export class RoleService {
  private apiUrl = `${environment.apiUrl}/role`

  async getRoles(config?: AxiosRequestConfig): Promise<Role[]> {
    const response = await api.get<Role[]>(this.apiUrl, config)
    return response.data
  }

  async getRoleById(id: string, config?: AxiosRequestConfig): Promise<Role> {
    const response = await api.get<Role>(`${this.apiUrl}/${encodeURIComponent(id)}`, config)
    return response.data
  }

  async addRole(role: Pick<Role, 'name'>, config?: AxiosRequestConfig): Promise<Role> {
    const response = await api.post<Role>(this.apiUrl, role, config)
    return response.data
  }

  async deleteRole(id: string, config?: AxiosRequestConfig): Promise<{ message: string }> {
    const response = await api.delete<{ message: string }>(`${this.apiUrl}/${encodeURIComponent(id)}`, config)
    return response.data
  }
}

export const roleService = new RoleService()