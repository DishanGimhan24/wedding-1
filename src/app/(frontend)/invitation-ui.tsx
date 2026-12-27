'use client'

import Image from 'next/image'
import { type FormEvent, useEffect, useState } from 'react'
import type { WishEntry } from '@/lib/wedding-data'

const pill = 'inline-flex min-h-11 items-center justify-center rounded-full bg-[#303030] px-5 py-2 text-center text-sm font-semibold text-white hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current'
const field = 'min-h-11 w-full rounded-md border border-transparent bg-white px-3 py-2 text-sm text-[#252525] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#303030]'

const regions = {
  cover: [23, 126, 396, 153],
  'story-left': [46, 393, 101, 132],
  'story-center': [155, 371, 129, 180],
  'story-right': [293, 393, 100, 131],
  groom: [113, 665, 88, 88],
  bride: [239, 665, 88, 88],
  venueLeft: [21, 822, 94, 146],
  venue: [122, 821, 196, 113],
  venueRight: [327, 822, 93, 146],
  closing: [14, 1830, 411, 144],
} as const

export type PhotoSource = { url: string; alt: string }
export type Region = keyof typeof regions

export function Photo({ photo, artwork, region, alt, priority = false }: {
  photo?: PhotoSource; artwork?: PhotoSource; region?: Region; alt: string; priority?: boolean
}) {
  const [failed, setFailed] = useState('')
  const source = photo ?? artwork
  if (!source || failed === source.url) {
    return (
      <div className="absolute inset-0 grid place-items-center bg-[#e9e6e0] p-2 text-center text-sm text-[#39352f]">
        Photo unavailable
      </div>
    )
  }
  const area = !photo && region ? regions[region] : undefined
  if (!area) {
    return (
      <Image
        src={source.url}
        alt={photo?.alt || alt}
        fill
        sizes="(max-width: 760px) 100vw, 760px"
        className="object-cover"
        preload={priority}
        onError={() => setFailed(source.url)}
      />
    )
  }
  const [x, y, width, height] = area
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden [container-type:size]">
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden"
        style={{ width: `max(100cqw, ${(width / height) * 100}cqh)`, aspectRatio: `${width}/${height}` }}
      >
        <Image
          src={source.url}
          alt={alt}
          width={750}
          height={3498}
          preload={priority}
          onError={() => setFailed(source.url)}
          className="absolute max-w-none object-fill"
          style={{
            width: `${(439 / width) * 100}%`,
            height: `${(2048 / height) * 100}%`,
            left: `${(-x / width) * 100}%`,
            top: `${(-y / height) * 100}%`,
          }}
        />
      </div>
    </div>
  )
}

