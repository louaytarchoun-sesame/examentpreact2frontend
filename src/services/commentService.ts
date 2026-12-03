import { environment } from '../environments/environment'
import type { Comment } from '../models/Comment'
import type { AxiosRequestConfig } from 'axios'
import { api } from '@/utils/axios/axios'

export class CommentService {
  private apiUrl = `${environment.apiUrl}/comment`

  async addComment(text: string, productId: string, config?: AxiosRequestConfig): Promise<Comment> {
    const response = await api.post<Comment>(`${this.apiUrl}/new/${encodeURIComponent(productId)}`, { description: text }, config)
    return response.data
  }

  async reply(text: string, productId: string, commentId: string, config?: AxiosRequestConfig): Promise<Comment> {
    const response = await api.post<Comment>(
      `${this.apiUrl}/reply/${encodeURIComponent(productId)}/${encodeURIComponent(commentId)}`,
      { description: text },
      config,
    )
    return response.data
  }

  async deleteComment(id: string, config?: AxiosRequestConfig): Promise<{ message: string }> {
    const response = await api.delete<{ message: string }>(`${this.apiUrl}/${encodeURIComponent(id)}`, config)
    return response.data
  }
}

export const commentService = new CommentService()