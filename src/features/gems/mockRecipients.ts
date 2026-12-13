export interface MockGemRecipient {
  publicId: string
  name: string
  gender: 'male' | 'female'
  age: number
  city: string
  isVerified: boolean
}

export const MOCK_GEM_RECIPIENTS: readonly MockGemRecipient[] = [
  {
    publicId: 'ali_bayat',
    name: 'علی بیات',
    gender: 'male',
    age: 24,
    city: 'تهران',
    isVerified: true,
  },
  {
    publicId: 'amir_mahdi',
    name: 'امیر مهدی صالحی',
    gender: 'male',
    age: 30,
    city: 'تهران',
    isVerified: true,
  },
  {
    publicId: 'negar_k',
    name: 'نگار کریمی',
    gender: 'female',
    age: 25,
    city: 'تهران',
    isVerified: true,
  },
  {
    publicId: 'kiarash',
    name: 'کیارش رضایی',
    gender: 'male',
    age: 26,
    city: 'شیراز',
    isVerified: false,
  },
  {
    publicId: 'sara_m',
    name: 'سارا محمدی',
    gender: 'female',
    age: 27,
    city: 'تبریز',
    isVerified: true,
  },
  {
    publicId: 'arash_h',
    name: 'آرش حسینی',
    gender: 'male',
    age: 28,
    city: 'اصفهان',
    isVerified: false,
  },
  {
    publicId: 'mahsa_r',
    name: 'مهسا رضایی',
    gender: 'female',
    age: 23,
    city: 'مشهد',
    isVerified: true,
  },
] as const

export function findPublicUserExact(rawInput: string): MockGemRecipient | undefined {
  const cleaned = rawInput.trim().replace(/^@+/, '').replace(/\s+/g, '').toLowerCase()
  if (!cleaned) return undefined
  return MOCK_GEM_RECIPIENTS.find((u) => u.publicId.toLowerCase() === cleaned)
}
