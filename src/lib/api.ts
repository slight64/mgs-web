const API_BASE = 'http://localhost:3000'

export type Marketplace = 'WB' | 'OZON' | 'YM'

export type Product = {
  sku: string
  name: string | null
  barcode: string | null
  category: string | null
  createdAt: string
  updatedAt: string
  stock?: Stock
}

export type Stock = {
  sku: string
  total: number
  reserved: number
  buffer: number
  available: number
}

export type Batch = {
  id: number
  sku: string
  quantity: number
  remaining: number
  costPrice: string
  totalCost: string
  arrivedAt: string
  note: string | null
  product?: Product
}

export type Sale = {
  id: number
  eventId: string
  marketplace: Marketplace
  sku: string
  quantity: number
  salePrice: string
  totalRevenue: string
  commission: string
  costTotal: string
  profit: string
  soldAt: string
  product?: Product
}

export type SaleStats = {
  salesCount: number
  totalQuantity: number
  totalRevenue: string
  totalCost: string
  totalCommission: string
  totalProfit: string
  profitMargin: string
}

export type MarketplaceConfig = {
  commissionRate: string
}

async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  })
  if (!res.ok) {
    throw new Error(`API Error: ${res.status} ${res.statusText}`)
  }
  return res.json()
}

export const api = {
  products: {
    list: (params?: { category?: string; search?: string }) => {
      const query = new URLSearchParams()
      if (params?.category) query.set('category', params.category)
      if (params?.search) query.set('search', params.search)
      const queryStr = query.toString()
      return fetchApi<Product[]>(`/product${queryStr ? `?${queryStr}` : ''}`)
    },
    get: (sku: string) => fetchApi<Product>(`/product/${sku}`),
    create: (data: { sku: string; name?: string; barcode?: string; category?: string }) =>
      fetchApi<Product>('/product', { method: 'POST', body: JSON.stringify(data) }),
    update: (sku: string, data: { name?: string; barcode?: string; category?: string }) =>
      fetchApi<Product>(`/product/${sku}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (sku: string) => fetchApi<Product>(`/product/${sku}`, { method: 'DELETE' }),
  },
  batches: {
    list: (params?: { sku?: string; from?: string; to?: string }) => {
      const query = new URLSearchParams()
      if (params?.sku) query.set('sku', params.sku)
      if (params?.from) query.set('from', params.from)
      if (params?.to) query.set('to', params.to)
      const queryStr = query.toString()
      return fetchApi<Batch[]>(`/batch${queryStr ? `?${queryStr}` : ''}`)
    },
    get: (id: number) => fetchApi<Batch>(`/batch/${id}`),
    create: (data: { sku: string; quantity: number; costPrice: number; note?: string }) =>
      fetchApi<Batch>('/batch', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: number, data: { quantity?: number; costPrice?: number; note?: string }) =>
      fetchApi<Batch>(`/batch/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    delete: (id: number) => fetchApi<Batch>(`/batch/${id}`, { method: 'DELETE' }),
  },
  sales: {
    list: (params?: { sku?: string; marketplace?: Marketplace; from?: string; to?: string }) => {
      const query = new URLSearchParams()
      if (params?.sku) query.set('sku', params.sku)
      if (params?.marketplace) query.set('marketplace', params.marketplace)
      if (params?.from) query.set('from', params.from)
      if (params?.to) query.set('to', params.to)
      const queryStr = query.toString()
      return fetchApi<Sale[]>(`/sale${queryStr ? `?${queryStr}` : ''}`)
    },
    get: (id: number) => fetchApi<Sale>(`/sale/${id}`),
    stats: (params?: { sku?: string; marketplace?: Marketplace; from?: string; to?: string }) => {
      const query = new URLSearchParams()
      if (params?.sku) query.set('sku', params.sku)
      if (params?.marketplace) query.set('marketplace', params.marketplace)
      if (params?.from) query.set('from', params.from)
      if (params?.to) query.set('to', params.to)
      const queryStr = query.toString()
      return fetchApi<SaleStats>(`/sale/stats${queryStr ? `?${queryStr}` : ''}`)
    },
  },
  config: {
    getAll: () => fetchApi<Record<Marketplace, MarketplaceConfig>>('/config/marketplace'),
    update: (marketplace: Marketplace, commissionRate: number) =>
      fetchApi<MarketplaceConfig>(`/config/marketplace/${marketplace}`, {
        method: 'PATCH',
        body: JSON.stringify({ commissionRate }),
      }),
  },
}
