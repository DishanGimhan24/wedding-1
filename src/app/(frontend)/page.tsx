import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import { invitationTag } from '@/lib/invitation-cache'
import { Countdown, GuestForm, Photo, StoryGallery, type PhotoSource, type Region } from './invitation-ui'

export const dynamic = 'force-static'
export const metadata = { title: 'Wedding Invitation', description: 'Join us for our wedding celebration.' }

const readInvitation = unstable_cache(async () => {
  const payload = await getPayload({ config })
  const [invitation, wishes] = await Promise.all([
    payload.findGlobal({ slug: 'wedding-invitation', depth: 1, overrideAccess: false }),
    payload.find({ collection: 'guest-responses', overrideAccess: false, depth: 0, limit: 8, sort: '-createdAt',
      where: { and: [{ type: { equals: 'wish' } }, { approved: { equals: true } }] }, select: { name: true, message: true } }),
  ])
  return { invitation, wishes: wishes.docs }
}, ['public-wedding-invitation'], { tags: [invitationTag] })

const title = 'text-2xl font-bold tracking-tight sm:text-3xl'
const darkButton = 'inline-flex min-h-11 items-center justify-center rounded-full bg-[#303030] px-5 py-2 text-sm font-semibold text-white hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#303030]'
const lightButton = 'inline-flex min-h-11 items-center justify-center rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#303030] hover:bg-[#e7e7e7] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white'
const timeZone = 'Asia/Jakarta'
const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'full', timeZone })
const timeFormat = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone })

function getMedia(value: unknown, kind: 'image' | 'video' = 'image'): PhotoSource | undefined {
  if (typeof value !== 'object' || !value) return
  const doc = value as { url?: string; alt?: string; mimeType?: string }
  if (doc.url && doc.mimeType?.startsWith(`${kind}/`)) return { url: doc.url, alt: doc.alt ?? '' }
}

function safeLink(value?: string | null) {
  try { return value && new URL(value).protocol === 'https:' ? value : undefined } catch { return undefined }
}

const health = [
  ['Hand wash', 'M3 12h7l3-3h7m-9 7h9m-7 4h7M3 5h6v3m-6 0h10l2 3m-9 0-2 4m3 3h4'],
  ['Use face mask', 'M5 8c4 1 10 1 14 0v6c0 4-3 6-7 6s-7-2-7-6V8Zm0 2C0 5 0 16 6 16m13-6c5-5 5 6-1 6M8 12h8m-8 4h8'],
  ['Social distancing', 'M8 5a2 2 0 1 0-4 0 2 2 0 0 0 4 0Zm12 0a2 2 0 1 0-4 0 2 2 0 0 0 4 0ZM3 15v-5h6v5M5 13v8m2-8v8m8-6v-5h6v5m-4-2v8m2-8v8M11 12h2'],
  ['No contact', 'M12 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm-3 8 6-6M2 16l4 2 4-2 3 2 3-2 6-1M4 19l4 3m1-3 4 3m1-3 3 1 4-3'],
  ['No crowd', 'M12 2a4 4 0 1 1 0 8 4 4 0 0 1 0-8Zm-3 7 6-6M4 12a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm8 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm8 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM1 22v-3h6v3m2 0v-3h6v3m2 0v-3h6v3'],
] as const

const streamPaths = [
  'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5-1h.1',
  'M3 6h12v12H3zM15 10l6-4v12l-6-4',
  'M5 5h14a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3Zm5 4 5 3-5 3z',
]

function Icon({ path, className }: { path: string; className: string }) {
  return <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg>
}

