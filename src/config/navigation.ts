import {
  BarChart3, FolderKanban, LayoutDashboard, MessagesSquare, Package,
  PanelsTopLeft, ReceiptText, UserCircle, Users, Files, type LucideIcon,
} from 'lucide-vue-next'

type Page = { label: string; to: string }
type Link = Page & { icon: LucideIcon }
export type Submenu = { label: string; icon: LucideIcon; children: Page[] }
type Section = { label: string; items: (Link | Submenu)[] }

export const navigation: Section[] = [
  {
    label: 'Bisnis',
    items: [
      { label: 'Dasbor', to: '/', icon: LayoutDashboard },
      { label: 'Pesanan', to: '/orders', icon: ReceiptText },
      {
        label: 'Produk', icon: Package,
        children: [
          { label: 'Daftar produk', to: '/products' },
          { label: 'Tambah produk', to: '/products/new' },
        ],
      },
      { label: 'Analitik', to: '/analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'Ruang kerja',
    items: [
      { label: 'Pengguna', to: '/users', icon: Users },
      {
        label: 'Komunikasi', icon: MessagesSquare,
        children: [
          { label: 'Kotak masuk', to: '/inbox' },
          { label: 'Email', to: '/mail' },
          { label: 'Tulis email', to: '/mail/compose' },
        ],
      },
      {
        label: 'Proyek', icon: FolderKanban,
        children: [
          { label: 'Kanban', to: '/kanban' },
          { label: 'Kalender', to: '/calendar' },
          { label: 'Buat proyek', to: '/project-wizard' },
        ],
      },
      {
        label: 'Akun', icon: UserCircle,
        children: [
          { label: 'Profil', to: '/profile' },
          { label: 'Pengaturan', to: '/settings' },
        ],
      },
    ],
  },
  {
    label: 'Tinkit UI',
    items: [
      { label: 'Komponen', to: '/components', icon: PanelsTopLeft },
      {
        label: 'Halaman contoh', icon: Files,
        children: [
          { label: 'Panduan awal', to: '/onboarding' },
          { label: 'Masuk', to: '/login' },
          { label: 'Halaman kesalahan', to: '/error/404' },
        ],
      },
    ],
  },
]

export const pages = navigation.flatMap(section =>
  section.items.flatMap(item => 'children' in item
    ? item.children.map(child => ({ ...child, group: section.label, parent: item.label }))
    : [{ label: item.label, to: item.to, group: section.label, parent: '' }]),
)

export function findPage(path: string) {
  const clean = path.replace(/\/$/, '') || '/'
  if (clean === '/error' || clean.startsWith('/error/')) return pages.find(page => page.to === '/error/404')
  return pages.find(page => page.to === clean) ?? pages.find(page => clean.startsWith(page.to + '/'))
}
