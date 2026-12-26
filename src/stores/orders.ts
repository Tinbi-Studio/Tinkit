import { ref } from 'vue'
import { defineStore } from 'pinia'
import { PRODUCTS } from '@/data/products'

export type OrderStatus = 'Processing' | 'Shipped' | 'Completed' | 'Refunded' | 'Cancelled'
export type PaymentStatus = 'Paid' | 'Pending' | 'Refunded'
export type Channel = 'Website' | 'Marketplace' | 'Retail'

export const paymentLabels: Record<PaymentStatus, string> = {
  Paid: 'Lunas',
  Pending: 'Menunggu',
  Refunded: 'Dikembalikan',
}

export const channelLabels: Record<Channel, string> = {
  Website: 'Situs web',
  Marketplace: 'Lokapasar',
  Retail: 'Toko fisik',
}

export interface OrderLine {
  id: number
  name: string
  qty: number
  price: number
}

export interface Order {
  id: string
  customer: string
  email: string
  city: string
  address: string
  channel: Channel
  items: number
  lines: OrderLine[]
  total: number
  refundAmount?: number
  payment: PaymentStatus
  status: OrderStatus
  date: string
  fulfillment: number
  tracking: string
}

export function paidRevenueFor(orders: Order[]) {
  return orders.reduce((sum, order) => order.payment === 'Paid'
    ? sum + order.total - (order.refundAmount ?? 0)
    : sum, 0)
}