export default async function HomePage() {
  const { invitation: w, wishes } = await readInvitation()
  const artwork = getMedia(w.artwork)
  const video = getMedia(w.video, 'video')
  const ceremony = w.ceremonyAt ? new Date(w.ceremonyAt) : undefined
  const reception = w.receptionAt ? new Date(w.receptionAt) : undefined
  const ceremonyLabel = w.ceremonyLabel || 'Akad Nikah'
  const receptionLabel = w.receptionLabel || 'Resepsi Nikah'
  const coverDate = ceremony ?? reception
  const calendarTime = (date: Date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z')
  const calendar = coverDate ? `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: 'TEMPLATE', text: w.coupleName ? `Wedding of ${w.coupleName}` : 'Wedding celebration',
    dates: `${calendarTime(coverDate)}/${calendarTime(new Date(coverDate.getTime() + 3600000))}`, location: w.venue ?? '',
  })}` : undefined
  const gallery = (w.gallery ?? []).map((entry) => ({ photo: getMedia(entry.photo), region: entry.artworkSlot as Region | undefined, caption: entry.caption }))
    .filter((entry) => entry.photo || (entry.region && artwork))
  const directions = safeLink(w.directions)
  const giftLink = safeLink(w.giftLink)

  return (
    <main className="mx-auto max-w-[760px] bg-white pb-0 text-center text-[#303030]">
      <header className="px-[4.3%] pb-5 pt-[8%]" data-node-id="1:2">
        <div className="relative isolate flex min-h-64 flex-col items-center justify-between overflow-hidden rounded-[1.5rem] bg-stone-700 px-5 py-6 text-white shadow-xl sm:aspect-[3/2] sm:rounded-[2rem] sm:py-10">
          <Photo photo={getMedia(w.cover)} artwork={artwork} region="cover" alt="The couple sitting together in the woods" priority />
          <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/15 to-black/65" />
          <div className="relative">
            <p className="text-base sm:text-lg">{w.coverLabel || 'The wedding of'}</p>
            <h1 className="mt-2 font-serif text-4xl italic leading-tight sm:text-6xl">{w.coupleName || 'Wedding Invitation'}</h1>
          </div>
          {coverDate && <time dateTime={coverDate.toISOString()} className="relative text-sm sm:text-lg">{dateFormat.format(coverDate)}</time>}
        </div>
      </header>

      <section aria-labelledby="story" className="bg-gradient-to-b from-[#bcbcbc] via-[#9b9b9b] to-white px-4 pb-6 pt-4 sm:px-7">
        <h2 id="story" className={`${title} mb-4`}>{w.storyTitle || 'Our Love Story'}</h2>
        <StoryGallery slides={gallery} artwork={artwork} />
        {w.story && <p className="mx-auto max-w-lg text-sm leading-relaxed">{w.story}</p>}
        {video && <video controls playsInline preload="metadata" poster={getMedia(w.videoPoster)?.url} src={video.url} aria-label={video.alt || 'Wedding video'} className="mx-auto mt-5 aspect-video w-full max-w-xl rounded-xl bg-[#303030]">
          <a href={video.url}>Open the wedding video</a>
        </video>}
      </section>

      <section aria-label="Meet the couple" className="mx-auto grid max-w-lg grid-cols-2 gap-4 px-4 pb-6 sm:gap-8">
        {([['Groom', w.groom, 'groom'], ['Bride', w.bride, 'bride']] as const).map(([role, person, region]) => (
          <article key={role}>
            <h2 className="mx-auto mb-3 max-w-40 border-b border-[#888] pb-1 text-lg font-medium sm:text-xl">{role}</h2>
            <div className="relative mx-auto aspect-square w-full max-w-40 overflow-hidden rounded-2xl"><Photo photo={getMedia(person?.portrait)} artwork={artwork} region={region} alt={`Portrait of the ${role.toLowerCase()}`} /></div>
            {person?.name && <p className="mt-3 text-sm font-semibold sm:text-base">{person.name}</p>}
            {safeLink(person?.profile) && <a className={`${darkButton} mt-2`} href={safeLink(person?.profile)} aria-label={`${role} on Instagram`}>Instagram</a>}
          </article>
        ))}
      </section>

      <section aria-label="Venue and schedule" className="space-y-4 px-[4.3%]">
        <div className="grid grid-cols-[1fr_2fr_1fr] items-start gap-2 sm:gap-3">
          <div className="relative aspect-[3/5] overflow-hidden rounded-xl shadow-md"><Photo photo={getMedia(w.venueLeft)} artwork={artwork} region="venueLeft" alt="The couple in the forest" /></div>
          <div>
            <div className="relative aspect-[1.7] overflow-hidden rounded-xl"><Photo photo={getMedia(w.venuePhoto)} artwork={artwork} region="venue" alt={w.venue || 'Wedding venue'} /></div>
            {w.venue && <p className="my-2 text-sm font-medium">{w.venue}</p>}
            {directions && <a className={darkButton} href={directions}>Get directions</a>}
          </div>
          <div className="relative aspect-[3/5] overflow-hidden rounded-xl shadow-md"><Photo photo={getMedia(w.venueRight)} artwork={artwork} region="venueRight" alt="The couple standing together" /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {([[ceremonyLabel, ceremony], [receptionLabel, reception]] as const).map(([label, date], i) => (
            <article key={i} className="rounded-2xl bg-[#e3e3e3] p-3 sm:p-5">
              <h2 className="text-base">{label}</h2>
              {date ? <time dateTime={date.toISOString()} className="mt-2 block text-sm font-bold sm:text-base">{dateFormat.format(date)}<span className="mt-2 block text-sm font-normal">{timeFormat.format(date)} WIB</span></time> : <p className="mt-2 text-sm">Time to be announced</p>}
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="counting" className="mx-[8%] mt-7 rounded-xl bg-[#4e4e4e] bg-[repeating-conic-gradient(from_48deg_at_50%_135%,transparent_0deg_13deg,#ffffff10_13deg_13.3deg)] px-3 py-6 text-white sm:mx-[13%]">
        <h2 id="counting" className={title}>Counting Days</h2>
        {w.countdownNote && <p className="mx-auto mt-3 max-w-sm text-sm">{w.countdownNote}</p>}
        <Countdown date={w.ceremonyAt || w.receptionAt} />
        {calendar && <a className={lightButton} href={calendar}>Add to calendar</a>}
      </section>

      <section aria-labelledby="live" className="mx-[4.5%] mt-7 rounded-2xl bg-[#555] px-2 py-5 text-white shadow-xl">
        <h2 id="live" className={title}>Live Stream</h2>
        <div className="mt-5 grid grid-cols-3 divide-x divide-white/70">
          {([['Instagram', w.instagram], ['Zoom', w.zoom], ['YouTube', w.youtube]] as const).map(([network, url], i) => (
            <div key={network} className="flex flex-col items-center gap-2 px-1">
              <Icon path={streamPaths[i]} className="size-8 sm:size-10" />
              <h3 className="text-sm sm:text-base">{network}</h3>
              {safeLink(url) ? <a href={safeLink(url)} aria-label={`Watch on ${network}`} className={lightButton}>Watch</a> : <p className="text-sm">Not available</p>}
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="health" className="bg-gradient-to-b from-[#e8e8e8] to-white px-3 pb-5 pt-7 sm:px-8">
        <h2 id="health" className={title}>Health protocol</h2>
        <ul className="mt-4 grid grid-cols-5 items-start gap-1.5">
          {health.map(([label, path]) => <li key={label} className="flex flex-col items-center gap-2 text-sm leading-tight"><Icon path={path} className="size-8 sm:size-12" />{label}</li>)}
        </ul>
      </section>

      <section aria-label="Guest responses" className="grid gap-4 px-[3%] sm:grid-cols-2 sm:gap-8">
        <article className="rounded-2xl bg-[#e5e5e5] p-5">
          <h2 className={`${title} mx-auto mb-4 w-4/5 border-b-2 pb-2`}>RSVP</h2>
          {w.rsvpNote && <p className="mb-4 text-sm leading-relaxed">{w.rsvpNote}</p>}
          <GuestForm kind="rsvp" ceremonyLabel={ceremonyLabel} receptionLabel={receptionLabel} />
        </article>
        <article className="rounded-2xl bg-[#e5e5e5] p-5">
          <h2 className={`${title} mx-auto mb-4 w-4/5 border-b-2 pb-2`}>Wishes</h2>
          <h3 className="text-lg font-bold">Leave Us A Note</h3>
          {w.wishesNote && <p className="my-2 text-sm leading-relaxed">{w.wishesNote}</p>}
          {wishes.length > 0 && <ul aria-label="Wedding wishes" className="my-3 max-h-44 space-y-2 overflow-y-auto text-left">{wishes.map((wish) => (
            <li key={wish.id} className="rounded-md bg-white p-2 text-sm [overflow-wrap:anywhere]"><strong>{wish.name}</strong><p>{wish.message}</p></li>
          ))}</ul>}
          <GuestForm kind="wish" />
        </article>
      </section>

      <section aria-labelledby="gifts" className="mx-auto max-w-lg px-5 py-8">
        <h2 id="gifts" className={title}>Wedding Gifts</h2>
        {w.giftNote && <p className="mt-3 text-sm leading-relaxed">{w.giftNote}</p>}
        {giftLink && <a href={giftLink} className={`${darkButton} mt-4`}>Wedding gift</a>}
      </section>
      <footer className="relative isolate mx-[3%] grid min-h-40 place-items-end overflow-hidden rounded-t-2xl bg-[#514e49] pt-20 text-white sm:aspect-[2.65]">
        <Photo photo={getMedia(w.closingPhoto)} artwork={artwork} region="closing" alt="The couple smiling at each other across a table" />
        <div className="relative w-full bg-gradient-to-t from-black/85 to-transparent px-4 pb-4 pt-7">
          {w.closingLabel && <p className="text-sm">{w.closingLabel}</p>}
          {w.coupleName && <p className="mt-1 font-serif text-2xl italic">{w.coupleName}</p>}
        </div>
      </footer>
    </main>
  )
}
