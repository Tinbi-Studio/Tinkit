<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useToast } from '@/stores/toast'
import {
  Search,
  Trash2,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-vue-next'
import UiModal from '@/components/ui/UiModal.vue'
import UiEmptyState from '@/components/ui/UiEmptyState.vue'
import UiSelect from '@/components/ui/UiSelect.vue'
import { exportToXLSX, exportToPDF } from '@/utils/exportData'

interface UserRecord {
  id: number
  name: string
  handle: string
  email: string
  role: 'Admin' | 'Editor' | 'Author' | 'Maintainer' | 'Subscriber'
  department: string
  plan: string
  status: 'Active' | 'Pending' | 'Inactive'
  joinedAt: string
}

const toast = useToast()

const users = ref<UserRecord[]>([
  { id: 1, name: 'Arif Budiman', handle: '@arifb', email: 'arif.budiman@tinkit.example', role: 'Admin', department: 'Engineering', plan: 'Enterprise', status: 'Active', joinedAt: '12 Jan 2024' },
  { id: 2, name: 'Rina Kartika', handle: '@rinak', email: 'rina.kartika@tinkit.example', role: 'Maintainer', department: 'Design Studio', plan: 'Team', status: 'Active', joinedAt: '04 Feb 2024' },
  { id: 3, name: 'Dimas Pratama', handle: '@dimasp', email: 'dimas.pratama@tinkit.example', role: 'Editor', department: 'Engineering', plan: 'Company', status: 'Active', joinedAt: '19 Mar 2024' },
  { id: 4, name: 'Nadia Putri', handle: '@nadiap', email: 'nadia.putri@tinkit.example', role: 'Author', department: 'Product', plan: 'Basic', status: 'Pending', joinedAt: '28 Apr 2024' },
  { id: 5, name: 'Fajar Nugroho', handle: '@fajarn', email: 'fajar.nugroho@tinkit.example', role: 'Subscriber', department: 'Marketing', plan: 'Basic', status: 'Active', joinedAt: '15 Mei 2024' },
  { id: 6, name: 'Siti Aminah', handle: '@sitia', email: 'siti.aminah@tinkit.example', role: 'Admin', department: 'Finance', plan: 'Enterprise', status: 'Active', joinedAt: '02 Jun 2024' },
  { id: 7, name: 'Hendra Wijaya', handle: '@hendraw', email: 'hendra.wijaya@tinkit.example', role: 'Maintainer', department: 'Engineering', plan: 'Team', status: 'Inactive', joinedAt: '21 Jul 2024' },
  { id: 8, name: 'Maya Sari', handle: '@mayas', email: 'maya.sari@tinkit.example', role: 'Editor', department: 'Customer Success', plan: 'Company', status: 'Active', joinedAt: '09 Agu 2024' },
  { id: 9, name: 'Reza Rahadian', handle: '@rezar', email: 'reza.rahadian@tinkit.example', role: 'Author', department: 'Design Studio', plan: 'Team', status: 'Active', joinedAt: '14 Sep 2024' },
  { id: 10, name: 'Larasati Dewi', handle: '@larasatid', email: 'larasati.dewi@tinkit.example', role: 'Subscriber', department: 'Product', plan: 'Basic', status: 'Pending', joinedAt: '30 Okt 2024' },
  { id: 11, name: 'Bima Sakti', handle: '@bimas', email: 'bima.sakti@tinkit.example', role: 'Editor', department: 'Engineering', plan: 'Enterprise', status: 'Active', joinedAt: '11 Nov 2024' },
  { id: 12, name: 'Putri Ayu', handle: '@putria', email: 'putri.ayu@tinkit.example', role: 'Subscriber', department: 'Marketing', plan: 'Basic', status: 'Inactive', joinedAt: '05 Des 2024' },
])

// Filters & Sorting
const searchQuery = ref('')
const roleFilter = ref<string>('ALL')
const departmentFilter = ref<string>('ALL')
const statusFilter = ref<string>('ALL')
const sortField = ref<'name' | 'role' | 'department'>('name')
const sortAsc = ref(true)

const roleOptions = [
  { label: 'Semua peran', value: 'ALL' },
  { label: 'Admin', value: 'Admin' },
  { label: 'Author', value: 'Author' },
  { label: 'Editor', value: 'Editor' },
  { label: 'Maintainer', value: 'Maintainer' },
  { label: 'Subscriber', value: 'Subscriber' },
]

const departmentOptions = [
  { label: 'Semua departemen', value: 'ALL' },
  { label: 'Engineering', value: 'Engineering' },
  { label: 'Design Studio', value: 'Design Studio' },
  { label: 'Product', value: 'Product' },
  { label: 'Marketing', value: 'Marketing' },
  { label: 'Finance', value: 'Finance' },
  { label: 'Customer Success', value: 'Customer Success' },
]

const statusOptions = [
  { label: 'Semua status', value: 'ALL' },
  { label: 'Active', value: 'Active' },
  { label: 'Pending', value: 'Pending' },
  { label: 'Inactive', value: 'Inactive' },
]

// Pagination & Selection
const currentPage = ref(1)
const pageSize = ref(7)
const pageSizeOptions = [5, 7, 10, 25]
const selectedIds = ref<number[]>([])
watch(pageSize, () => { currentPage.value = 1 })

const userExportCols = [
  { key: 'name', label: 'Full Name' },
  { key: 'handle', label: 'Username' },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Role' },
  { key: 'department', label: 'Department' },
  { key: 'plan', label: 'Plan' },
  { key: 'status', label: 'Status' },
]

async function handleExportUsersXLSX() {
  if (!filteredUsers.value.length) return
  try {
    await exportToXLSX(userExportCols, filteredUsers.value, {
      filename: 'tinkit-users-list', sheetName: 'Users Directory', title: 'Direktori pengguna',
    })
    toast.success('File Excel berhasil dibuat')
  } catch {
    toast.error('Ekspor gagal', 'Coba lagi atau gunakan PDF.')
  }
}

function handleExportUsersPDF() {
  if (!filteredUsers.value.length) return
  const opened = exportToPDF(userExportCols, filteredUsers.value, {
    title: 'Tinkit Enterprise Users Directory',
  })
  if (!opened) toast.error('Jendela cetak diblokir', 'Izinkan pop-up untuk mencetak PDF.')
}

const filteredUsers = computed(() => {
  return users.value
    .filter((u) => {
      const q = searchQuery.value.toLowerCase().trim()
      const matchQuery =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q)
      const matchRole = roleFilter.value === 'ALL' || u.role === roleFilter.value
      const matchDept = departmentFilter.value === 'ALL' || u.department === departmentFilter.value
      const matchStatus = statusFilter.value === 'ALL' || u.status === statusFilter.value
      return matchQuery && matchRole && matchDept && matchStatus
    })
    .sort((a, b) => {
      const valA = a[sortField.value].toLowerCase()
      const valB = b[sortField.value].toLowerCase()
      return sortAsc.value ? valA.localeCompare(valB) : valB.localeCompare(valA)
    })
})

