<script setup lang="ts">
import { computed, ref } from 'vue'
import { useToast } from '@/stores/toast'
import UiDataTable from '@/components/ui/UiDataTable.vue'
import UiDrawer from '@/components/ui/UiDrawer.vue'
import UiConfirmDialog from '@/components/ui/UiConfirmDialog.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiModal from '@/components/ui/UiModal.vue'
import UiEmptyState from '@/components/ui/UiEmptyState.vue'
import UiSelect from '@/components/ui/UiSelect.vue'
import type { TableColumn, TableSortOption, TableSortRule } from '@/types/table'
import { applySubsetRowOrder } from '@/utils/table'

interface UserRecord {
  id: number
  name: string
  handle: string
  email: string
  role: 'Admin' | 'Editor' | 'Penulis' | 'Pengelola' | 'Pelanggan'
  department: string
  plan: string
  status: 'Aktif' | 'Menunggu' | 'Nonaktif'
  joinedAt: string
}

const toast = useToast()

const users = ref<UserRecord[]>([
  { id: 1, name: 'Arif Budiman', handle: '@arifb', email: 'arif.budiman@tinkit.example', role: 'Admin', department: 'Teknik', plan: 'Perusahaan', status: 'Aktif', joinedAt: '12 Jan 2024' },
  { id: 2, name: 'Rina Kartika', handle: '@rinak', email: 'rina.kartika@tinkit.example', role: 'Pengelola', department: 'Studio Desain', plan: 'Tim', status: 'Aktif', joinedAt: '04 Feb 2024' },
  { id: 3, name: 'Dimas Pratama', handle: '@dimasp', email: 'dimas.pratama@tinkit.example', role: 'Editor', department: 'Teknik', plan: 'Bisnis', status: 'Aktif', joinedAt: '19 Mar 2024' },
  { id: 4, name: 'Nadia Putri', handle: '@nadiap', email: 'nadia.putri@tinkit.example', role: 'Penulis', department: 'Produk', plan: 'Dasar', status: 'Menunggu', joinedAt: '28 Apr 2024' },
  { id: 5, name: 'Fajar Nugroho', handle: '@fajarn', email: 'fajar.nugroho@tinkit.example', role: 'Pelanggan', department: 'Pemasaran', plan: 'Dasar', status: 'Aktif', joinedAt: '15 Mei 2024' },
  { id: 6, name: 'Siti Aminah', handle: '@sitia', email: 'siti.aminah@tinkit.example', role: 'Admin', department: 'Keuangan', plan: 'Perusahaan', status: 'Aktif', joinedAt: '02 Jun 2024' },
  { id: 7, name: 'Hendra Wijaya', handle: '@hendraw', email: 'hendra.wijaya@tinkit.example', role: 'Pengelola', department: 'Teknik', plan: 'Tim', status: 'Nonaktif', joinedAt: '21 Jul 2024' },
  { id: 8, name: 'Maya Sari', handle: '@mayas', email: 'maya.sari@tinkit.example', role: 'Editor', department: 'Layanan Pelanggan', plan: 'Bisnis', status: 'Aktif', joinedAt: '09 Agu 2024' },
  { id: 9, name: 'Reza Rahadian', handle: '@rezar', email: 'reza.rahadian@tinkit.example', role: 'Penulis', department: 'Studio Desain', plan: 'Tim', status: 'Aktif', joinedAt: '14 Sep 2024' },
  { id: 10, name: 'Larasati Dewi', handle: '@larasatid', email: 'larasati.dewi@tinkit.example', role: 'Pelanggan', department: 'Produk', plan: 'Dasar', status: 'Menunggu', joinedAt: '30 Okt 2024' },
  { id: 11, name: 'Bima Sakti', handle: '@bimas', email: 'bima.sakti@tinkit.example', role: 'Editor', department: 'Teknik', plan: 'Perusahaan', status: 'Aktif', joinedAt: '11 Nov 2024' },
  { id: 12, name: 'Putri Ayu', handle: '@putria', email: 'putri.ayu@tinkit.example', role: 'Pelanggan', department: 'Pemasaran', plan: 'Dasar', status: 'Nonaktif', joinedAt: '05 Des 2024' },
])

