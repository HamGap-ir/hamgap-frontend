interface CityCoord {
  province: string
  city: string
  lat: number
  lng: number
}

const IRAN_CAPITALS: readonly CityCoord[] = [
  { province: 'تهران', city: 'تهران', lat: 35.6892, lng: 51.389 },
  { province: 'البرز', city: 'کرج', lat: 35.8327, lng: 50.9915 },
  { province: 'اصفهان', city: 'اصفهان', lat: 32.6546, lng: 51.668 },
  { province: 'فارس', city: 'شیراز', lat: 29.5918, lng: 52.5837 },
  { province: 'خراسان رضوی', city: 'مشهد', lat: 36.2605, lng: 59.6168 },
  { province: 'آذربایجان شرقی', city: 'تبریز', lat: 38.0962, lng: 46.2738 },
  { province: 'خوزستان', city: 'اهواز', lat: 31.3183, lng: 48.6706 },
  { province: 'قم', city: 'قم', lat: 34.6416, lng: 50.8746 },
  { province: 'کرمانشاه', city: 'کرمانشاه', lat: 34.3142, lng: 47.065 },
  { province: 'آذربایجان غربی', city: 'ارومیه', lat: 37.5527, lng: 45.0761 },
  { province: 'گیلان', city: 'رشت', lat: 37.2808, lng: 49.5832 },
  { province: 'مازندران', city: 'ساری', lat: 36.5633, lng: 53.0601 },
  { province: 'کرمان', city: 'کرمان', lat: 30.2839, lng: 57.0834 },
  { province: 'سیستان و بلوچستان', city: 'زاهدان', lat: 29.4963, lng: 60.8629 },
  { province: 'همدان', city: 'همدان', lat: 34.7992, lng: 48.5146 },
  { province: 'یزد', city: 'یزد', lat: 31.8974, lng: 54.3569 },
  { province: 'اردبیل', city: 'اردبیل', lat: 38.2498, lng: 48.2933 },
  { province: 'هرمزگان', city: 'بندرعباس', lat: 27.1832, lng: 56.2666 },
  { province: 'قزوین', city: 'قزوین', lat: 36.2688, lng: 50.0041 },
  { province: 'زنجان', city: 'زنجان', lat: 36.6736, lng: 48.4787 },
  { province: 'مرکزی', city: 'اراک', lat: 34.0954, lng: 49.7013 },
  { province: 'لرستان', city: 'خرم‌آباد', lat: 33.4878, lng: 48.3558 },
  { province: 'کردستان', city: 'سنندج', lat: 35.3219, lng: 46.9862 },
  { province: 'گلستان', city: 'گرگان', lat: 36.8427, lng: 54.4439 },
  { province: 'بوشهر', city: 'بوشهر', lat: 28.9234, lng: 50.8203 },
  { province: 'سمنان', city: 'سمنان', lat: 35.5769, lng: 53.392 },
  { province: 'چهارمحال و بختیاری', city: 'شهرکرد', lat: 32.3256, lng: 50.8644 },
  { province: 'ایلام', city: 'ایلام', lat: 33.6374, lng: 46.4227 },
  { province: 'کهگیلویه و بویراحمد', city: 'یاسوج', lat: 30.6682, lng: 51.588 },
  { province: 'خراسان شمالی', city: 'بجنورد', lat: 37.4747, lng: 57.329 },
  { province: 'خراسان جنوبی', city: 'بیرجند', lat: 32.8663, lng: 59.2211 },
]

export const IRAN_PROVINCES: readonly string[] = IRAN_CAPITALS.map(
  (item) => item.province,
)

export function findNearestIranCity(
  lat: number,
  lng: number,
): { province: string; city: string } {
  let best = IRAN_CAPITALS[0]
  let bestDist = Number.POSITIVE_INFINITY

  for (const item of IRAN_CAPITALS) {
    const dLat = lat - item.lat
    const dLng = lng - item.lng
    const distSq = dLat * dLat + dLng * dLng
    if (distSq < bestDist) {
      bestDist = distSq
      best = item
    }
  }

  return { province: best.province, city: best.city }
}
