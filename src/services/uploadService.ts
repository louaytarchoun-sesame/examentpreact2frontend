import type { AxiosRequestConfig } from 'axios'
import { api } from '@/utils/axios/axios'

interface UploadResponse {
  images: string[]
}

export class UploadService {
  async uploadImages(files: File[], config?: AxiosRequestConfig): Promise<string[]> {
    if (files.length === 0) return []

    const formData = new FormData()
    files.forEach((file) => formData.append('images', file))

    const response = await api.post<UploadResponse>('/upload', formData, config)
    return response.data.images
  }
}

export const uploadService = new UploadService()