const roleFilter = ref<string>('ALL')
const departmentFilter = ref<string>('ALL')
const statusFilter = ref<string>('ALL')

const roleOptions = [
  { label: 'Semua peran', value: 'ALL' },
  { label: 'Admin', value: 'Admin' },
  { label: 'Penulis', value: 'Penulis' },
  { label: 'Editor', value: 'Editor' },
  { label: 'Pengelola', value: 'Pengelola' },
  { label: 'Pelanggan', value: 'Pelanggan' },
]

const departmentOptions = [
  { label: 'Semua departemen', value: 'ALL' },
  { label: 'Teknik', value: 'Teknik' },
  { label: 'Studio Desain', value: 'Studio Desain' },
  { label: 'Produk', value: 'Produk' },
  { label: 'Pemasaran', value: 'Pemasaran' },
  { label: 'Keuangan', value: 'Keuangan' },
  { label: 'Layanan Pelanggan', value: 'Layanan Pelanggan' },
]

const statusOptions = [
  { label: 'Semua status', value: 'ALL' },
  { label: 'Aktif', value: 'Aktif' },
  { label: 'Menunggu', value: 'Menunggu' },
  { label: 'Nonaktif', value: 'Nonaktif' },
]

const defaultSort: TableSortRule[] = [{ key: 'name', direction: 'asc' }]

const columns: TableColumn<UserRecord>[] = [
  { key: 'name', label: 'Pengguna', sortable: true, sortType: 'text', hideable: false },
  { key: 'email', label: 'Email', sortable: true, sortType: 'text' },
  { key: 'role', label: 'Peran', sortable: true, sortType: 'text' },
  {
    key: 'department',
    label: 'Paket / Departemen',
    sortable: true,
    sortType: 'text',
    exportValue: (row) => `${row.plan} (${row.department})`,
  },
  {
    key: 'status',
    label: 'Status',
    sortable: true,
    sortType: 'status',
    statusOrder: { Aktif: 0, Menunggu: 1, Nonaktif: 2 },
  },
  { key: 'actions', label: 'Aksi', align: 'right', pinned: 'right', exportable: false },
]

const extraSortOptions: TableSortOption<UserRecord>[] = [
  { key: 'plan', label: 'Paket', sortType: 'text' },
]

const filteredUsers = computed(() =>
  users.value.filter((u) => {
    const matchRole = roleFilter.value === 'ALL' || u.role === roleFilter.value
    const matchDept = departmentFilter.value === 'ALL' || u.department === departmentFilter.value
    const matchStatus = statusFilter.value === 'ALL' || u.status === statusFilter.value
    return matchRole && matchDept && matchStatus
  }),
)

const hasPageFilters = computed(
  () => roleFilter.value !== 'ALL' || departmentFilter.value !== 'ALL' || statusFilter.value !== 'ALL',
)

function resetFilters() {
  roleFilter.value = 'ALL'
  departmentFilter.value = 'ALL'
  statusFilter.value = 'ALL'
}

const pendingDelete = ref<UserRecord[]>([])
function deleteUsers() {
  const rows = pendingDelete.value
  const ids = new Set(rows.map((u) => u.id))
  users.value = users.value.filter((u) => !ids.has(u.id))
  toast.warning('Pengguna Dihapus', `${rows.length} akun pengguna telah dihapus dari daftar.`)
}

function handleUserReorder(orderedIds: PropertyKey[]) {
  users.value = applySubsetRowOrder(users.value, orderedIds, (user) => user.id)
}

const showAddModal = ref(false)
const editing = ref<UserRecord | null>(null)
const preview = ref<UserRecord | null>(null)

const newUser = ref({
  name: '',
  email: '',
  role: 'Editor' as UserRecord['role'],
  department: 'Teknik',
  plan: 'Tim',
})

function openUser(user?: UserRecord) {
  editing.value = user ?? null
  newUser.value = {
    name: user?.name ?? '',
    email: user?.email ?? '',
    role: user?.role ?? 'Editor',
    department: user?.department ?? 'Teknik',
    plan: user?.plan ?? 'Tim',
  }
  showAddModal.value = true
}

