import { createFileRoute } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { api, type Marketplace } from '@/lib/api'

export const Route = createFileRoute('/settings')({ component: SettingsPage })

const marketplaceNames: Record<Marketplace, string> = {
  WB: 'Wildberries',
  OZON: 'Ozon',
  YM: 'Яндекс Маркет',
}

function SettingsPage() {
  const queryClient = useQueryClient()
  const [commissions, setCommissions] = useState<Record<Marketplace, string>>({
    WB: '',
    OZON: '',
    YM: '',
  })

  const { data: config, isLoading } = useQuery({
    queryKey: ['marketplace-config'],
    queryFn: api.config.getAll,
  })

  const updateMutation = useMutation({
    mutationFn: ({ mp, rate }: { mp: Marketplace; rate: number }) =>
      api.config.update(mp, rate),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['marketplace-config'] })
    },
  })

  const handleSave = (mp: Marketplace) => {
    const rate = parseFloat(commissions[mp] || String(Number(config?.[mp]?.commissionRate || 0) * 100))
    if (!isNaN(rate)) {
      updateMutation.mutate({ mp, rate: rate / 100 })
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Настройки</h1>
        <p className="text-muted-foreground">Конфигурация системы</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Комиссии маркетплейсов</CardTitle>
          <CardDescription>
            Установите процент комиссии для расчёта прибыли
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {isLoading ? (
            <p>Загрузка...</p>
          ) : (
            (['WB', 'OZON', 'YM'] as Marketplace[]).map((mp) => {
              const currentRate = config?.[mp]?.commissionRate
                ? Number(config[mp].commissionRate) * 100
                : 0

              return (
                <div key={mp} className="flex items-center gap-4">
                  <div className="w-40">
                    <Label className="text-base font-medium">
                      {marketplaceNames[mp]}
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      className="w-24"
                      placeholder={currentRate.toFixed(1)}
                      value={commissions[mp]}
                      onChange={(e) =>
                        setCommissions((prev) => ({ ...prev, [mp]: e.target.value }))
                      }
                    />
                    <span className="text-muted-foreground">%</span>
                    <Button
                      size="sm"
                      onClick={() => handleSave(mp)}
                      disabled={updateMutation.isPending}
                    >
                      <Save className="h-4 w-4 mr-1" />
                      Сохранить
                    </Button>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    Текущая: {currentRate.toFixed(1)}%
                  </span>
                </div>
              )
            })
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>API подключение</CardTitle>
          <CardDescription>
            Настройки подключения к бэкенду
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label>Backend URL</Label>
            <Input value="http://localhost:3000" disabled />
            <p className="text-sm text-muted-foreground">
              Убедитесь, что бэкенд Stock-Hub запущен
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
