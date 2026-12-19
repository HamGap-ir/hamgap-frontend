export interface GemBox {
  id: string
  amount: number
  bonus?: number
  priceShort: string
  priceLabel: string
  // TODO(owner): load real prices & Stars conversion from backend
  priceToman: number
  starsPrice: number
  tag?: string
}

export const GEM_BOXES: readonly GemBox[] = [
  {
    id: 'g50',
    amount: 50,
    bonus: 5,
    priceShort: '۳۰ هزار',
    priceLabel: '۳۰٬۰۰۰ تومان',
    priceToman: 30000,
    starsPrice: 25,
  },
  {
    id: 'g100',
    amount: 100,
    bonus: 10,
    priceShort: '۵۵ هزار',
    priceLabel: '۵۵٬۰۰۰ تومان',
    priceToman: 55000,
    starsPrice: 45,
    tag: 'پرفروش',
  },
  {
    id: 'g200',
    amount: 200,
    bonus: 20,
    priceShort: '۱۰۵ هزار',
    priceLabel: '۱۰۵٬۰۰۰ تومان',
    priceToman: 105000,
    starsPrice: 80,
  },
  {
    id: 'g300',
    amount: 300,
    bonus: 30,
    priceShort: '۱۵۰ هزار',
    priceLabel: '۱۵۰٬۰۰۰ تومان',
    priceToman: 150000,
    starsPrice: 115,
    tag: 'ویژه',
  },
  {
    id: 'g500',
    amount: 500,
    bonus: 50,
    priceShort: '۲۴۰ هزار',
    priceLabel: '۲۴۰٬۰۰۰ تومان',
    priceToman: 240000,
    starsPrice: 185,
    tag: 'به‌صرفه',
  },
] as const
