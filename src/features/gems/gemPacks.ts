export interface GemBox {
  id: string
  amount: number
  bonus?: number
  priceShort: string
  priceLabel: string
  // TODO(owner): finalize prices & Stars conversion on backend
  priceToman: number
  starsPrice: number
  tag?: string
}

export const GEM_BOXES: readonly GemBox[] = [
  {
    id: 'g50',
    amount: 50,
    priceShort: '۹۵ هزار',
    priceLabel: '۹۵,۰۰۰ تومان',
    priceToman: 95000,
    starsPrice: 75,
  },
  {
    id: 'g100',
    amount: 100,
    bonus: 15,
    priceShort: '۱۷۵ هزار',
    priceLabel: '۱۷۵,۰۰۰ تومان',
    priceToman: 175000,
    starsPrice: 135,
    tag: 'پرفروش',
  },
  {
    id: 'g200',
    amount: 200,
    bonus: 35,
    priceShort: '۳۲۰ هزار',
    priceLabel: '۳۲۰,۰۰۰ تومان',
    priceToman: 320000,
    starsPrice: 245,
  },
  {
    id: 'g300',
    amount: 300,
    bonus: 60,
    priceShort: '۴۵۰ هزار',
    priceLabel: '۴۵۰,۰۰۰ تومان',
    priceToman: 450000,
    starsPrice: 345,
    tag: 'ویژه',
  },
  {
    id: 'g600',
    amount: 600,
    bonus: 150,
    priceShort: '۷۹۰ هزار',
    priceLabel: '۷۹۰,۰۰۰ تومان',
    priceToman: 790000,
    starsPrice: 595,
    tag: 'الماسی',
  },
] as const
