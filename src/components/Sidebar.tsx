import { Link, useLocation } from '@tanstack/react-router'
import { Package, Layers, ShoppingCart, BarChart3, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/', label: 'Dashboard', icon: BarChart3 },
  { href: '/products', label: 'Товары', icon: Package },
  { href: '/batches', label: 'Партии', icon: Layers },
  { href: '/sales', label: 'Продажи', icon: ShoppingCart },
  { href: '/settings', label: 'Настройки', icon: Settings },
]

export function Sidebar() {
  const location = useLocation()

  return (
    <aside className="w-64 border-r bg-card min-h-screen p-4">
      <div className="mb-8">
        <h1 className="text-xl font-bold">Stock-Hub</h1>
        <p className="text-sm text-muted-foreground">CRM для маркетплейсов</p>
      </div>

      <nav className="space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.href
          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
