# AGENTS.md — HamGap (هم‌گپ)

> Read this whole file before making any change. It is the single source of truth for
> how to work in this repository. If a request conflicts with these rules, point out the
> conflict to the user before you go ahead.

---

## 1. What this project is

**HamGap (هم‌گپ)** is a Persian-language **online dating + private chat** platform. It runs as a
**Telegram Mini App** (primary) and as a responsive web app (secondary).

- Audience: Iranian users, **18+ only**, mostly on **mid/low-end Android phones** with
  **slow or unstable internet**. Design for that, not for a fast desktop.
- Language: **Farsi only**, **RTL**, **Jalali (شمسی) calendar**, **Persian digits (۰-۹)**.
- Monetization: **Gems (گوهر)** as a soft currency (bought in packs with bonus gems `+5 / +10 / +20 / +30 / +50`) + **subscriptions (اشتراک)** (1m / 3m / 6m / 1y plans). Users can gift gems (from owned balance, independent of subscription) or subscriptions to each other inside a chat. Current mock economy constants live in `src/lib/gemEconomy.ts` (`DAILY_GEM_LIMIT = 60` fair-use cap for all users; costs: `exploreLike: 2`, `quickChatRandom: 1`, `quickChatGender: 3`, `directChatPublicId: 5`; Free vs Paid limits: `1/5` chat photos, `10m/30m` voice auto-send, `2/6` profile photos) — all awaiting backend source of truth.

### Current stage
- **Frontend is UI-only.** Almost every screen exists, but all data is **mock** and all
  "logic" is local and fake (`setTimeout` loaders, Zustand mutations).
- **The backend is built by another developer.** Their REST APIs will arrive gradually.
- The project owner writes most **business logic by hand**. AI agents mostly do **UI work**
  and the **data-layer scaffolding**. Do not invent business rules; ask instead.

### Product areas (features)
| Feature | Route(s) | Notes |
|---|---|---|
| First-entry Terms gate | Root (`TermsGateScreen` via `AppRoot`) | Shown once on first entry; acceptance stored in `localStorage`. Shared text source in `src/lib/terms.ts`. |
| Onboarding / age gate | `/onboarding/birthday` | 18+ check with wheel date picker (18–99 range). Under 18 → locked screen. |
| Profile | `/profile`, `/profile/edit` | Bio, clearable optional attributes, canvas-compressed photos (Free `2` / Paid `6`), optional Public ID with inline copy checkmark, owned gem balance card, subtle Terms & Privacy footer link/dialog, pending verification card, Telegram-style `PhotoLightbox`, VIP ring/badges. |
| Verification | `/profile/verify` | Selfie-style challenge for identity verification with persistent `pending` under-review state (`SuccessCheck` + DEV reset). |
| Personality test | `/profile/personality-test` | BFI-2-XS (Big Five). First completion gives +20 gems (must move server-side). |
| Explore (کاوش) | `/explore` | Card-based discovery, one candidate at a time, filters (target gender `هم‌گپ آقا/خانم`, province, 18–99 age range), like (`2` gems / daily quota), full profile + `PhotoLightbox` + shared `ReportDialog`. |
| Likes (پسندها) | `/likes` | Received likes list with persistent accept («قبول و گفتگو» → «ادامه گفتگو») and reject actions. |
| Chats (گفتگوها) | `/chats`, `/chats/:chatId`, `/chats/:chatId/profile` | Chat list with dynamic unread badge, direct chat by Public ID (`5` gems), quick anonymous chat (`1` random / `3` gender), Signal-style room: reply, edit, delete, reactions, emoji picker, in-chat search, lazy Leaflet OSM location picker + separated pin tip + tile preview in bubbles, image preview & optional caption dialog with Free/Paid photo cap dialog, Telegram/Signal-style `VoiceMessagePlayer` (scrubbable 32-bar waveform + smooth speed pill) & voice auto-send at limit, failed-message retry menu, gifts with confetti, peer `PhotoLightbox` + `ReportDialog`. |
| Notifications (اعلان‌ها) | `/notifications` | like, gift_received, gift_unclaimed (manual refund card-number dialog + `SuccessCheck` confirmation modal, re-gift `PublicIdInput` dialog), chat_started (persistent «ادامه گفتگو»), restriction. |
| Subscription (اشتراک) | `/subscription` | `∞` Hero, VIP benefits + Free vs Paid comparison table, 4 plan boxes (1m/3m/6m/1y) + gem store with bonuses. |
| Payment | `/payment/checkout`, `/payment/result` | 4 bank card variants (default `hamgap-lapis`, DEV switcher), card-to-card (10-min countdown + unique verification offset + receipt upload) & Telegram Stars flow, theme-harmonized copy buttons, `SuccessCheck` / `ErrorCross` animations, separate request-submitted vs instant-paid result copy. |
| Gems wallet | Bottom sheet (`GemDrawer`) | Opened from header/sidebar/profile gem badges. VIP `∞` + `DailyGemBar` (`micro-sparks` bottom border on badges + natural burning bar in drawer), user's gem balance for gifting, daily consumption meter, packs with bonuses, gift to recipient. |
| Settings & Blocked | `/settings`, `/settings/blocked` | Synced blocked users list with unblock confirmation, account deletion confirmation (Terms link moved to Profile footer). |
| Account Restricted | `/account/restricted` | Temporary restriction notice with repeat-offense warning (no escalation stepper). |