function handleAddUser() {
  if (!newUser.value.name.trim() || !newUser.value.email.trim()) {
    toast.error('Data Belum Lengkap', 'Harap isi nama lengkap dan alamat email.')
    return
  }
  if (
    users.value.some(
      (user) =>
        user.id !== editing.value?.id &&
        user.email.toLowerCase() === newUser.value.email.trim().toLowerCase(),
    )
  ) {
    toast.error('Email sudah terdaftar', 'Gunakan alamat email lain.')
    return
  }
  if (editing.value) {
    Object.assign(editing.value, newUser.value, {
      name: newUser.value.name.trim(),
      email: newUser.value.email.trim(),
    })
    showAddModal.value = false
    toast.success('Data pengguna disimpan')
    return
  }
  const id = Math.max(0, ...users.value.map((u) => u.id)) + 1
  const handle =
    '@' + (newUser.value.name.trim().toLowerCase().replace(/\s+/g, '').slice(0, 8) || `user${id}`)
  users.value.unshift({
    id,
    name: newUser.value.name.trim(),
    handle,
    email: newUser.value.email.trim(),
    role: newUser.value.role,
    department: newUser.value.department.trim() || 'Teknik',
    plan: newUser.value.plan,
    status: 'Aktif',
    joinedAt: 'Baru saja',
  })
  showAddModal.value = false
  toast.success('Pengguna Ditambahkan', `${newUser.value.name} berhasil didaftarkan.`)
  newUser.value = { name: '', email: '', role: 'Editor', department: 'Teknik', plan: 'Tim' }
}

