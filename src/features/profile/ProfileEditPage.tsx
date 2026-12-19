import { useState } from 'react'
import {
  ArrowRight,
  AtSign,
  Check,
  Edit3,
  LocateFixed,
  MapPin,
  Sparkles,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useShallow } from 'zustand/react/shallow'
import { AddressPicker, type AddressValue } from '@/components/ui/address-picker'
import { ProfilePhotosSection } from '@/features/profile/ProfilePhotosSection'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Combobox } from '@/components/ui/combobox'
import { Field, Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { PLAN_LIMITS } from '@/lib/gemEconomy'
import { findNearestIranCity } from '@/lib/iran-coords'
import { toLatinDigits, toPersianDigits } from '@/lib/persian'
import { useProfileStore } from '@/stores/useProfileStore'

const DIET_OPTIONS = [
  'همه‌چیزخوار',
  'گیاه‌خوار',
  'وگان',
  'پرهیز غذایی خاص',
]

const GOAL_OPTIONS = [
  'آشنایی جدی',
  'دوستی و هم‌صحبتی',
  'گفتگو و تبادل نظر',
  'پیدا کردن هم‌فکر',
]

const ORIENTATION_OPTIONS = [
  'دگرجنس‌گرا',
  'هم‌جنس‌گرا',
  'دوجنس‌گرا',
  'همه‌جنس‌گرا',
  'بی‌جنس‌گرا',
]

export function ProfileEditPage() {
  const navigate = useNavigate()
  const store = useProfileStore(
    useShallow((s) => ({
      isProfileComplete: s.isProfileComplete,
      subscriptionDaysLeft: s.subscriptionDaysLeft,
      fullName: s.fullName,
      publicId: s.publicId,
      photos: s.photos,
      province: s.province,
      city: s.city,
      coords: s.coords,
      bio: s.bio,
      attributes: s.attributes,
      gender: s.gender,
      age: s.age,
      birthMonth: s.birthMonth,
      saveProfile: s.saveProfile,
    })),
  )

  const [fullName, setFullName] = useState(store.fullName)
  const [editingName, setEditingName] = useState(false)
  const [publicId, setPublicId] = useState(store.publicId)
  const [publicIdError, setPublicIdError] = useState<string | undefined>()
  const [photos, setPhotos] = useState<string[]>(store.photos)

  const [address, setAddress] = useState<AddressValue>({
    province: store.province,
    city: store.city,
  })
  const [coords, setCoords] = useState(store.coords)
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'loading' | 'success' | 'error'>(
    store.coords ? 'success' : 'idle',
  )
  const [bio, setBio] = useState(store.bio)
  const [goal, setGoal] = useState(store.isProfileComplete ? store.attributes.goal : '')
  const [orientation, setOrientation] = useState(
    store.isProfileComplete ? store.attributes.orientation : '',
  )
  const [height, setHeight] = useState(store.isProfileComplete ? store.attributes.height : '')
  const [weight, setWeight] = useState(store.isProfileComplete ? store.attributes.weight : '')
  const [religion, setReligion] = useState(
    store.isProfileComplete ? store.attributes.religion : '',
  )
  const [diet, setDiet] = useState(store.isProfileComplete ? store.attributes.diet : '')
  const [education, setEducation] = useState(
    store.isProfileComplete ? store.attributes.education : '',
  )
  const [job, setJob] = useState(store.isProfileComplete ? store.attributes.job : '')

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatus('error')
      return
    }
    setGpsStatus('loading')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4))
        const lng = Number(pos.coords.longitude.toFixed(4))
        const nearest = findNearestIranCity(lat, lng)
        setCoords({ lat, lng })
        setAddress(nearest)
        setGpsStatus('success')
      },
      () => {
        setGpsStatus('error')
      },
      { enableHighAccuracy: false, timeout: 8000 },
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const cleanedPublicId = toLatinDigits(publicId).trim().replace(/^@+/, '').replace(/\s+/g, '')
    if (cleanedPublicId !== '' && !/^[a-zA-Z0-9_]{4,24}$/.test(cleanedPublicId)) {
      setPublicIdError('فقط حروف انگلیسی، عدد و خط زیر (_) بین ۴ تا ۲۴ کاراکتر مجاز است.')
      return
    }
    store.saveProfile({
      fullName: fullName.trim() || store.fullName,
      publicId: cleanedPublicId.toLowerCase(),
      photos,
      province: address.province || store.province,
      city: address.city || store.city,
      coords,
      bio: bio.trim(),
      attributes: {
        goal: goal.trim(),
        orientation: orientation.trim(),
        height: height.trim(),
        weight: weight.trim(),
        religion: religion.trim(),
        diet: diet.trim(),
        education: education.trim(),
        job: job.trim(),
      },
    })
    navigate('/profile')
  }

  return (
    <form onSubmit={handleSubmit} className="flex min-w-0 flex-col gap-4 pb-8">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1.5 text-xs font-bold text-text-secondary transition-colors hover:bg-surface-elevated hover:text-text-primary active:scale-95"
        >
          <ArrowRight className="h-5 w-5 text-text-primary" />
          <span>بازگشت</span>
        </button>

        <h1 className="truncate text-sm font-extrabold text-text-primary">
          {store.isProfileComplete ? 'ویرایش نمایه' : 'تکمیل نمایه'}
        </h1>

        <span className="w-14 shrink-0" aria-hidden="true" />
      </div>

      {/* 1. Identity Banner (Name editable, gender & age fixed) */}
      <Card className="flex items-center justify-between gap-3 p-3.5 sm:p-4">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <img
            src={
              photos[0] ??
              (store.gender === 'male' ? '/avatar-male.jpg' : '/avatar-female.jpg')
            }
            alt={fullName.trim() || store.fullName}
            className="h-12 w-12 shrink-0 rounded-full border border-border object-cover"
          />
          <div className="min-w-0 flex-1">
            {editingName ? (
              <div className="flex items-center gap-1.5">
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  maxLength={40}
                  autoFocus
                  className="h-8 w-44 max-w-[200px] text-xs font-bold sm:w-52"
                  placeholder="نام نمایشی..."
                />
                <button
                  type="button"
                  onClick={() => setEditingName(false)}
                  aria-label="تایید نام"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary transition-colors hover:bg-primary/20"
                >
                  <Check className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <p className="truncate text-sm font-extrabold text-text-primary">
                  {fullName.trim() || store.fullName}
                </p>
                <button
                  type="button"
                  onClick={() => setEditingName(true)}
                  aria-label="ویرایش نام"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface-elevated hover:text-text-primary"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
            <p className="mt-0.5 truncate text-xs text-text-secondary">
              {store.gender === 'male' ? 'پسر' : 'دختر'}
              {store.age !== null ? ` • ${toPersianDigits(store.age)} ساله` : ''}
              {store.birthMonth ? ` • متولد ${store.birthMonth}` : ''}
            </p>
          </div>
        </div>
      </Card>

      {/* 2. Profile Photos */}
      <ProfilePhotosSection
        photos={photos}
        maxPhotos={
          store.subscriptionDaysLeft > 0
            ? PLAN_LIMITS.paid.profilePhotos
            : PLAN_LIMITS.free.profilePhotos
        }
        isPremium={store.subscriptionDaysLeft > 0}
        onChange={setPhotos}
      />

      {/* 3. Optional Public ID */}
      <Card className="flex min-w-0 flex-col gap-2.5 p-3.5 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <AtSign className="h-4 w-4" />
            </span>
            <h2 className="text-sm font-extrabold text-text-primary">شناسه عمومی</h2>
          </div>
          <span className="text-xs font-medium text-text-muted">اختیاری</span>
        </div>

        <Field
          label="شناسه عمومی (Public ID)"
          htmlFor="profile-public-id"
        >
          <div className="relative flex items-center">
            <span
              dir="ltr"
              className="pointer-events-none absolute start-3 text-xs font-bold text-text-muted"
            >
              @
            </span>
            <Input
              id="profile-public-id"
              dir="ltr"
              value={publicId}
              error={publicIdError}
              onChange={(e) => {
                const cleaned = toLatinDigits(e.target.value)
                  .replace(/^@+/, '')
                  .replace(/\s+/g, '')
                setPublicId(cleaned)
                if (publicIdError) setPublicIdError(undefined)
              }}
              maxLength={24}
              placeholder="ali_bayat"
              className="ps-7 text-start font-mono text-xs"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
            />
          </div>
        </Field>

        <p className="text-xs leading-relaxed text-text-muted">
          برای دریافت هدیه گوهر و شروع گفتگوی مستقیم استفاده می‌شود. اگر خالی بماند، با جستجوی شناسه پیدا نمی‌شوید.
        </p>
      </Card>

      {/* 3. Province, City & GPS Nearest City Auto-Fill */}
      <Card className="flex min-w-0 flex-col gap-3.5 p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <MapPin className="h-4 w-4" />
            </span>
            <h2 className="truncate text-sm font-extrabold text-text-primary">
              استان، شهر و موقعیت مکانی
            </h2>
          </div>

          <Button
            type="button"
            variant="soft"
            size="sm"
            onClick={handleGetLocation}
            disabled={gpsStatus === 'loading'}
            className="h-8 shrink-0 rounded-full px-3 text-xs"
          >
            <LocateFixed className="h-3.5 w-3.5" />
            <span>
              {gpsStatus === 'loading' ? 'در حال تشخیص...' : 'تشخیص خودکار با GPS'}
            </span>
          </Button>
        </div>

        <AddressPicker
          value={address}
          onChange={(val) => setAddress(val)}
          className="gap-3"
        />

        {gpsStatus === 'success' && coords && (
          <p className="text-xs font-medium text-success">
            نزدیک‌ترین شهر از روی موقعیت شما انتخاب شد: {address.province}، {address.city}
          </p>
        )}
        {gpsStatus === 'error' && (
          <p className="text-xs text-danger">
            دسترسی به GPS امکان‌پذیر نبود؛ استان و شهر را دستی انتخاب کنید.
          </p>
        )}
      </Card>

      {/* 4. Bio (درباره من) */}
      <Card className="flex min-w-0 flex-col gap-3 p-3.5 sm:p-4">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-highlight-soft text-highlight">
            <Sparkles className="h-4 w-4" />
          </span>
          <h2 className="text-sm font-extrabold text-text-primary">درباره من</h2>
        </div>

        <Textarea
          autoResize
          showCount
          maxLength={250}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="کمی درباره خودت، علایق و چیزهایی که برات مهمه بنویس..."
        />
      </Card>

      {/* 5. Optional Attributes with Comboboxes */}
      <Card className="flex min-w-0 flex-col gap-3.5 p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold text-text-primary">ویژگی‌های فردی</h2>
          <span className="text-xs text-text-muted">همه موارد اختیاری هستند</span>
        </div>

        <Field label="هدف از عضویت" htmlFor="attr-goal" className="min-w-0">
          <Combobox
            id="attr-goal"
            options={GOAL_OPTIONS}
            value={goal}
            onChange={setGoal}
            clearable
            strict
            placeholder="انتخاب نشده"
          />
        </Field>

        <Field label="گرایش جنسی" htmlFor="attr-orientation" className="min-w-0">
          <Combobox
            id="attr-orientation"
            options={ORIENTATION_OPTIONS}
            value={orientation}
            onChange={setOrientation}
            clearable
            strict
            placeholder="انتخاب نشده"
          />
        </Field>

        <div className="grid grid-cols-2 gap-2.5">
          <Field label="قد (سانتی‌متر)" htmlFor="attr-height" className="min-w-0">
            <Input
              id="attr-height"
              inputMode="numeric"
              value={toPersianDigits(height)}
              onChange={(e) =>
                setHeight(toLatinDigits(e.target.value).replace(/[^0-9]/g, ''))
              }
              placeholder="مثلاً ۱۷۸"
            />
          </Field>
          <Field label="وزن (کیلوگرم)" htmlFor="attr-weight" className="min-w-0">
            <Input
              id="attr-weight"
              inputMode="numeric"
              value={toPersianDigits(weight)}
              onChange={(e) =>
                setWeight(toLatinDigits(e.target.value).replace(/[^0-9]/g, ''))
              }
              placeholder="مثلاً ۷۴"
            />
          </Field>
        </div>

        <Field label="رژیم غذایی / گیاه‌خواری" htmlFor="attr-diet" className="min-w-0">
          <Combobox
            id="attr-diet"
            options={DIET_OPTIONS}
            value={diet}
            onChange={setDiet}
            clearable
            strict
            placeholder="انتخاب نشده"
          />
        </Field>

        <Field label="دین / باور" htmlFor="attr-religion" className="min-w-0">
          <Input
            id="attr-religion"
            value={religion}
            onChange={(e) => setReligion(e.target.value)}
            placeholder="مثلاً اسلام"
          />
        </Field>

        <Field label="تحصیلات" htmlFor="attr-education" className="min-w-0">
          <Input
            id="attr-education"
            value={education}
            onChange={(e) => setEducation(e.target.value)}
            placeholder="مثلاً کارشناسی نرم‌افزار"
          />
        </Field>

        <Field label="حرفه / شغل" htmlFor="attr-job" className="min-w-0">
          <Input
            id="attr-job"
            value={job}
            onChange={(e) => setJob(e.target.value)}
            placeholder="مثلاً طراح محصول"
          />
        </Field>
      </Card>

      {/* Save Button */}
      <Button
        type="submit"
        variant="primary"
        className="h-12 w-full rounded-2xl text-sm font-extrabold shadow-sm"
      >
        <Check className="h-4 w-4" strokeWidth={2.5} />
        <span>
          {store.isProfileComplete ? 'ذخیره تغییرات نمایه' : 'ذخیره و تکمیل نمایه'}
        </span>
      </Button>
    </form>
  )
}
