import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Package, Layers, ShoppingCart, TrendingUp } from 'lucide-react'
import { api } from '@/lib/api'

export const Route = createFileRoute('/')({ component: Dashboard })

function Dashboard() {
  const { data: products } = useQuery({
    queryKey: ['products'],
    queryFn: () => api.products.list(),
  })

  const { data: batches } = useQuery({
    queryKey: ['batches'],
    queryFn: () => api.batches.list(),
  })

  const { data: stats } = useQuery({
    queryKey: ['sales-stats'],
    queryFn: () => api.sales.stats(),
  })

  const totalStock = products?.reduce((sum, p) => sum + (p.stock?.available || 0), 0) || 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Обзор вашего бизнеса</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Товаров</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{products?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              На складе: {totalStock} шт
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Партий</CardTitle>
            <Layers className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{batches?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              Активных партий
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Продаж</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.salesCount || 0}</div>
            <p className="text-xs text-muted-foreground">
              {stats?.totalQuantity || 0} единиц
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Прибыль</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.totalProfit ? `${Number(stats.totalProfit).toLocaleString()} ₽` : '0 ₽'}
            </div>
            <p className="text-xs text-muted-foreground">
              Рентабельность: {stats?.profitMargin || '0%'}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Последние партии</CardTitle>
          </CardHeader>
          <CardContent>
            {batches && batches.length > 0 ? (
              <div className="space-y-2">
                {batches.slice(0, 5).map((batch) => (
                  <div key={batch.id} className="flex justify-between items-center py-2 border-b last:border-0">
                    <div>
                      <p className="font-medium">{batch.sku}</p>
                      <p className="text-sm text-muted-foreground">
                        {batch.quantity} шт × {Number(batch.costPrice).toLocaleString()} ₽
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{Number(batch.totalCost).toLocaleString()} ₽</p>
                      <p className="text-sm text-muted-foreground">
                        Остаток: {batch.remaining} шт
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">Нет партий</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Статистика по маркетплейсам</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {['WB', 'OZON', 'YM'].map((mp) => (
                <div key={mp} className="flex items-center justify-between">
                  <span className="font-medium">{mp === 'WB' ? 'Wildberries' : mp === 'OZON' ? 'Ozon' : 'Яндекс Маркет'}</span>
                  <span className="text-muted-foreground">—</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
