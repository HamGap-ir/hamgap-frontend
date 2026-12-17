export interface PlanBox {
  id: string
  duration: string
  days: number
  priceShort: string
  priceLabel: string
  // TODO(owner): finalize prices & Stars conversion on backend
  priceToman: number
  originalPriceToman?: number
  starsPrice: number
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
    priceToman: 290000,
    starsPrice: 220,
    perMonth: 'ماهی ۲۹۰ هزار',
  },
  {
    id: '3m',
    duration: '۳ ماهه',
    days: 90,
    priceShort: '۶۹۰ هزار',
    priceLabel: '۶۹۰,۰۰۰ تومان',
    priceToman: 690000,
    originalPriceToman: 870000,
    starsPrice: 520,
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
    priceToman: 1120000,
    originalPriceToman: 1740000,
    starsPrice: 850,
    perMonth: 'ماهی ۱۸۶ هزار',
    discount: '۳۵٪ تخفیف',
  },
  {
    id: '1y',
    duration: '۱ ساله',
    days: 365,
    priceShort: '۱,۷۹۰ هزار',
    priceLabel: '۱,۷۹۰,۰۰۰ تومان',
    priceToman: 1790000,
    originalPriceToman: 3480000,
    starsPrice: 1350,
    perMonth: 'ماهی ۱۴۹ هزار',
    tag: 'به‌صرفه‌ترین',
    discount: '۴۸٪ تخفیف',
  },
] as const
