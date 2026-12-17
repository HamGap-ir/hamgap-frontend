import { useNavigate } from 'react-router-dom'
import { GemIcon } from '@/components/icons/GemIcon'
import { Sheet } from '@/components/ui/sheet'
import { GemWalletContent } from '@/features/gems/GemWalletContent'
import { useProfileStore } from '@/stores/useProfileStore'

export function GemDrawer() {
  const navigate = useNavigate()
  const gemDrawerOpen = useProfileStore((s) => s.gemDrawerOpen)
  const setGemDrawerOpen = useProfileStore((s) => s.setGemDrawerOpen)

  return (
    <Sheet
      open={gemDrawerOpen}
      onOpenChange={setGemDrawerOpen}
      side="bottom"
      title={
        <span className="inline-flex items-center gap-2">
          <GemIcon size={18} />
          <span>کیف پول گوهر</span>
        </span>
      }
      className="mx-auto max-w-lg rounded-t-3xl"
    >
      <GemWalletContent
        mode="drawer"
        onNavigateSubscription={() => {
          setGemDrawerOpen(false)
          navigate('/subscription')
        }}
        onStartCheckout={(params) => {
          setGemDrawerOpen(false)
          navigate(`/payment/checkout?${params.toString()}`)
        }}
      />
    </Sheet>
  )
}
