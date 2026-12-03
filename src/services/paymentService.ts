import { api } from '@/utils/axios/axios'

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED'

export interface CheckoutSession {
  paymentId: string
  sessionId: string
  url: string
}

export interface PaymentStatusResponse {
  paymentId: string
  commandId: string
  status: PaymentStatus
  amount: number
  currency: string
  createdAt: string
  updatedAt: string
}

export class PaymentService {
  async createCheckout(commandId: string): Promise<CheckoutSession> {
    const response = await api.post<CheckoutSession>('/payments/checkout', { commandId })
    return response.data
  }

  async getStatus(sessionId: string): Promise<PaymentStatusResponse> {
    const response = await api.get<PaymentStatusResponse>(`/payments/${encodeURIComponent(sessionId)}`)
    return response.data
  }
}

export const paymentService = new PaymentService()