const paginatedUsers = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredUsers.value.slice(start, start + pageSize.value)
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredUsers.value.length / pageSize.value)))

watch([searchQuery, roleFilter, departmentFilter, statusFilter], () => { currentPage.value = 1 })
watch(totalPages, pages => { currentPage.value = Math.min(pages, currentPage.value) })

const allVisibleSelected = computed(() => {
  if (paginatedUsers.value.length === 0) return false
  return paginatedUsers.value.every((u) => selectedIds.value.includes(u.id))
})

function toggleSelectAll() {
  if (allVisibleSelected.value) {
    selectedIds.value = selectedIds.value.filter(
      (id) => !paginatedUsers.value.some((u) => u.id === id),
    )
  } else {
    const newIds = new Set([...selectedIds.value, ...paginatedUsers.value.map((u) => u.id)])
    selectedIds.value = Array.from(newIds)
  }
}

function toggleSelectUser(id: number) {
  const idx = selectedIds.value.indexOf(id)
  if (idx === -1) selectedIds.value.push(id)
  else selectedIds.value.splice(idx, 1)
}

function toggleSort(field: 'name' | 'role' | 'department') {
  if (sortField.value === field) {
    sortAsc.value = !sortAsc.value
  } else {
    sortField.value = field
    sortAsc.value = true
  }
}

function resetFilters() {
  searchQuery.value = ''
  roleFilter.value = 'ALL'
  departmentFilter.value = 'ALL'
  statusFilter.value = 'ALL'
  currentPage.value = 1
}

