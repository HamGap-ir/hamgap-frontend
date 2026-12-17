import { useState } from 'react'
import { Check, ShieldCheck } from 'lucide-react'
import { HamGapLogo } from '@/components/brand/HamGapLogo'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { toPersianDigits } from '@/lib/persian'
import { useProfileStore } from '@/stores/useProfileStore'

const TERMS_SECTIONS = [
  {
    title: '۱. شرایط عضویت و محدودیت سنی ۱۸+',
    body: `عضویت و استفاده از هم‌گپ تنها برای افراد بالای ${toPersianDigits(18)} سال مجاز است. ثبت تاریخ تولد نادرست یا استفاده از حساب دیگران تخلف محسوب می‌شود و در صورت احراز، دسترسی حساب متوقف خواهد شد.`,
  },
  {
    title: '۲. صداقت در پروفایل، تصاویر و احراز هویت',
    body: 'کاربران متعهد می‌شوند اطلاعات واقعی و تصاویر متعلق به خودشان را منتشر کنند. استفاده از تصاویر جعلی، متعلق به اشخاص دیگر یا محتوای نامناسب در پروفایل ممنوع است.',
  },
  {
    title: '۳. آداب گفتگو و موارد ممنوعه',
    body: 'ارسال هرگونه پیام توهین‌آمیز، تهدید، مزاحمت، اسپم و پیام‌های تکراری، کلاهبرداری، تبلیغات تجاری یا درخواست وجه از سایر کاربران اکیداً ممنوع است.',
  },
  {
    title: '۴. حریم خصوصی داده‌ها و موقعیت مکانی',
    body: 'مختصات دقیق مکانی شما هرگز برای سایر کاربران نمایش داده نمی‌شود و فقط شهر/استان یا فاصله تقریبی قابل مشاهده است. همچنین داشتن شناسه عمومی (Public ID) کاملاً اختیاری است.',
  },
  {
    title: '۵. قوانین خرید اشتراک، گوهرها و ارسال هدیه',
    body: 'مبالغ پرداخت‌شده برای اشتراک ویژه یا بسته‌های گوهر پس از فعال‌سازی قابل بازگشت نیستند، مگر در صورت خطای درگاه بانکی که وجه به‌صورت خودکار ظرف ۷۲ ساعت عودت داده می‌شود.',
  },
  {
    title: '۶. گزارش تخلف و محدودیت‌های پلکانی',
    body: 'در صورت دریافت گزارش از سوی کاربران و بررسی تیم پشتیبانی، بسته به تکرار یا شدت تخلف، حساب کاربر به‌صورت پلکانی (۲۴ ساعت، ۷ روز یا ۳۰ روز) محدود خواهد شد.',
  },
  {
    title: '۷. حذف حساب کاربری و پاک‌سازی اطلاعات',
    body: 'شما در هر زمان می‌توانید از بخش تنظیمات درخواست حذف دائمی حساب خود را ثبت کنید. با حذف حساب، پروفایل، تصاویر و سوابق گفتگوی شما پاک‌سازی می‌شوند.',
  },
] as const

export function TermsGateScreen() {
  const acceptTerms = useProfileStore((s) => s.acceptTerms)
  const [checked, setChecked] = useState(false)

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-bg px-4 py-6">
      <Card className="animate-fade-up flex w-full max-w-md flex-col gap-4 p-4 sm:p-6">
        <div className="flex flex-col items-center gap-2.5 text-center">
          <HamGapLogo size={40} showWordmark />
          <div className="flex items-center gap-1.5 text-primary">
            <ShieldCheck className="h-4 w-4" />
            <h1 className="text-base font-extrabold text-text-primary">
              خوش آمدی به هم‌گپ
            </h1>
          </div>
          <p className="text-xs leading-relaxed text-text-secondary">
            پیش از ورود، لطفاً قوانین و مقررات استفاده از هم‌گپ را مطالعه و تأیید کن.
          </p>
        </div>

        <div className="flex max-h-[50dvh] flex-col gap-2.5 overflow-y-auto rounded-2xl border border-border/80 bg-surface-elevated/35 p-3 text-xs leading-relaxed text-text-secondary">
          {TERMS_SECTIONS.map((section) => (
            <div
              key={section.title}
              className="rounded-xl border border-border bg-surface p-3"
            >
              <p className="font-bold text-text-primary">{section.title}</p>
              <p className="mt-1">{section.body}</p>
            </div>
          ))}
        </div>

        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-surface-elevated/40 px-3 py-2 text-xs font-semibold text-text-primary transition-colors hover:bg-surface-elevated">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            className="h-4.5 w-4.5 shrink-0 accent-primary"
          />
          <span>قوانین و مقررات هم‌گپ را مطالعه کردم و می‌پذیرم.</span>
        </label>

        <Button
          type="button"
          variant="primary"
          disabled={!checked}
          onClick={() => acceptTerms()}
          className="h-12 w-full rounded-2xl text-sm font-extrabold"
        >
          <Check className="h-4 w-4" strokeWidth={2.5} />
          <span>قبول قوانین و ورود به هم‌گپ</span>
        </Button>
      </Card>
    </div>
  )
}
