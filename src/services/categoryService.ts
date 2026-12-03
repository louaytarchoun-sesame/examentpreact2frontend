import { environment } from '../environments/environment'
import type { Category } from '../models/Category'
import type { AxiosRequestConfig } from 'axios'
import { api } from '@/utils/axios/axios'

export class CategoryService {
  private apiUrl = `${environment.apiUrl}/category`

  async getCategories(config?: AxiosRequestConfig): Promise<Category[]> {
    const response = await api.get<Category[]>(this.apiUrl, config)
    return response.data
  }

  async addCategory(category: Pick<Category, 'name'>, config?: AxiosRequestConfig): Promise<Category> {
    const response = await api.post<Category>(this.apiUrl, category, config)
    return response.data
  }

  async updateCategory(id: string, category: Pick<Category, 'name'>, config?: AxiosRequestConfig): Promise<Category> {
    const response = await api.put<Category>(`${this.apiUrl}/${encodeURIComponent(id)}`, category, config)
    return response.data
  }

  async deleteCategory(id: string, config?: AxiosRequestConfig): Promise<{ message: string }> {
    const response = await api.delete<{ message: string }>(`${this.apiUrl}/${encodeURIComponent(id)}`, config)
    return response.data
  }
}

export const categoryService = new CategoryService()