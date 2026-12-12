export interface PlanBox {
  id: string
  duration: string
  days: number
  priceShort: string
  priceLabel: string
  perMonth: string
  tag?: string
  discount?: string
}

export const SUBSCRIPTION_PLANS: readonly PlanBox[] = [
  {
    id: '1m',
    duration: '۱ ماهه',
    days: 30,
    priceShort: '۲۹۰ هزار',
    priceLabel: '۲۹۰,۰۰۰ تومان',
    perMonth: 'ماهی ۲۹۰ هزار',
  },
  {
    id: '3m',
    duration: '۳ ماهه',
    days: 90,
    priceShort: '۶۹۰ هزار',
    priceLabel: '۶۹۰,۰۰۰ تومان',
    perMonth: 'ماهی ۲۳۰ هزار',
    tag: 'محبوب‌ترین',
    discount: '۲۰٪ تخفیف',
  },
  {
    id: '6m',
    duration: '۶ ماهه',
    days: 180,
    priceShort: '۱,۱۲۰ هزار',
    priceLabel: '۱,۱۲۰,۰۰۰ تومان',
    perMonth: 'ماهی ۱۸۶ هزار',
    discount: '۳۵٪ تخفیف',
  },
  {
    id: '1y',
    duration: '۱ ساله',
    days: 365,
    priceShort: '۱,۷۹۰ هزار',
    priceLabel: '۱,۷۹۰,۰۰۰ تومان',
    perMonth: 'ماهی ۱۴۹ هزار',
    tag: 'به‌صرفه‌ترین',
    discount: '۴۸٪ تخفیف',
  },
] as const
