import { MessageCircle } from 'lucide-react'

export function ChatsPage() {
  return (
    <div className="flex flex-col gap-4">
      <header className="hidden md:block">
        <h1 className="text-lg font-extrabold text-text-primary">گفتگوها</h1>
        <p className="text-xs text-text-secondary">
          تمام گفتگوهای شما با رمزنگاری انتها به انتها (E2EE) محافظت می‌شوند.
        </p>
      </header>

      <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          <MessageCircle className="h-6 w-6" />
        </span>
        <p className="text-sm font-bold text-text-primary">صفحه گفتگوها و چت امن</p>
        <p className="text-xs text-text-muted">
          لیست چت‌ها و صفحه اختصاصی چت (با Split View دسکتاپ) در گام بعدی ساخته می‌شود.
        </p>
      </div>
    </div>
  )
}