function deleteSelected() {
  const count = selectedIds.value.length
  if (!window.confirm('Hapus ' + count + ' pengguna terpilih?')) return
  users.value = users.value.filter((u) => !selectedIds.value.includes(u.id))
  selectedIds.value = []
  toast.warning('Pengguna Dihapus', `${count} akun pengguna telah dihapus dari daftar.`)
}

function deleteSingleUser(user: UserRecord) {
  if (!window.confirm('Hapus pengguna ' + user.name + '?')) return
  users.value = users.value.filter((u) => u.id !== user.id)
  selectedIds.value = selectedIds.value.filter((id) => id !== user.id)
  toast.warning('Pengguna Dihapus', `${user.name} telah dihapus.`)
}

// Add User Modal
const showAddModal = ref(false)
const editing = ref<UserRecord | null>(null)
const preview = ref<UserRecord | null>(null)
function openUser(user?: UserRecord) {
  editing.value = user ?? null
  newUser.value = {
    name: user?.name ?? '', email: user?.email ?? '', role: user?.role ?? 'Editor',
    department: user?.department ?? '', plan: user?.plan ?? 'Team',
  }
  showAddModal.value = true
}
const newUser = ref({
  name: '',
  email: '',
  role: 'Editor' as UserRecord['role'],
  department: 'Engineering',
  plan: 'Team',
})

function handleAddUser() {
  if (!newUser.value.name.trim() || !newUser.value.email.trim()) {
    toast.error('Data Belum Lengkap', 'Harap isi nama lengkap dan alamat email.')
    return
  }
  if (users.value.some(user => user.id !== editing.value?.id && user.email.toLowerCase() === newUser.value.email.trim().toLowerCase())) {
    toast.error('Email sudah terdaftar', 'Gunakan alamat email lain.')
    return
  }
  if (editing.value) {
    Object.assign(editing.value, newUser.value, { name: newUser.value.name.trim(), email: newUser.value.email.trim() })
    showAddModal.value = false
    toast.success('Data pengguna disimpan')
    return
  }
  const id = Math.max(0, ...users.value.map((u) => u.id)) + 1
  const handle = '@' + (newUser.value.name.trim().toLowerCase().replace(/\s+/g, '').slice(0, 8) || `user${id}`)
  users.value.unshift({
    id,
    name: newUser.value.name.trim(),
    handle,
    email: newUser.value.email.trim(),
    role: newUser.value.role,
    department: newUser.value.department.trim() || 'Engineering',
    plan: newUser.value.plan,
    status: 'Active',
    joinedAt: 'Baru saja',
  })
  showAddModal.value = false
  toast.success('Pengguna Ditambahkan', `${newUser.value.name} berhasil didaftarkan.`)
  newUser.value = { name: '', email: '', role: 'Editor', department: 'Engineering', plan: 'Team' }
}

const statusBadgeMap: Record<UserRecord['status'], string> = {
  Active: 'badge-soft badge-success',
  Pending: 'badge-soft badge-warning',
  Inactive: 'badge-soft badge-neutral',
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}
</script>

