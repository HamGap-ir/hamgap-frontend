import { AppShell } from '@/components/layout/AppShell'
import { TermsGateScreen } from '@/features/onboarding/TermsGateScreen'
import { useProfileStore } from '@/stores/useProfileStore'

export function AppRoot() {
  const termsAccepted = useProfileStore((s) => s.termsAccepted)
  if (!termsAccepted) {
    return <TermsGateScreen />
  }
  return <AppShell />
}