Bottom navigation (mobile) / sidebar (desktop) tabs, in order: حساب کاربری · اعلان‌ها ·
اشتراک (featured) · گفتگوها · کاوش. Defined in `src/lib/navigation.ts`.

---

## 2. Tech stack

| Concern | Tool |
|---|---|
| Build | **Vite 8** (`@vitejs/plugin-react`) |
| UI | **React 19** + **TypeScript 7** (`verbatimModuleSyntax`, `noUnusedLocals/Parameters`) |
| Styling | **Tailwind CSS v4** (CSS-first config, `@theme inline` in `src/index.css`) |
| Class utils | `cn()` from `@/lib/cn` (clsx + tailwind-merge), `class-variance-authority` for variants |
| Routing | **react-router-dom v7** (`createBrowserRouter` in `src/app/router.tsx`) |
| Client/UI state | **Zustand v5** (`src/stores`) |
| Server state | **TanStack Query v5** (provider set up in `src/app/providers.tsx`, not used yet) |
| Telegram | `src/lib/telegram.ts` (`ready`, `expand`, `disableVerticalSwipes`, haptics); `@telegram-apps/sdk-react` installed for full `initData`/BackButton integration |
| Maps | `leaflet` (**must stay lazy-loaded** via dynamic `import()` inside `LocationPickerModal`) |
| Icons | `lucide-react` + custom icons in `src/components/icons` |
| Font | Vazirmatn Variable (`@fontsource-variable/vazirmatn`) |
| Emoji data | `emojibase-data` (**must stay lazy-loaded** via dynamic `import()`) |
| Lint | **oxlint** (`.oxlintrc.json`) |

Path alias: `@/` → `src/`. Always import with `@/…`, never with long `../../` paths.

### Commands
```bash
npm run dev        # dev server
npm run build      # tsc -b && vite build   ← must pass before you say a task is done
npm run lint       # oxlint                 ← no new warnings
```
No test runner is set up yet (see §9).

---

## 3. Folder structure & layering

```
src/
  app/            AppRoot.tsx, router.tsx, lazyPages.tsx, providers.tsx, NotFoundPage.tsx, RouteErrorPage.tsx
  components/
    ui/           design-system primitives (button, badge, card, dialog, sheet, input,
                  select, combobox, wheel-date-picker, range-slider, photo-lightbox,
                  daily-gem-bar, offline-banner, spinner, toast, empty-state…)
    layout/       AppShell, MobileHeader, BottomNav, DesktopSidebar
    animations/   border-beam, ripple-button, shine-button, success-check, error-cross
    brand/        HamGapLogo
    icons/        GemIcon, GenderIcons
    ReportDialog.tsx, PublicIdInput.tsx  shared feature-agnostic dialogs/inputs
  features/<name>/  pages + feature-specific components, types.ts, mock data
  lib/            pure helpers: cn, persian (digits, formatToman), jalali, navigation, gemEconomy, terms, iran-divisions, iran-coords, telegram, useToast
  stores/         Zustand stores (profile, notifications, blockedUsers, likes, chatsMeta, theme)
  styles/theme.css  design tokens (light + dark)
  index.css       Tailwind import, @theme mapping, keyframes, base styles
```

