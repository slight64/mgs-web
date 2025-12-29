import { createFileRoute } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { api, type Batch, type Product } from '@/lib/api'

export const Route = createFileRoute('/batches')({ component: BatchesPage })

function BatchesPage() {
  const [filterSku, setFilterSku] = useState<string>('')
  const [isOpen, setIsOpen] = useState(false)
  const [editBatch, setEditBatch] = useState<Batch | null>(null)
  const queryClient = useQueryClient()

  const { data: products } = useQuery({
    queryKey: ['products'],
    queryFn: () => api.products.list(),
  })

  const { data: batches, isLoading } = useQuery({
    queryKey: ['batches', filterSku],
    queryFn: () => api.batches.list({ sku: filterSku || undefined }),
  })

  const createMutation = useMutation({
    mutationFn: api.batches.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batches'] })
      queryClient.invalidateQueries({ queryKey: ['products'] })
      setIsOpen(false)
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Parameters<typeof api.batches.update>[1] }) =>
      api.batches.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batches'] })
      queryClient.invalidateQueries({ queryKey: ['products'] })
      setEditBatch(null)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: api.batches.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batches'] })
      queryClient.invalidateQueries({ queryKey: ['products'] })
    },
  })

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)

    if (editBatch) {
      updateMutation.mutate({
        id: editBatch.id,
        data: {
          quantity: Number(form.get('quantity')),
          costPrice: Number(form.get('costPrice')),
          note: form.get('note') as string || undefined,
        },
      })
    } else {
      createMutation.mutate({
        sku: form.get('sku') as string,
        quantity: Number(form.get('quantity')),
        costPrice: Number(form.get('costPrice')),
        note: form.get('note') as string || undefined,
      })
    }
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Партии</h1>
          <p className="text-muted-foreground">Учёт поступлений товаров</p>
        </div>

        <Dialog open={isOpen || !!editBatch} onOpenChange={(open) => {
          setIsOpen(open)
          if (!open) setEditBatch(null)
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Добавить партию
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editBatch ? 'Редактировать партию' : 'Новая партия'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="sku">Товар (SKU)</Label>
                {editBatch ? (
                  <Input id="sku" name="sku" value={editBatch.sku} disabled />
                ) : (
                  <Select name="sku" required>
                    <SelectTrigger>
                      <SelectValue placeholder="Выберите товар" />
                    </SelectTrigger>
                    <SelectContent>
                      {products?.map((p) => (
                        <SelectItem key={p.sku} value={p.sku}>
                          {p.sku} {p.name ? `— ${p.name}` : ''}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="quantity">Количество</Label>
                  <Input
                    id="quantity"
                    name="quantity"
                    type="number"
                    min="1"
                    defaultValue={editBatch?.quantity || ''}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="costPrice">Себестоимость (₽)</Label>
                  <Input
                    id="costPrice"
                    name="costPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    defaultValue={editBatch?.costPrice || ''}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="note">Примечание</Label>
                <Input id="note" name="note" defaultValue={editBatch?.note || ''} />
              </div>
              <Button type="submit" className="w-full">
                {editBatch ? 'Сохранить' : 'Создать'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Select value={filterSku} onValueChange={setFilterSku}>
              <SelectTrigger className="w-[250px]">
                <SelectValue placeholder="Все товары" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Все товары</SelectItem>
                {products?.map((p) => (
                  <SelectItem key={p.sku} value={p.sku}>
                    {p.sku}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p>Загрузка...</p>
          ) : batches && batches.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead className="text-right">Количество</TableHead>
                  <TableHead className="text-right">Остаток</TableHead>
                  <TableHead className="text-right">Себестоимость</TableHead>
                  <TableHead className="text-right">Сумма</TableHead>
                  <TableHead>Дата</TableHead>
                  <TableHead>Примечание</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {batches.map((batch) => (
                  <TableRow key={batch.id}>
                    <TableCell className="font-medium">#{batch.id}</TableCell>
                    <TableCell>{batch.sku}</TableCell>
                    <TableCell className="text-right">{batch.quantity}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant={batch.remaining > 0 ? 'default' : 'secondary'}>
                        {batch.remaining}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {Number(batch.costPrice).toLocaleString()} ₽
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {Number(batch.totalCost).toLocaleString()} ₽
                    </TableCell>
                    <TableCell>{formatDate(batch.arrivedAt)}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {batch.note || '—'}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2 justify-end">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setEditBatch(batch)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          disabled={batch.remaining !== batch.quantity}
                          onClick={() => {
                            if (confirm('Удалить партию?')) {
                              deleteMutation.mutate(batch.id)
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              Нет партий. Добавьте первую партию!
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
