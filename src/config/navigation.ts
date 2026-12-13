import {
  BarChart3, CalendarDays, Columns3, FilePlus2, LayoutDashboard, ListChecks,
  LogIn, Mail, MessagesSquare, Package, PanelsTopLeft, ReceiptText, Settings,
  ShieldAlert, UserCircle, Users,
} from 'lucide-vue-next'

export const navigation = [
  {
    label: 'Bisnis',
    items: [
      { label: 'Dashboard', to: '/', icon: LayoutDashboard },
      { label: 'Pesanan', to: '/orders', icon: ReceiptText },
      { label: 'Produk', to: '/products', icon: Package },
      { label: 'Analitik', to: '/analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'Ruang kerja',
    items: [
      { label: 'Pengguna', to: '/users', icon: Users },
      { label: 'Kotak masuk', to: '/inbox', icon: MessagesSquare },
      { label: 'Email', to: '/mail', icon: Mail },
      { label: 'Kalender', to: '/calendar', icon: CalendarDays },
      { label: 'Kanban', to: '/kanban', icon: Columns3 },
      { label: 'Pengaturan', to: '/settings', icon: Settings },
    ],
  },
  {
    label: 'Tinkit UI',
    items: [
      { label: 'Komponen', to: '/components', icon: PanelsTopLeft },
      { label: 'Buat proyek', to: '/project-wizard', icon: FilePlus2 },
      { label: 'Onboarding', to: '/onboarding', icon: ListChecks },
      { label: 'Profil', to: '/profile', icon: UserCircle },
      { label: 'Login', to: '/login', icon: LogIn },
      { label: 'Halaman error', to: '/error/404', icon: ShieldAlert },
    ],
  },
]

export const pages = navigation.flatMap(group =>
  group.items.map(item => ({ ...item, group: group.label })),
)
