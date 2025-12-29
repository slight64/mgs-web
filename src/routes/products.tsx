import { createFileRoute } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Plus, Search, Pencil, Trash2 } from 'lucide-react'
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
import { api, type Product } from '@/lib/api'

export const Route = createFileRoute('/products')({ component: ProductsPage })

function ProductsPage() {
  const [search, setSearch] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [editProduct, setEditProduct] = useState<Product | null>(null)
  const queryClient = useQueryClient()

  const { data: products, isLoading } = useQuery({
    queryKey: ['products', search],
    queryFn: () => api.products.list({ search: search || undefined }),
  })

  const createMutation = useMutation({
    mutationFn: api.products.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      setIsOpen(false)
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ sku, data }: { sku: string; data: Parameters<typeof api.products.update>[1] }) =>
      api.products.update(sku, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      setEditProduct(null)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: api.products.delete,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
  })

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const data = {
      sku: form.get('sku') as string,
      name: form.get('name') as string || undefined,
      barcode: form.get('barcode') as string || undefined,
      category: form.get('category') as string || undefined,
    }

    if (editProduct) {
      updateMutation.mutate({ sku: editProduct.sku, data })
    } else {
      createMutation.mutate(data)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Товары</h1>
          <p className="text-muted-foreground">Управление каталогом товаров</p>
        </div>

        <Dialog open={isOpen || !!editProduct} onOpenChange={(open) => {
          setIsOpen(open)
          if (!open) setEditProduct(null)
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Добавить товар
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editProduct ? 'Редактировать товар' : 'Новый товар'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="sku">SKU (артикул)</Label>
                <Input
                  id="sku"
                  name="sku"
                  defaultValue={editProduct?.sku}
                  disabled={!!editProduct}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Название</Label>
                <Input id="name" name="name" defaultValue={editProduct?.name || ''} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="barcode">Штрихкод</Label>
                <Input id="barcode" name="barcode" defaultValue={editProduct?.barcode || ''} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Категория</Label>
                <Input id="category" name="category" defaultValue={editProduct?.category || ''} />
              </div>
              <Button type="submit" className="w-full">
                {editProduct ? 'Сохранить' : 'Создать'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Поиск по SKU, названию..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p>Загрузка...</p>
          ) : products && products.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SKU</TableHead>
                  <TableHead>Название</TableHead>
                  <TableHead>Категория</TableHead>
                  <TableHead className="text-right">Остаток</TableHead>
                  <TableHead className="text-right">Доступно</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => (
                  <TableRow key={product.sku}>
                    <TableCell className="font-medium">{product.sku}</TableCell>
                    <TableCell>{product.name || '—'}</TableCell>
                    <TableCell>
                      {product.category ? (
                        <Badge variant="secondary">{product.category}</Badge>
                      ) : '—'}
                    </TableCell>
                    <TableCell className="text-right">{product.stock?.total || 0}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant={product.stock?.available ? 'default' : 'destructive'}>
                        {product.stock?.available || 0}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2 justify-end">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setEditProduct(product)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            if (confirm('Удалить товар?')) {
                              deleteMutation.mutate(product.sku)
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
              Нет товаров. Добавьте первый товар!
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
