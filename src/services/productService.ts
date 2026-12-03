import { environment } from '../environments/environment'
import type { Product } from '../models/Product'
import type { AxiosRequestConfig } from 'axios'
import { api } from '@/utils/axios/axios'

export interface ProductListItem {
  idProduct?: string
  _id?: string
  qte: number
}

export class ProductService {
  private apiUrl = `${environment.apiUrl}/product`

  async getProducts(config?: AxiosRequestConfig): Promise<Product[]> {
    const response = await api.get<Product[]>(this.apiUrl, config)
    return response.data
  }

  async getProductById(id: string, config?: AxiosRequestConfig): Promise<Product> {
    const response = await api.get<Product>(`${this.apiUrl}/${encodeURIComponent(id)}`, config)
    return response.data
  }

  async getProductsByCategory(categoryId: string, config?: AxiosRequestConfig): Promise<Product[]> {
    const response = await api.get<Product[]>(`${this.apiUrl}/category/${encodeURIComponent(categoryId)}`, config)
    return response.data
  }

  async addProduct(product: Omit<Product, '_id'>, config?: AxiosRequestConfig): Promise<Product> {
    const response = await api.post<Product>(this.apiUrl, product, config)
    return response.data
  }

  async updateProduct(id: string, product: Partial<Product>, config?: AxiosRequestConfig): Promise<Product> {
    const response = await api.put<Product>(`${this.apiUrl}/${encodeURIComponent(id)}`, product, config)
    return response.data
  }

  async deleteProduct(id: string, config?: AxiosRequestConfig): Promise<{ message: string }> {
    const response = await api.delete<{ message: string }>(`${this.apiUrl}/${encodeURIComponent(id)}`, config)
    return response.data
  }

  async listProducts(products: ProductListItem[], config?: AxiosRequestConfig): Promise<Product[]> {
    const response = await api.post<Product[]>(`${this.apiUrl}/list`, products, config)
    return response.data
  }
}

export const productService = new ProductService()