import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { api, type Marketplace } from '@/lib/api'

export const Route = createFileRoute('/sales')({ component: SalesPage })

const marketplaceNames: Record<Marketplace, string> = {
  WB: 'Wildberries',
  OZON: 'Ozon',
  YM: 'Яндекс Маркет',
}

const marketplaceColors: Record<Marketplace, 'default' | 'secondary' | 'destructive'> = {
  WB: 'destructive',
  OZON: 'default',
  YM: 'secondary',
}

function SalesPage() {
  const [filterMp, setFilterMp] = useState<Marketplace | ''>('')

  const { data: sales, isLoading } = useQuery({
    queryKey: ['sales', filterMp],
    queryFn: () => api.sales.list({ marketplace: filterMp || undefined }),
  })

  const { data: stats } = useQuery({
    queryKey: ['sales-stats', filterMp],
    queryFn: () => api.sales.stats({ marketplace: filterMp || undefined }),
  })

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Продажи</h1>
        <p className="text-muted-foreground">История продаж и аналитика</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Выручка</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats ? `${Number(stats.totalRevenue).toLocaleString()} ₽` : '—'}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Себестоимость</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats ? `${Number(stats.totalCost).toLocaleString()} ₽` : '—'}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Комиссия МП</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats ? `${Number(stats.totalCommission).toLocaleString()} ₽` : '—'}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Прибыль</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {stats ? `${Number(stats.totalProfit).toLocaleString()} ₽` : '—'}
            </div>
            <p className="text-xs text-muted-foreground">
              Рентабельность: {stats?.profitMargin || '—'}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>История продаж</CardTitle>
            <Select value={filterMp} onValueChange={(v) => setFilterMp(v as Marketplace | '')}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Все маркетплейсы" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Все маркетплейсы</SelectItem>
                <SelectItem value="WB">Wildberries</SelectItem>
                <SelectItem value="OZON">Ozon</SelectItem>
                <SelectItem value="YM">Яндекс Маркет</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p>Загрузка...</p>
          ) : sales && sales.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Дата</TableHead>
                  <TableHead>Маркетплейс</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead className="text-right">Кол-во</TableHead>
                  <TableHead className="text-right">Цена</TableHead>
                  <TableHead className="text-right">Выручка</TableHead>
                  <TableHead className="text-right">Себест.</TableHead>
                  <TableHead className="text-right">Комиссия</TableHead>
                  <TableHead className="text-right">Прибыль</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sales.map((sale) => (
                  <TableRow key={sale.id}>
                    <TableCell>{formatDate(sale.soldAt)}</TableCell>
                    <TableCell>
                      <Badge variant={marketplaceColors[sale.marketplace]}>
                        {marketplaceNames[sale.marketplace]}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">{sale.sku}</TableCell>
                    <TableCell className="text-right">{sale.quantity}</TableCell>
                    <TableCell className="text-right">
                      {Number(sale.salePrice).toLocaleString()} ₽
                    </TableCell>
                    <TableCell className="text-right">
                      {Number(sale.totalRevenue).toLocaleString()} ₽
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {Number(sale.costTotal).toLocaleString()} ₽
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {Number(sale.commission).toLocaleString()} ₽
                    </TableCell>
                    <TableCell className="text-right font-medium text-green-600">
                      {Number(sale.profit).toLocaleString()} ₽
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              Нет продаж
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
