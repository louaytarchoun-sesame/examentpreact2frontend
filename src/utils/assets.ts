import { environment } from '../environments/environment'

const apiOrigin = new URL(environment.apiUrl).origin

export function getBackendAssetUrl(path: string | null | undefined): string {
  if (!path) return ''
  if (/^(https?:|data:|blob:)/i.test(path)) return path
  return new URL(path.startsWith('/') ? path : `/${path}`, apiOrigin).toString()
}