export const useOrderStore = defineStore('orders', () => {
  const sample: Omit<Order, 'total'>[] = [
    {
      id: 'TNK-10482',
      customer: 'Arif Budiman',
      email: 'arif.budiman@acme.id',
      city: 'Jakarta Selatan',
      address: 'Jl. Senopati No. 24, Kebayoran Baru',
      channel: 'Website',
      items: 2,
      lines: [
        { id: 1, name: PRODUCTS[0].name, qty: 1, price: PRODUCTS[0].price },
        { id: 2, name: PRODUCTS[7].name, qty: 1, price: PRODUCTS[7].price },
      ],
      payment: 'Paid',
      status: 'Processing',
      date: '2026-10-27',
      fulfillment: 35,
      tracking: 'Menunggu penjemputan kurir',
    },
    {
      id: 'TNK-10481',
      customer: 'Rina Kartika',
      email: 'rina.kartika@studio.io',
      city: 'Bandung',
      address: 'Jl. Braga No. 88, Sumur Bandung',
      channel: 'Marketplace',
      items: 1,
      lines: [{ id: 2, name: PRODUCTS[1].name, qty: 1, price: PRODUCTS[1].price }],
      payment: 'Paid',
      status: 'Shipped',
      date: '2026-10-26',
      fulfillment: 70,
      tracking: 'JNE REG · JKT-BDG-8821',
    },
    {
      id: 'TNK-10480',
      customer: 'Dimas Pratama',
      email: 'dimas.pratama@nusantara.co',
      city: 'Surabaya',
      address: 'Jl. Darmo No. 12, Wonokromo',
      channel: 'Website',
      items: 3,
      lines: [
        { id: 3, name: PRODUCTS[2].name, qty: 1, price: PRODUCTS[2].price },
        { id: 4, name: PRODUCTS[3].name, qty: 1, price: PRODUCTS[3].price },
        { id: 5, name: PRODUCTS[6].name, qty: 1, price: PRODUCTS[6].price },
      ],
      payment: 'Paid',
      status: 'Completed',
      date: '2026-10-24',
      fulfillment: 100,
      tracking: 'Diterima penerima',
    },
    {
      id: 'TNK-10479',
      customer: 'Nadia Putri',
      email: 'nadia.putri@product.id',
      city: 'Yogyakarta',
      address: 'Jl. Kaliurang KM 5, Sleman',
      channel: 'Retail',
      items: 1,
      lines: [{ id: 6, name: PRODUCTS[5].name, qty: 1, price: PRODUCTS[5].price }],
      payment: 'Pending',
      status: 'Processing',
      date: '2026-10-23',
      fulfillment: 10,
      tracking: 'Menunggu konfirmasi pembayaran',
    },
    {
      id: 'TNK-10478',
      customer: 'Fajar Nugroho',
      email: 'fajar.nugroho@marketing.id',
      city: 'Semarang',
      address: 'Jl. Pandanaran No. 5, Semarang Tengah',
      channel: 'Marketplace',
      items: 2,
      lines: [
        { id: 7, name: PRODUCTS[4].name, qty: 1, price: PRODUCTS[4].price },
        { id: 8, name: PRODUCTS[7].name, qty: 1, price: PRODUCTS[7].price },
      ],
      payment: 'Paid',
      status: 'Shipped',
      date: '2026-10-22',
      fulfillment: 65,
      tracking: 'SiCepat · SMG-7729',
    },
    {
      id: 'TNK-10477',
      customer: 'Siti Aminah',
      email: 'siti.aminah@finance.id',
      city: 'Jakarta Pusat',
      address: 'Jl. Thamrin No. 10, Menteng',
      channel: 'Website',
      items: 1,
      lines: [{ id: 9, name: PRODUCTS[10].name, qty: 1, price: PRODUCTS[10].price }],
      payment: 'Refunded',
      status: 'Refunded',
      date: '2026-10-21',
      fulfillment: 100,
      tracking: 'Pengembalian dana selesai 24 Okt 2026',
    },
    {
      id: 'TNK-10476',
      customer: 'Hendra Wijaya',
      email: 'hendra.wijaya@eng.id',
      city: 'Bekasi',
      address: 'Jl. Ahmad Yani No. 7, Bekasi Selatan',
      channel: 'Website',
      items: 4,
      lines: [
        { id: 10, name: PRODUCTS[1].name, qty: 2, price: PRODUCTS[1].price },
        { id: 11, name: PRODUCTS[7].name, qty: 2, price: PRODUCTS[7].price },
      ],
      payment: 'Paid',
      status: 'Completed',
      date: '2026-10-19',
      fulfillment: 100,
      tracking: 'Diterima penerima',
    },
    {
      id: 'TNK-10475',
      customer: 'Maya Sari',
      email: 'maya.sari@cs.id',
      city: 'Denpasar',
      address: 'Jl. Sunset Road No. 21, Kuta',
      channel: 'Marketplace',
      items: 2,
      lines: [
        { id: 12, name: PRODUCTS[7].name, qty: 1, price: PRODUCTS[7].price },
        { id: 13, name: PRODUCTS[9].name, qty: 1, price: PRODUCTS[9].price },
      ],
      payment: 'Paid',
      status: 'Shipped',
      date: '2026-10-18',
      fulfillment: 80,
      tracking: 'Anteraja · DPS-4102',
    },
    {
      id: 'TNK-10474',
      customer: 'Reza Rahadian',
      email: 'reza.rahadian@design.io',
      city: 'Malang',
      address: 'Jl. Ijen No. 33, Klojen',
      channel: 'Retail',
      items: 1,
      lines: [{ id: 14, name: PRODUCTS[8].name, qty: 1, price: PRODUCTS[8].price }],
      payment: 'Pending',
      status: 'Processing',
      date: '2026-10-17',
      fulfillment: 15,
      tracking: 'Menunggu verifikasi transfer',
    },
    {
      id: 'TNK-10473',
      customer: 'Larasati Dewi',
      email: 'larasati.dewi@product.id',
      city: 'Makassar',
      address: 'Jl. Penghibur No. 9, Ujung Pandang',
      channel: 'Website',
      items: 2,
      lines: [
        { id: 15, name: PRODUCTS[0].name, qty: 1, price: PRODUCTS[0].price },
        { id: 16, name: PRODUCTS[4].name, qty: 1, price: PRODUCTS[4].price },
      ],
      payment: 'Paid',
      status: 'Cancelled',
      date: '2026-10-16',
      fulfillment: 0,
      tracking: 'Dibatalkan oleh pelanggan',
    },
    {
      id: 'TNK-10472',
      customer: 'Bima Sakti',
      email: 'bima.sakti@cloud.id',
      city: 'Tangerang',
      address: 'Jl. BSD Boulevard No. 2, Serpong',
      channel: 'Website',
      items: 3,
      lines: [
        { id: 17, name: PRODUCTS[2].name, qty: 1, price: PRODUCTS[2].price },
        { id: 18, name: PRODUCTS[5].name, qty: 1, price: PRODUCTS[5].price },
        { id: 19, name: PRODUCTS[7].name, qty: 1, price: PRODUCTS[7].price },
      ],
      payment: 'Paid',
      status: 'Completed',
      date: '2026-10-14',
      fulfillment: 100,
      tracking: 'Diterima penerima',
    },
    {
      id: 'TNK-10471',
      customer: 'Putri Ayu',
      email: 'putri.ayu@marketing.id',
      city: 'Medan',
      address: 'Jl. Gatot Subroto No. 44, Medan Petisah',
      channel: 'Marketplace',
      items: 1,
      lines: [{ id: 20, name: PRODUCTS[6].name, qty: 1, price: PRODUCTS[6].price }],
      payment: 'Paid',
      status: 'Completed',
      date: '2026-10-12',
      fulfillment: 100,
      tracking: 'Diterima penerima',
    },
  ]
  const orders = ref<Order[]>(sample.map(order => {
    const total = order.lines.reduce((sum, line) => sum + line.qty * line.price, 0)
    return { ...order, total, refundAmount: order.payment === 'Refunded' ? total : 0 }
  }))

  return { orders }
})
