'use server'

import config from '@payload-config'
import { getPayload } from 'payload'

export type Submission = { ok: boolean; message: string }

export async function submitGuestResponse(kind: 'rsvp' | 'wish', _previous: Submission, form: FormData): Promise<Submission> {
  const get = (key: string) => {
    const value = form.get(key)
    return typeof value === 'string' ? value.trim() : ''
  }
  const invalid = (message: string) => ({ ok: false, message })
  if (kind !== 'rsvp' && kind !== 'wish') return invalid('Invalid response type.')
  const name = get('name')
  if (!name || name.length > 100) return invalid('Enter a name of up to 100 characters.')
  if (get('website')) return invalid('Unable to save this response.')
  try {
    const payload = await getPayload({ config })
    const options = { collection: 'guest-responses', overrideAccess: false, context: { invitationSubmission: true } } as const
    if (kind === 'wish') {
      const message = get('message')
      if (!message || message.length > 500) return invalid('Enter a wish of up to 500 characters.')
      await payload.create({ ...options, data: { type: kind, name, message } })
      return { ok: true, message: 'Thank you! Your wish will appear once the couple approves it.' }
    }
    const email = get('email')
    const event = get('event')
    const attendance = get('attendance')
    const guests = Number(get('guests'))
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return invalid('Enter a valid email address.')
    if (event !== 'all' && event !== 'ceremony' && event !== 'reception') return invalid('Choose an event.')
    if (attendance !== 'attending' && attendance !== 'declined') return invalid('Choose whether you can attend.')
    if (attendance === 'attending' && (!Number.isInteger(guests) || guests < 1 || guests > 8)) return invalid('Enter a party size between 1 and 8.')
    await payload.create({ ...options, data: { type: kind, name, email, event, attendance, guests: attendance === 'declined' ? 0 : guests } })
    return { ok: true, message: 'Thank you! Your RSVP has been saved.' }
  } catch {
    return invalid('We couldn’t save your response. Please try again.')
  }
}
