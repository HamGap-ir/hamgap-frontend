import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type L from 'leaflet'
import { LocateFixed, Minus, Plus, SendHorizontal, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { ChatLocation } from '@/features/chats/types'
import { findNearestIranCity } from '@/lib/iran-coords'
import { toPersianDigits } from '@/lib/persian'

interface LocationPickerModalProps {
  open: boolean
  onClose: () => void
  onConfirm: (location: ChatLocation) => void
}

const DEFAULT_LAT = 35.6892
const DEFAULT_LNG = 51.389

export function LocationPickerModal({
  open,
  onClose,
  onConfirm,
}: LocationPickerModalProps) {
  const [lat, setLat] = useState(DEFAULT_LAT)
  const [lng, setLng] = useState(DEFAULT_LNG)
  const [locating, setLocating] = useState(false)
  const [gpsError, setGpsError] = useState<string | null>(null)
  const [mapReady, setMapReady] = useState(false)

  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [open, onClose])

  useEffect(() => {
    if (!open || !containerRef.current) return

    let cancelled = false
    let rafId = 0

    const initMap = async () => {
      const [{ default: Leaflet }] = await Promise.all([
        import('leaflet'),
        import('leaflet/dist/leaflet.css'),
      ])
      if (cancelled || !containerRef.current) return

      const map = Leaflet.map(containerRef.current, {
        center: [DEFAULT_LAT, DEFAULT_LNG],
        zoom: 14,
        minZoom: 5,
        maxZoom: 19,
        zoomControl: false,
        attributionControl: false,
        zoomAnimation: true,
        fadeAnimation: true,
        inertia: true,
      })

      Leaflet.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        keepBuffer: 4,
      }).addTo(map)

      const syncCenter = () => {
        const center = map.getCenter()
        setLat(Number(center.lat.toFixed(5)))
        setLng(Number(center.lng.toFixed(5)))
      }

      map.on('move', syncCenter)
      map.on('moveend', syncCenter)

      mapRef.current = map
      setMapReady(true)

      rafId = requestAnimationFrame(() => {
        if (!cancelled) map.invalidateSize()
      })
    }

    void initMap()

    return () => {
      cancelled = true
      if (rafId) cancelAnimationFrame(rafId)
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
      setMapReady(false)
    }
  }, [open])

  if (!open || typeof document === 'undefined') return null

  const nearest = findNearestIranCity(lat, lng)
  const locationLabel = `${nearest.province}، ${nearest.city}`

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setGpsError('مرورگر شما از موقعیت‌یاب پشتیبانی نمی‌کند.')
      return
    }
    setLocating(true)
    setGpsError(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLat = Number(pos.coords.latitude.toFixed(5))
        const nextLng = Number(pos.coords.longitude.toFixed(5))
        setLat(nextLat)
        setLng(nextLng)
        mapRef.current?.flyTo([nextLat, nextLng], 16, { duration: 0.8 })
        setLocating(false)
      },
      () => {
        setGpsError('دسترسی به موقعیت مکانی داده نشد؛ می‌توانید نقشه را با دست جابه‌جا کنید.')
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 7000 },
    )
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="انتخاب موقعیت مکانی روی نقشه"
      className="fixed inset-0 z-50 flex flex-col bg-bg"
    >
      {/* Top Bar */}
      <div
        className="relative z-20 flex items-center justify-between gap-2 border-b border-border bg-surface/95 px-3 py-2.5 backdrop-blur-md"
        style={{ paddingTop: 'calc(0.625rem + var(--safe-top))' }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن نقشه"
          className="flex h-11 w-11 items-center justify-center rounded-full text-text-primary transition-colors hover:bg-surface-elevated"
        >
          <X className="h-5 w-5" />
        </button>

        <h2 className="text-sm font-extrabold text-text-primary">انتخاب موقعیت مکانی</h2>

        <span className="w-11" aria-hidden="true" />
      </div>

      {/* Interactive Leaflet OpenStreetMap Viewport */}
      <div className="relative flex-1 overflow-hidden bg-surface-elevated">
        <div
          ref={containerRef}
          dir="ltr"
          className="h-full w-full"
        />

        {!mapReady && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-surface-elevated/80">
            <span className="text-xs font-bold text-text-muted">در حال بارگذاری نقشه...</span>
          </div>
        )}

        {/* Fixed Center Pin with Clear Separation Above Target Coordinate */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 z-[450] -translate-x-1/2 -translate-y-1/2"
        >
          {/* Exact target dot on map coordinate */}
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/20">
            <span className="h-2 w-2 rounded-full bg-primary ring-2 ring-white shadow-xs" />
          </span>
          {/* Sharp teardrop pin lifted cleanly above the target dot */}
          <svg
            width="40"
            height="48"
            viewBox="0 0 40 48"
            fill="none"
            className="absolute bottom-[18px] left-1/2 -translate-x-1/2 drop-shadow-[0_6px_12px_rgba(0,0,0,0.32)]"
          >
            <path
              d="M20 2C10.611 2 3 9.611 3 19C3 31.25 18.1 44.3 19.35 45.35C19.73 45.67 20.27 45.67 20.65 45.35C21.9 44.3 37 31.25 37 19C37 9.611 29.389 2 20 2Z"
              fill="var(--color-primary)"
              stroke="#FFFFFF"
              strokeWidth="2.5"
            />
            <circle cx="20" cy="18.5" r="6" fill="#FFFFFF" />
          </svg>
        </div>

        {/* Map Controls (Zoom & Auto-Locate) */}
        <div className="absolute end-3 bottom-4 z-[460] flex flex-col gap-2">
          <button
            type="button"
            onClick={() => mapRef.current?.zoomIn()}
            aria-label="بزرگ‌نمایی"
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-surface/95 text-text-primary shadow-md backdrop-blur-md transition-colors hover:bg-surface-elevated"
          >
            <Plus className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => mapRef.current?.zoomOut()}
            aria-label="کوچک‌نمایی"
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-surface/95 text-text-primary shadow-md backdrop-blur-md transition-colors hover:bg-surface-elevated"
          >
            <Minus className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={handleLocateMe}
            disabled={locating}
            aria-label="پیدا کردن موقعیت خودکار"
            title="پیدا کردن موقعیت فعلی"
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-primary/40 bg-primary text-text-on-brand shadow-md transition-transform hover:bg-primary-hover active:scale-95 disabled:opacity-60"
          >
            <LocateFixed className="h-5 w-5" />
          </button>
        </div>

        {/* OSM Attribution */}
        <div className="pointer-events-none absolute start-2 bottom-2 z-[450] rounded-md bg-surface/85 px-1.5 py-0.5 text-xs text-text-muted backdrop-blur-xs">
          © OpenStreetMap
        </div>
      </div>

      {/* Bottom Confirm Card */}
      <div
        className="relative z-20 flex flex-col gap-3 border-t border-border bg-surface px-4 pt-3.5"
        style={{ paddingBottom: 'calc(0.875rem + var(--safe-bottom))' }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold text-text-primary">
              {locationLabel}
            </p>
            <p dir="ltr" className="mt-0.5 text-xs tabular-nums text-text-muted">
              {toPersianDigits(lat.toFixed(4))}, {toPersianDigits(lng.toFixed(4))}
            </p>
          </div>
          <Button
            type="button"
            variant="soft"
            size="sm"
            onClick={handleLocateMe}
            disabled={locating}
            className="h-9 shrink-0 rounded-full px-3 text-xs"
          >
            <LocateFixed className="h-3.5 w-3.5" />
            <span>{locating ? 'در حال یافتن...' : 'موقعیت فعلی من'}</span>
          </Button>
        </div>

        {gpsError && (
          <p className="text-xs font-medium text-warning">{gpsError}</p>
        )}

        <Button
          type="button"
          variant="primary"
          size="md"
          onClick={() => {
            onConfirm({
              lat: Number(lat.toFixed(4)),
              lng: Number(lng.toFixed(4)),
              label: locationLabel,
            })
            onClose()
          }}
          className="h-12 w-full rounded-2xl text-sm font-extrabold"
        >
          <SendHorizontal className="h-4 w-4 rotate-180" />
          <span>ارسال این موقعیت</span>
        </Button>
      </div>
    </div>,
    document.body,
  )
}