**Dependency direction (strict):**
`app → features → components → lib`. `stores` may use `lib`.
- `components/ui` must **never** import from `features` or `stores`.
- `lib` must be **pure TS** (no React, no JSX) unless it is clearly a hook file.
- A feature may import another feature's **types/api** only, never its internal components.
  If two features need the same component, move it to `components/`.

### Target structure for a feature (apply when you touch data)
```
features/chats/
  types.ts        domain types that match the backend contract
  api.ts          typed fetch functions: getChats(), getMessages(id), sendMessage()…
  queries.ts      TanStack Query hooks: useChats(), useMessages(id), useSendMessage()…
  mocks.ts        mock data, used ONLY by api.ts (or by MSW handlers)
  components/     sub-components when the feature grows
  ChatsPage.tsx
```
Components must **never** import `mock*` files directly. Data always flows through
`api.ts` → `queries.ts` → component.

---

## 4. Data & backend-integration rules

1. **Server state lives in TanStack Query, not in Zustand.** Profile, gems balance,
   subscription, chats, messages, notifications and explore candidates are all server state.
   Zustand is only for **pure UI/client state** (theme, drawer open/closed, draft filters, etc.).
2. **Never put business rules on the client.** Gem balance changes, rewards (e.g. the
   personality-test bonus), prices, subscription days, age calculation for eligibility,
   chat costs and restrictions are **decided by the server**. The client only shows them
   and sends intents (e.g. `POST /gems/purchase`). Optimistic UI is fine, but the client is never the source of truth.
3. **Types must match the API contract.** Agree on the JSON shape with the backend
   developer. If an OpenAPI spec exists, generate types (`openapi-typescript`) instead of
   writing them by hand.
4. **Store raw values, format at render time:**
   - Dates/times: ISO 8601 strings or timestamps (e.g. `createdAt: '2026-12-13T10:00:00Z'`),
     **never** display strings like `'۵ دقیقه پیش'` or `'دیروز'` in data/types.
   - Money: integer **toman** (or rial, whichever the backend uses). Never `'۲۹۰ هزار'` in data.
   - Numbers: real numbers. Convert to Persian digits only in the view layer.
5. **One HTTP client** (`src/lib/http.ts` or similar): base URL from `import.meta.env.VITE_API_URL`,
   attaches auth (Telegram `initData` or a token), normalizes errors into one typed `ApiError`, and sets a timeout.
6. **Every data-driven screen has 4 states:** loading (skeleton, not a spinner when possible),
   **error with retry**, empty, and success. Error states are currently missing almost everywhere.
7. **Query keys** are structured and kept in one place per feature, e.g. `chatKeys.list()`, `chatKeys.messages(id)`.
8. Mutations that change balances (gems, subscription) must **invalidate or refresh** the related queries.
9. Use **MSW** (Mock Service Worker) or the `mocks.ts` pattern above so screens can be built before an API exists.
   Switching to the real API should only change `api.ts`.

---

## 5. Security & privacy (dating app = highly sensitive data)

- **Auth:** in Telegram, the client sends the raw `initData` string; the **server validates
  the HMAC**. Never trust `initDataUnsafe` user info for anything that matters.
- **Never store secrets** or tokens in code. Use `.env` (`VITE_*` vars are public by definition).
- **Location:** never send or display another user's exact coordinates. Show only
  server-computed, rounded distance or city/province.
- **Sensitive attributes** (orientation, religion, birth date, photos) are shown only as the
  backend allows. Do not cache them in `localStorage`.
- **18+ gate** must also be enforced server-side. The client gate is UX only.
- **E2EE open question:** the README promises end-to-end encrypted chat, but the
  "restriction for repeated messages" notification implies the server reads messages.
  **Do not implement anything around encryption or moderation without an explicit decision
  from the owner.**
- Render user content as text only. **No `dangerouslySetInnerHTML`**. Validate user input
  (bio length, Public ID format) on the client for UX and on the server for real.
- `localStorage` is only for non-sensitive preferences (theme, recent emojis).

---

## 6. Telegram Mini App rules (to complete)