<template>
  <div class="space-y-4">
    <div>
      <h1 class="text-2xl font-semibold tracking-tight">Pengguna</h1>
      <p class="mt-1 text-sm text-[var(--text-muted)]">Data contoh · {{ users.length }} pengguna, {{ users.filter(user => user.status === 'Active').length }} aktif, {{ users.filter(user => user.status === 'Pending').length }} menunggu.</p>
    </div>

    <!-- Main Users List Card (Filter pengguna + Action Toolbar + Table + Pagination) -->
    <div class="card card-bordered overflow-visible">
      <!-- 1. Search Filters Header Section -->
      <div class="p-5">
        <h5 class="card-title mb-4">Search Filters</h5>
        <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
          <UiSelect
            v-model="roleFilter"
            :options="roleOptions"
            placeholder="Select Role"
            :clearable="false"
          />
          <UiSelect
            v-model="departmentFilter"
            :options="departmentOptions"
            placeholder="Select Department"
            :clearable="false"
          />
          <UiSelect
            v-model="statusFilter"
            :options="statusOptions"
            placeholder="Select Status"
            :clearable="false"
          />
        </div>
      </div>

      <!-- 2. Datatable Action Toolbar -->
      <div class="flex flex-col gap-3 border-t border-base-300/80 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
        <!-- Left: Custom Polished Per-Page Selector + Bulk Delete -->
        <div class="flex flex-wrap items-center gap-3">
          <select v-model.number="pageSize" aria-label="Baris per halaman" class="input input-sm w-auto">
            <option v-for="size in pageSizeOptions" :key="size" :value="size">{{ size }} baris</option>
          </select>

          <button
            v-if="selectedIds.length > 0"
            class="btn btn-error btn-sm gap-1.5"
            @click="deleteSelected"
          >
            <Trash2 class="h-3.5 w-3.5" />
            Hapus ({{ selectedIds.length }})
          </button>
        </div>

        <!-- Right: Search Input + Export XLSX + Export PDF + Tambah pengguna -->
        <div class="flex flex-wrap items-center gap-2.5">
          <div class="relative w-full sm:w-56">
            <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-base-content/40" />
            <input
              v-model="searchQuery"
              type="text"
              aria-label="Cari pengguna" placeholder="Cari pengguna…"
              class="input input-sm pl-9"
              @input="currentPage = 1"
            />
          </div>

          <button
            type="button"
            class="btn btn-sm"
            title="Ekspor ke Excel (.xlsx)"
            :disabled="!filteredUsers.length" @click="handleExportUsersXLSX"
          >
            <span>XLSX</span>
          </button>

          <button
            type="button"
            class="btn btn-sm"
            title="Ekspor ke PDF (.pdf)"
            :disabled="!filteredUsers.length" @click="handleExportUsersPDF"
          >
            <span>PDF</span>
          </button>

          <button class="btn btn-primary btn-sm gap-1.5" @click="openUser()">
            Tambah pengguna
          </button>
        </div>
      </div>

      <!-- 3. Tinkit Users Table -->
      <div v-if="filteredUsers.length > 0" class="overflow-x-auto border-t border-base-300/80">
        <table class="table table-hover whitespace-nowrap">
          <thead>
            <tr>
              <th class="w-12">
                <input
                  type="checkbox"
                  class="checkbox checkbox-sm"
                  aria-label="Pilih halaman ini" :checked="allVisibleSelected"
                  @change="toggleSelectAll"
                />
              </th>
              <th>
                <button
                  class="inline-flex items-center gap-1.5 hover:text-primary transition-colors uppercase"
                  @click="toggleSort('name')"
                >
                  Pengguna
                  <ArrowUpDown class="h-3.5 w-3.5 opacity-50" />
                </button>
              </th>
              <th>Email</th>
              <th>
                <button
                  class="inline-flex items-center gap-1.5 hover:text-primary transition-colors uppercase"
                  @click="toggleSort('role')"
                >
                  Peran
                  <ArrowUpDown class="h-3.5 w-3.5 opacity-50" />
                </button>
              </th>
              <th>
                <button
                  class="inline-flex items-center gap-1.5 hover:text-primary transition-colors uppercase"
                  @click="toggleSort('department')"
                >
                  Paket / Departemen
                  <ArrowUpDown class="h-3.5 w-3.5 opacity-50" />
                </button>
              </th>
              <th>Status</th>
              <th class="text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="user in paginatedUsers"
              :key="user.id"
              :class="{ 'bg-primary/5': selectedIds.includes(user.id) }"
            >
              <td>
                <input
                  type="checkbox"
                  class="checkbox checkbox-sm"
                  :checked="selectedIds.includes(user.id)"
                  :aria-label="'Pilih ' + user.name" @change="toggleSelectUser(user.id)"
                />
              </td>
              <td>
                <div class="flex items-center gap-3">
                  <div
                    class="avatar-soft-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                  >
                    {{ getInitials(user.name) }}
                  </div>
                  <div>
                    <button class="font-semibold hover:underline" @click="preview = user">{{ user.name }}</button>
                    <p class="text-xs text-base-content/50">{{ user.handle }}</p>
                  </div>
                </div>
              </td>
              <td class="text-base-content/75">{{ user.email }}</td>
              <td>
                {{ user.role }}
              </td>
              <td>
                <div>
                  <span class="font-medium text-base-content/85">{{ user.plan }}</span>
                  <span class="block text-xs text-base-content/50">{{ user.department }}</span>
                </div>
              </td>
              <td>
                <span class="badge px-2.5 py-0.5 text-xs font-medium" :class="statusBadgeMap[user.status]">
                  {{ user.status }}
                </span>
              </td>
              <td class="text-right">
                <div class="inline-flex items-center gap-1">
                  <button class="btn btn-ghost btn-sm" @click="openUser(user)">Edit</button>
                  <button class="btn btn-ghost btn-sm text-error" @click="deleteSingleUser(user)">Hapus</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Empty State -->
      <div v-else class="border-t border-base-300/80 p-6">
        <UiEmptyState
          title="Tidak Ada Pengguna Ditemukan"
          description="Coba sesuaikan kata kunci pencarian atau reset filter untuk melihat seluruh daftar pengguna."
        >
          <template #actions>
            <button type="button" class="btn btn-primary btn-sm" @click="resetFilters">
              Reset Filter
            </button>
          </template>
        </UiEmptyState>
      </div>

      <!-- 4. Pagination Footer -->
      <div
        v-if="filteredUsers.length > 0"
        class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-5 py-4 border-t border-base-300/80 text-xs text-base-content/60"
      >
        <div>
          Menampilkan
          <span class="font-semibold text-base-content">{{ (currentPage - 1) * pageSize + 1 }}</span>
          –
          <span class="font-semibold text-base-content">{{ Math.min(currentPage * pageSize, filteredUsers.length) }}</span>
          dari
          <span class="font-semibold text-base-content">{{ filteredUsers.length }}</span>
          pengguna
        </div>

        <div class="flex items-center gap-1">
          <button
            class="btn btn-xs btn-square bg-base-200/70 border-transparent text-base-content/70 hover:bg-primary/15 hover:text-primary shadow-none"
            :disabled="currentPage <= 1"
            aria-label="Halaman sebelumnya" @click="currentPage--"
          >
            <ChevronLeft class="h-3.5 w-3.5" />
          </button>
          <button
            v-for="p in totalPages"
            :key="p"
            class="btn btn-xs h-7 min-w-7 rounded-btn font-medium"
            :class="
              p === currentPage
                ? 'btn-primary'
                : 'bg-base-200/70 border-transparent text-base-content/70 hover:bg-primary/15 hover:text-primary shadow-none'
            "
            :aria-current="currentPage === p ? 'page' : undefined" @click="currentPage = p"
          >
            {{ p }}
          </button>
          <button
            class="btn btn-xs btn-square bg-base-200/70 border-transparent text-base-content/70 hover:bg-primary/15 hover:text-primary shadow-none"
            :disabled="currentPage >= totalPages"
            aria-label="Halaman berikutnya" @click="currentPage++"
          >
            <ChevronRight class="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>

    <UiModal :model-value="!!preview" :title="preview?.name" @update:model-value="preview = null">
      <dl v-if="preview" class="grid grid-cols-[auto_1fr] gap-3 text-sm">
        <dt>Email</dt><dd class="break-all">{{ preview.email }}</dd>
        <dt>Departemen</dt><dd>{{ preview.department }}</dd>
        <dt>Peran</dt><dd>{{ preview.role }}</dd>
        <dt>Bergabung</dt><dd>{{ preview.joinedAt }}</dd>
      </dl>
    </UiModal>
    <UiModal
      v-model="showAddModal"
      :title="editing ? 'Edit pengguna' : 'Tambah pengguna'"
    >
      <form id="user-form" class="space-y-4" @submit.prevent="handleAddUser">
        <div class="form-control">
          <label class="label-text" for="user-name">Nama lengkap</label>
          <input id="user-name" v-model="newUser.name" type="text" class="input" placeholder="Nama lengkap" required />
        </div>
        <div class="form-control">
          <label class="label-text" for="user-email">Email</label>
          <input id="user-email" v-model="newUser.email" type="email" class="input" placeholder="nama@contoh.id" required />
        </div>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div class="form-control">
            <label class="label-text" for="user-role">Peran</label>
            <select id="user-role" v-model="newUser.role" class="select">
              <option value="Admin">Admin</option>
              <option value="Maintainer">Maintainer</option>
              <option value="Editor">Editor</option>
              <option value="Author">Author</option>
              <option value="Subscriber">Subscriber</option>
            </select>
          </div>
          <div class="form-control">
            <label class="label-text" for="user-department">Departemen</label>
            <input id="user-department" v-model="newUser.department" type="text" class="input" placeholder="Engineering" />
          </div>
        </div>
      </form>
      <template #footer>
        <button class="btn btn-ghost btn-sm" @click="showAddModal = false">Batal</button>
        <button class="btn btn-primary btn-sm" type="submit" form="user-form">Simpan</button>
      </template>
    </UiModal>
  </div>
</template>