export function StoryGallery({ slides, artwork }: {
  slides: { photo?: PhotoSource; region?: Region; caption?: string | null }[]; artwork?: PhotoSource
}) {
  const [index, setIndex] = useState(slides.length > 1 ? 1 : 0)
  const length = slides.length
  if (!length) return null
  const active = index % length
  const shown = length > 2 ? [(active + length - 1) % length, active, (active + 1) % length] : slides.map((_, i) => i)
  return (
    <>
      <div className="flex items-center justify-center gap-2 sm:gap-4">
        {shown.map((i) => (
          <button
            type="button"
            key={i}
            aria-label={`Show story photo ${i + 1}`}
            aria-pressed={active === i}
            onClick={() => setIndex(i)}
            className={`relative aspect-[2/3] overflow-hidden rounded-xl shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 ${i === active ? 'w-[35%] max-w-64' : 'w-[27%] max-w-48'}`}
          >
            <Photo {...slides[i]} artwork={artwork} alt={`Wedding story photo ${i + 1}`} />
            {i !== active && <span aria-hidden className="absolute inset-0 bg-stone-50/25" />}
          </button>
        ))}
      </div>
      <p className="mx-auto mt-3 min-h-6 max-w-md text-sm font-medium" aria-live="polite">{slides[active]?.caption}</p>
      {length > 1 && (
        <div className="flex flex-wrap justify-center" aria-label="Story photo selection">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Select photo ${i + 1}`}
              aria-pressed={i === active}
              onClick={() => setIndex(i)}
              className="group grid size-11 place-items-center rounded focus-visible:outline-2"
            >
              <span className={`h-1 w-6 rounded-full ${i === active ? 'bg-[#262626]' : 'bg-[#666] group-hover:bg-black'}`} />
            </button>
          ))}
        </div>
      )}
    </>
  )
}

export function Countdown({ date }: { date?: string | null }) {
  const [seconds, setSeconds] = useState<number>()
  useEffect(() => {
    if (!date) return
    const tick = () => setSeconds(Math.max(0, Math.floor((Date.parse(date) - Date.now()) / 1000)))
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [date])
  if (!date) return <p className="mt-4 text-sm">The wedding date will be announced soon.</p>
  const values = seconds === undefined ? ['—', '—', '—', '—'] : [
    Math.floor(seconds / 86400),
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
  return (
    <div className="my-5">
      <dl className="mx-auto grid max-w-sm grid-cols-4 gap-1.5">
        {['Days', 'Hours', 'Minutes', 'Seconds'].map((label, index) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-sm">{label}</dt>
            <dd className="text-2xl font-bold tabular-nums sm:text-3xl">{String(values[index]).padStart(2, '0')}</dd>
          </div>
        ))}
      </dl>
      {seconds === 0 && <p className="mt-3 text-sm">The wedding date has passed.</p>}
    </div>
  )
}

type Submission = { ok: boolean; message: string }

export function GuestForm({ kind, ceremonyLabel, receptionLabel, onWishAdded }: {
  kind: 'rsvp' | 'wish'
  ceremonyLabel?: string
  receptionLabel?: string
  onWishAdded?: (wish: WishEntry) => void
}) {
  const [state, setState] = useState<Submission>({ ok: false, message: '' })
  const [attendance, setAttendance] = useState('attending')

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const get = (key: string) => {
      const value = form.get(key)
      return typeof value === 'string' ? value.trim() : ''
    }
    const name = get('name')
    if (!name || name.length > 100) {
      return setState({ ok: false, message: 'Enter a name of up to 100 characters.' })
    }
    if (get('website')) {
      return setState({ ok: false, message: 'Unable to save this response.' })
    }
    if (kind === 'wish') {
      const message = get('message')
      if (!message || message.length > 500) {
        return setState({ ok: false, message: 'Enter a wish of up to 500 characters.' })
      }
      onWishAdded?.({ id: `${Date.now()}`, name, message })
      return setState({
        ok: true,
        message: 'Thank you for your wish! Note: this static preview displays wishes in this browser session only.',
      })
    }
    const email = get('email')
    const event = get('event')
    const guests = Number(get('guests'))
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return setState({ ok: false, message: 'Enter a valid email address.' })
    }
    if (event !== 'all' && event !== 'ceremony' && event !== 'reception') {
      return setState({ ok: false, message: 'Choose an event.' })
    }
    if (attendance !== 'attending' && attendance !== 'declined') {
      return setState({ ok: false, message: 'Choose whether you can attend.' })
    }
    if (attendance === 'attending' && (!Number.isInteger(guests) || guests < 1 || guests > 8)) {
      return setState({ ok: false, message: 'Enter a party size between 1 and 8.' })
    }
    setState({
      ok: true,
      message: 'Thanks! Note: RSVP saving is not yet connected to a backend on this static site.',
    })
  }

  if (state.ok) {
    return <p role="status" className="rounded-md bg-white p-4 text-sm font-medium">{state.message}</p>
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-3 text-left">
      <label className="grid gap-1 text-sm font-semibold">
        Name
        <input name="name" autoComplete="name" className={field} required maxLength={100} />
      </label>
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {kind === 'rsvp' ? (
        <>
          <label className="grid gap-1 text-sm font-semibold">
            Email
            <input name="email" type="email" autoComplete="email" className={field} required maxLength={254} />
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            Event
            <select name="event" className={field} defaultValue="all">
              <option value="all">All events</option>
              <option value="ceremony">{ceremonyLabel}</option>
              <option value="reception">{receptionLabel}</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            Attendance
            <select
              name="attendance"
              className={field}
              value={attendance}
              onChange={(e) => setAttendance(e.target.value)}
            >
              <option value="attending">I’m attending</option>
              <option value="declined">I can’t attend</option>
            </select>
          </label>
          {attendance === 'attending' && (
            <label className="grid gap-1 text-sm font-semibold">
              Party size
              <input name="guests" type="number" min={1} max={8} defaultValue={1} className={field} required />
            </label>
          )}
        </>
      ) : (
        <label className="grid gap-1 text-sm font-semibold">
          Message
          <textarea name="message" rows={3} className={field} maxLength={500} required />
        </label>
      )}
      {state.message && <p role="alert" className="text-sm font-medium text-red-800">{state.message}</p>}
      <button type="submit" className={`${pill} justify-self-center`}>
        {kind === 'rsvp' ? 'Send RSVP' : 'Send wish'}
      </button>
    </form>
  )
}

export function WishesPanel({ initialWishes }: { initialWishes: WishEntry[] }) {
  const [wishes, setWishes] = useState<WishEntry[]>(initialWishes)
  return (
    <>
      {wishes.length > 0 && (
        <ul aria-label="Wedding wishes" className="my-3 max-h-44 space-y-2 overflow-y-auto text-left">
          {wishes.map((wish) => (
            <li key={wish.id} className="rounded-md bg-white p-2 text-sm [overflow-wrap:anywhere]">
              <strong>{wish.name}</strong>
              <p>{wish.message}</p>
            </li>
          ))}
        </ul>
      )}
      <GuestForm kind="wish" onWishAdded={(wish) => setWishes((prev) => [wish, ...prev])} />
    </>
  )
}