- Basic lifecycle (`ready()`, `expand()`, `disableVerticalSwipes()`) and safe haptic helpers live in `src/lib/telegram.ts` and are initialized once in `app/providers.tsx` (with safe browser fallback).
- Still pending with `@telegram-apps/sdk-react` + backend:
  - Send raw `initData` for server HMAC validation.
  - Read `themeParams` and sync Telegram's native **BackButton** on nested routes (hide the custom «بازگشت» button inside Telegram, keep it on the web).
  - Enable **closing confirmation** while a chat message is being typed.
  - **Payments:** follow the backend's payment flow (Iranian gateway or Telegram Stars `openInvoice`). Never mark a purchase as successful on the client.

---

## 7. UI / UX standards (design system)

The UI is deliberately polished. Keep that quality, but **follow the system instead of inventing values**.

### 7.1 Colors: tokens only
Defined in `src/styles/theme.css` (palette «فیروزه و انار»), mapped in `src/index.css`.
Use **only** these Tailwind classes:

| Role | Classes |
|---|---|
| Surfaces | `bg-bg`, `bg-surface`, `bg-surface-elevated`, `border-border` |
| Brand (turquoise) | `bg-primary`, `hover:bg-primary-hover`, `bg-primary-soft`, `text-primary` |
| Accent (pomegranate) | `bg-accent`, `bg-accent-soft`, `text-accent` |
| Highlight (saffron/VIP/gems) | `bg-highlight`, `bg-highlight-soft`, `text-highlight` |
| Text | `text-text-primary`, `text-text-secondary`, `text-text-muted`, `text-text-on-brand` |
| Status | `text-success`, `text-warning`, `text-danger` (+ `bg-*`) |

- **No hex/rgb values in TSX** (`bg-[#…]`, `style={{color:'#…'}}`). If a new color is truly
  needed, add a token to `theme.css` for **both light and dark**, then map it in `index.css`.
- Always check every change in **both Light and Dark** themes.

### 7.2 Typography
- Font: Vazirmatn (already global). Use Tailwind's scale: `text-xs` (12px) is the **minimum
  for readable text**; `text-sm`/`text-base` for body.
- Use `text-[11px]` **only** for tiny badges/counters/bottom-nav labels. **Never go below 11px.** Persian dots and teeth become unreadable on cheap screens.
- **No arbitrary sizes** like `text-[14.5px]`.
- Use `tabular-nums` for changing numbers (balances, timers, counters).

### 7.3 RTL & localization
- Root is `<html lang="fa" dir="rtl">`. Use **logical utilities only**: `ms-/me-`, `ps-/pe-`,
  `start-/end-`, `text-start/text-end`, `rounded-s-/rounded-e-`, `border-s/border-e`.
  **Never** use `ml-/mr-/pl-/pr-/left-/right-/text-left/text-right` (a few exist; fix them when you touch the file).
- Directional icons (arrows, chevrons) must point the right way in RTL: "back" is `ArrowRight`.
- **All user-facing text is Farsi.** Use the Persian ZWNJ (نیم‌فاصله, U+200C) correctly:
  `می‌خواهم`, `اعلان‌ها`, `هم‌گپ`.
- **Canonical product terms:** always use **`نمایه`** (never `پروفایل`), **`پیام صوتی`** (never `آواپیام`), **`هم‌گپ`** (never `هم‌صحبت`), and **`آقا / خانم`** (never `پسر / دختر`).
- Numbers shown to users use Persian digits via `toPersianDigits()` from `@/lib/persian`.
  Use the Persian thousands separator `٬` and percent sign `٪`.
- Dates use **Jalali** via `@/lib/jalali` (`toJalali`, `formatJalali`, `JALALI_MONTHS`…).
  Never show Gregorian dates to users. Relative times ("۵ دقیقه پیش") come from a formatter function, not from data.
- Accept both Persian and Latin digits in inputs; normalize before sending to the API.

### 7.4 Layout & responsiveness
- **Mobile-first.** `AppShell` handles it: on mobile, sticky `MobileHeader` + content + fixed `BottomNav` (root tabs only);
  on `md+`, a right-side `DesktopSidebar` + centered column (`max-w-lg` / `md:max-w-xl`).
  The chat room is full-screen.
