export interface PlanBox {
  id: string
  duration: string
  days: number
  priceShort: string
  priceLabel: string
  // TODO(owner): load real prices & Stars conversion from backend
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
    priceShort: '۸۹ هزار',
    priceLabel: '۸۹٬۰۰۰ تومان',
    priceToman: 89000,
    starsPrice: 70,
    perMonth: 'ماهی ۸۹ هزار',
  },
  {
    id: '3m',
    duration: '۳ ماهه',
    days: 90,
    priceShort: '۲۱۳ هزار',
    priceLabel: '۲۱۳٬۰۰۰ تومان',
    priceToman: 213000,
    originalPriceToman: 267000,
    starsPrice: 165,
    perMonth: 'ماهی ۷۱ هزار',
    tag: 'محبوب‌ترین',
    discount: '۲۰٪ تخفیف',
  },
  {
    id: '6m',
    duration: '۶ ماهه',
    days: 180,
    priceShort: '۳۲۰ هزار',
    priceLabel: '۳۲۰٬۰۰۰ تومان',
    priceToman: 320000,
    originalPriceToman: 534000,
    starsPrice: 245,
    perMonth: 'ماهی ۵۳ هزار',
    discount: '۴۰٪ تخفیف',
  },
  {
    id: '1y',
    duration: '۱ ساله',
    days: 365,
    priceShort: '۴۲۷ هزار',
    priceLabel: '۴۲۷٬۰۰۰ تومان',
    priceToman: 427000,
    originalPriceToman: 1068000,
    starsPrice: 330,
    perMonth: 'ماهی ۳۵ هزار',
    tag: 'به‌صرفه‌ترین',
    discount: '۶۰٪ تخفیف',
  },
] as const