const statusBadgeMap: Record<UserRecord['status'], string> = {
  Aktif: 'badge-soft badge-success',
  Menunggu: 'badge-soft badge-warning',
  Nonaktif: 'badge-soft badge-neutral',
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
      <p class="mt-1 text-sm text-[var(--text-muted)]">
        Data contoh · {{ users.length }} pengguna, {{ users.filter((u) => u.status === 'Aktif').length }} aktif,
        {{ users.filter((u) => u.status === 'Menunggu').length }} menunggu.
      </p>
    </div>

    <div class="card card-bordered overflow-visible p-5">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h5 class="card-title">Filter pengguna</h5>
        <button
          v-if="hasPageFilters"
          type="button"
          class="text-xs font-semibold text-primary hover:underline"
          @click="resetFilters"
        >
          Atur ulang filter
        </button>
      </div>
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        <UiSelect
          v-model="roleFilter"
          :options="roleOptions"
          placeholder="Pilih peran"
          :clearable="false"
        />
        <UiSelect
          v-model="departmentFilter"
          :options="departmentOptions"
          placeholder="Pilih departemen"
          :clearable="false"
        />
        <div class="sm:col-span-2 lg:col-span-1">
          <UiSelect
            v-model="statusFilter"
            :options="statusOptions"
            placeholder="Pilih status"
            :clearable="false"
          />
        </div>
      </div>
    </div>

    <UiDataTable
      :columns="columns"
      :items="filteredUsers"
      :default-sort="defaultSort"
      :extra-sort-options="extraSortOptions"
      preferences-key="users"
      draggable-rows
      :initial-page-size="7"
      :page-size-options="[5, 7, 10, 25]"
      export-title="Direktori pengguna Tinkit"
      export-filename="tinkit-users"
      @reorder="handleUserReorder"
      @bulk-delete="pendingDelete = $event"
    >
      <template #toolbar-right>
        <button type="button" class="btn btn-primary btn-sm" @click="openUser()">
          Tambah pengguna
        </button>
      </template>

      <template #cell-name="{ item }">
        <div class="flex items-center gap-3">
          <div class="avatar-soft-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
            {{ getInitials(item.name) }}
          </div>
          <div>
            <button type="button" class="whitespace-nowrap font-semibold hover:underline" @click="preview = item">
              {{ item.name }}
            </button>
            <p class="text-xs text-theme-muted">{{ item.handle }}</p>
          </div>
        </div>
      </template>

      <template #cell-email="{ item }">
        <span class="block max-w-[180px] truncate text-base-content/75" :title="item.email">
          {{ item.email }}
        </span>
      </template>

      <template #cell-department="{ item }">
        <div>
          <span class="font-medium text-base-content/85">{{ item.plan }}</span>
          <span class="block text-xs text-theme-muted">{{ item.department }}</span>
        </div>
      </template>

      <template #cell-status="{ item }">
        <span class="badge px-2.5 py-0.5 text-xs font-medium" :class="statusBadgeMap[item.status]">
          {{ item.status }}
        </span>
      </template>

      <template #cell-actions="{ item }">
        <div class="inline-flex items-center gap-1">
          <button type="button" class="btn btn-ghost btn-sm" @click="openUser(item)">Ubah</button>
          <button type="button" class="btn btn-ghost btn-sm text-error" @click="pendingDelete = [item]">Hapus</button>
        </div>
      </template>

      <template #empty>
        <UiEmptyState
          compact
          title="Tidak Ada Pengguna Ditemukan"
          description="Coba sesuaikan filter atau reset untuk melihat seluruh daftar pengguna."
        >
          <template #actions>
            <button v-if="hasPageFilters" type="button" class="btn btn-primary btn-sm" @click="resetFilters">
              Atur ulang filter
            </button>
          </template>
        </UiEmptyState>
      </template>
    </UiDataTable>

    <UiConfirmDialog :model-value="pendingDelete.length > 0" danger
      :title="pendingDelete.length === 1 ? `Hapus ${pendingDelete[0].name}?` : `Hapus ${pendingDelete.length} pengguna?`"
      message="Akun terpilih akan dihapus dari daftar pengguna." confirm-label="Hapus pengguna"
      @confirm="deleteUsers" @update:model-value="pendingDelete = []" />

    <UiDrawer :model-value="!!preview" title="Detail pengguna" size="sm" @update:model-value="preview = null">
      <template v-if="preview">
        <div class="mb-6 flex items-center gap-3">
          <span class="grid size-11 shrink-0 place-items-center rounded-full bg-primary/10 font-semibold text-primary">{{ getInitials(preview.name) }}</span>
          <div class="min-w-0">
            <h3 class="break-words font-semibold">{{ preview.name }}</h3>
            <p class="break-all text-sm text-theme-muted">{{ preview.email }}</p>
          </div>
        </div>
        <dl class="grid grid-cols-[auto_1fr] gap-x-5 gap-y-4 text-sm">
          <dt class="text-theme-muted">Status</dt><dd><span class="badge badge-sm" :class="statusBadgeMap[preview.status]">{{ preview.status }}</span></dd>
          <dt class="text-theme-muted">Departemen</dt><dd class="break-words">{{ preview.department }}</dd>
          <dt class="text-theme-muted">Peran</dt><dd>{{ preview.role }}</dd>
          <dt class="text-theme-muted">Paket</dt><dd>{{ preview.plan }}</dd>
          <dt class="text-theme-muted">Bergabung</dt><dd>{{ preview.joinedAt }}</dd>
        </dl>
      </template>
      <template #footer="{ close }">
        <UiButton variant="ghost" size="sm" @click="close">Tutup</UiButton>
        <UiButton variant="primary" size="sm" @click="preview && openUser(preview); close()">Edit pengguna</UiButton>
      </template>
    </UiDrawer>

    <UiModal
      v-model="showAddModal"
      :title="editing ? 'Ubah pengguna' : 'Tambah pengguna'"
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
              <option value="Pengelola">Pengelola</option>
              <option value="Editor">Editor</option>
              <option value="Penulis">Penulis</option>
              <option value="Pelanggan">Pelanggan</option>
            </select>
          </div>
          <div class="form-control">
            <label class="label-text" for="user-department">Departemen</label>
            <input id="user-department" v-model="newUser.department" type="text" class="input" placeholder="Teknik" />
          </div>
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-ghost btn-sm" @click="showAddModal = false">Batal</button>
        <button class="btn btn-primary btn-sm" type="submit" form="user-form">Simpan</button>
      </template>
    </UiModal>
  </div>
</template>