- Use `h-dvh`/`min-h-dvh`, not `h-screen`. Respect `var(--safe-top)` / `var(--safe-bottom)`.
- Test at **360px wide** (common cheap Android) and on desktop.

### 7.5 Components
- **Reuse before you create.** Search `src/components/ui` and `src/lib` first. Existing primitives include:
  `Button` (variants: primary, accent, destructive, secondary, soft, outline, ghost; sizes: sm, md, icon),
  `Badge` (primary, accent, highlight, muted, outline), `Card`, `Dialog`, `AlertDialog`, `Sheet` (bottom/side, swipeable),
  `Input`, `Textarea`, `Select`, `Combobox`, `AddressPicker`, `WheelDatePicker`, `BirthdayPicker`, `RangeSlider`,
  `Progress`, `Avatar`, `PremiumAvatarRing`, `PhotoLightbox`, `DailyGemBar`, `OfflineBanner`, `EmptyState`, `Toast`, `Spinner`, `HamGapLoader`, `ThemeToggleButton`, `DropdownMenu`, `PublicIdInput`, `ReportDialog`, `SuccessCheck`, `ErrorCross`.
- New variants go **inside the primitive with `cva`**, not as one-off class strings in pages.
- **Interaction pattern:** quick actions (buy gems, gift, message actions, filters) use a **bottom
  Sheet** so the user keeps context. Long or deep-linkable content gets its own **route**.
  Irreversible actions (delete, block, clear all) need an **AlertDialog** confirmation.
  In RTL dialogs/footers, always place the **Confirm/Primary button on the RIGHT (start)** and the **Cancel button on the LEFT (end)** on both mobile and desktop.

### 7.6 Accessibility (required)
- Touch targets **≥ 44×44px** (enlarge the hit area with padding if the visual is smaller).
- Use real `<button type="button">` / `<Link>`; **no clickable `<div>`s**.
- Icon-only buttons need a Farsi `aria-label`. Every `<img>` needs `alt` (`alt=""` if decorative).
- Dialogs/sheets: Escape closes, focus moves in and is restored on close, body scroll is locked
  (`Dialog` already does this; `Sheet` should match).
- Visible focus styles (`focus-visible:ring-2 ring-ring`). Text contrast at least WCAG AA in both themes.
- Do not block zoom; avoid `user-scalable=no` / `maximum-scale=1`.

### 7.7 Motion & performance
- Animations are part of the brand (page-enter, beam, shine, ripple, confetti, reaction-pop…),
  but **every animation must respect `prefers-reduced-motion`** and use only `transform`/`opacity`.
- **Don't stack effects.** One "hero" animation per screen at most. Low-end Android performance matters more than flair.
- Code-split routes with `React.lazy` + `Suspense`. Keep heavy data (emoji, Iran divisions/coords) lazy-loaded.
- Use Zustand **selectors** (`useProfileStore(s => s.gemsCount)`), not `useProfileStore()`, to avoid re-rendering on every change.
- Don't derive state in `useEffect` + `setState`; compute it during render or update it in the event handler
  (oxlint `set-state-in-effect` warns about this, and it disables React Compiler optimizations).
- Images: correct size, `loading="lazy"`, modern formats.

---

## 8. Code standards

- **TypeScript:** no `any`, no `@ts-ignore`, no non-null `!` except at the root mount. Prefer `type`-only imports
  (`import type {…}`, required by `verbatimModuleSyntax`). Model variants with string-literal unions.
- **Components:** function components, named exports (`export function ProfilePage()`), one main component per file.
  File names: `PascalCase.tsx` for features and components, `kebab-case.tsx` for `components/ui` primitives
  (keep the existing convention of each folder).
- **Size limits:** a component file over **~300 lines** or with more than **~6 `useState`s** must be split:
  extract sub-components and custom hooks (`useExploreFilters`, `useChatSearch`).
  Current offenders: `ProfilePage` (~760 lines), `MessageBubble` (~740), `ExplorePage` (~720, 17 states), `ChatRoomPage` (~720), `ChatsPage` (~500).
