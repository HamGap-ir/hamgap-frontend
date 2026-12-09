export interface GemBox {
  id: string
  amount: number
  bonus?: number
  priceShort: string
  priceLabel: string
  tag?: string
}

export const GEM_BOXES: readonly GemBox[] = [
  {
    id: 'g50',
    amount: 50,
    priceShort: '۹۵ هزار',
    priceLabel: '۹۵,۰۰۰ تومان',
  },
  {
    id: 'g100',
    amount: 100,
    bonus: 15,
    priceShort: '۱۷۵ هزار',
    priceLabel: '۱۷۵,۰۰۰ تومان',
    tag: 'پرفروش',
  },
  {
    id: 'g200',
    amount: 200,
    bonus: 35,
    priceShort: '۳۲۰ هزار',
    priceLabel: '۳۲۰,۰۰۰ تومان',
  },
  {
    id: 'g300',
    amount: 300,
    bonus: 60,
    priceShort: '۴۵۰ هزار',
    priceLabel: '۴۵۰,۰۰۰ تومان',
    tag: 'ویژه',
  },
  {
    id: 'g600',
    amount: 600,
    bonus: 150,
    priceShort: '۷۹۰ هزار',
    priceLabel: '۷۹۰,۰۰۰ تومان',
    tag: 'الماسی',
  },
] as const
