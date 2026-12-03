import axios from 'axios'
import { environment } from '@/environments/environment'

export const api = axios.create({
  baseURL: environment.apiUrl,
  withCredentials: true,
})