- **No duplication.** There must be exactly one `cn`, one Persian-digits/money helper (`lib/persian.ts`), and one toast mechanism (`useToast` in `lib/useToast.ts`).
- **Hooks:** follow the rules of hooks; clean up timers, listeners and observers; avoid stale closures.
- **Dev-only UI** (demo toggles, test preview buttons, `resetDemo`, `toggleProfileComplete`, `resetTermsGate`) must be gated with `import.meta.env.DEV`.
- Comments explain **why**, not what. English or Farsi is fine, but keep it consistent within a file.
- No `console.log` in committed code.
- Routing: add new routes in `src/app/router.tsx` (lazy-loaded via `src/app/lazyPages.tsx`). Every route inherits `RouteErrorPage` and `*` falls back to `NotFoundPage`.

---

## 9. Quality gates & workflow

Before you report a task as done:
1. `npm run build` passes (type-check + build).
2. `npm run lint` shows **no new warnings**.
3. You checked the change at 360px and desktop, in **Light and Dark**, and in RTL.
4. You did not add hex colors, `px` font sizes under 11, `ml/mr/pl/pr`, clickable divs, or direct `mock*` imports.
5. You reused existing primitives and helpers instead of creating duplicates.

Recommended additions (when the owner asks): Prettier, Vitest for `lib/` (Jalali conversion, age calc, digit
conversion are critical), Playwright smoke tests, a CI that runs lint + tsc + build, and `.env.example` with `VITE_API_URL`.

**Git:** Conventional Commits, as in the existing history: `feat(chats): …`, `fix(profile): …`, `refactor(ui): …`.
Small, focused commits. Do not commit `dist/`, `.env`, or `node_modules/`.

**Working with the owner:**
- The owner writes business logic. For anything that is a business rule (pricing, costs, rewards, limits,
  matching, moderation, encryption), **ask; don't invent it**. Scaffold the shape and leave a clear `TODO(owner)`.
- Keep changes scoped to the request. Don't refactor unrelated files without saying so.
- Keep `AGENTS.md` current: after major milestones or batches of changes, update stale routes, component lists, and backlog items.
- When you add mock behavior, label it clearly so it is easy to remove when the API lands.
- **Learning notes (`نکات آموزشی`) in replies:** Whenever a change introduces or relies on less-common / non-obvious Tailwind v4, CSS, React 19, TypeScript, Browser API, or architectural features (do **not** explain everyday basics like `text-sm`, `flex`, `p-4`, or basic `useState`), include a brief **«نکات آموزشی»** section at the end of the Farsi response explaining *what* was used and *why* (no code dumps unless clarifying a concept) so the owner learns alongside the build and can confidently write business logic later.
- Communicate with the owner in **Farsi**; code, identifiers and commits in **English**.

---

## 10. Known issues backlog (priority order)

1. Build the data layer (`api.ts` / `queries.ts` / `mocks.ts` per feature with TanStack Query) and stop direct `MOCK_*` imports in components.
2. Fix data models: ISO dates and numeric money instead of display strings (`time`, `createdAt`, `blockedAtLabel`, `priceLabel`).
3. Split `useProfileStore`: server state (`gemsCount`, `dailyGemsUsed`, `verificationStatus`, `subscriptionDaysLeft`) → React Query, UI state (`gemDrawerOpen`) → a UI store, business rules (`+30`/`+20` rewards, `PLAN_LIMITS`/`GEM_COSTS` in `src/lib/gemEconomy.ts`) → server; remove URL query price/discount trust in `PaymentCheckoutPage`.
4. Complete Telegram SDK integration (`initData` auth, native `BackButton` on nested routes, `themeParams`, closing confirmation, `openInvoice`).
5. Add **Error + Retry** states, **list Skeletons** across data-driven screens, and the post-account-deletion confirmation screen (deferred until backend APIs arrive).
6. Fix remaining cross-layer imports (`AppShell` → `GemDrawer`, `theme-toggle` → `useThemeStore`, cross-feature imports between `chats`/`gems`/`subscription`).
7. Replace remaining hard-coded hex colors in TSX (mostly `MessageBubble`, `GemIcon`, `BottomNav`, `BankCardPreview`) with theme tokens.
8. Split oversized page components (`ProfilePage`, `MessageBubble`, `ExplorePage`, `ChatRoomPage`, `ChatsPage`).
9. Add Vitest unit tests for `lib/` (`jalali`, `persian`), Prettier, CI (`lint` + `tsc` + `build`), and `.env.example` (`VITE_API_URL`).
