import type { Field, GlobalConfig } from 'payload'
import { refreshInvitation } from '../lib/invitation-cache'

const text = (name: string, label: string, maxLength = 140): Field => ({ name, label, type: 'text', maxLength })
const copy = (name: string, label: string): Field => ({ name, label, type: 'textarea', maxLength: 1200 })
const date = (name: string, label: string): Field => ({ name, label, type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' }, description: 'The invitation displays times in Western Indonesia Time (WIB).' } })
const link = (name: string, label: string): Field => ({
  name, label, type: 'text', maxLength: 1500,
  validate: (value: string | null | undefined) => {
    if (!value) return true
    try {
      return new URL(value).protocol === 'https:' || 'Enter an HTTPS link.'
    } catch {
      return 'Enter a complete HTTPS link.'
    }
  },
})
const upload = (name: string, label: string, kind = 'image'): Field => ({
  name, label, type: 'upload', relationTo: 'media',
  filterOptions: { mimeType: { contains: `${kind}/` } },
})
const person = (name: string, label: string): Field => ({
  name, label, type: 'group', fields: [text('name', 'Full name'), upload('portrait', 'Portrait'), link('profile', 'Instagram profile')],
})

export const Wedding: GlobalConfig = {
  slug: 'wedding-invitation',
  label: 'Wedding Invitation',
  access: { read: () => true, update: ({ req }) => req.user?.collection === 'admins' },
  hooks: { afterChange: [() => { refreshInvitation() }] },
  fields: [{
    type: 'tabs',
    tabs: [
      { label: 'Cover & couple', fields: [
        text('coupleName', 'Couple’s names'), text('coverLabel', 'Cover introduction'),
        upload('cover', 'Cover photo'), person('groom', 'Groom'), person('bride', 'Bride'),
      ] },
      { label: 'Love story', fields: [
        text('storyTitle', 'Story heading'), copy('story', 'Story introduction'),
        { name: 'gallery', label: 'Story photos', type: 'array', maxRows: 12, fields: [
          upload('photo', 'Replacement photo'), text('caption', 'Caption'),
          { name: 'artworkSlot', label: 'Original artwork photo', type: 'select', options: [
            { label: 'First story photo', value: 'story-left' }, { label: 'Center story photo', value: 'story-center' }, { label: 'Last story photo', value: 'story-right' },
          ] },
        ] },
        upload('video', 'Wedding video (MP4 or WebM)', 'video'),
        upload('videoPoster', 'Video poster'),
      ] },
      { label: 'Venue & schedule', fields: [
        text('venue', 'Venue name'), link('directions', 'Directions link'),
        upload('venuePhoto', 'Venue photo'), upload('venueLeft', 'Left photo'), upload('venueRight', 'Right photo'),
        text('ceremonyLabel', 'Ceremony title'), date('ceremonyAt', 'Ceremony date and time'),
        text('receptionLabel', 'Reception title'), date('receptionAt', 'Reception date and time'),
        copy('countdownNote', 'Countdown message'),
      ] },
      { label: 'Livestream & guests', fields: [
        link('instagram', 'Instagram Live link'), link('zoom', 'Zoom link'), link('youtube', 'YouTube Live link'),
        copy('rsvpNote', 'RSVP introduction'), copy('wishesNote', 'Wishes introduction'),
      ] },
      { label: 'Gifts & closing', fields: [
        copy('giftNote', 'Gift introduction'), link('giftLink', 'Gift link'), upload('closingPhoto', 'Closing photo'),
        text('closingLabel', 'Closing message'),
      ] },
      { label: 'Original artwork', fields: [{
        ...upload('artwork', 'Imported Figma artwork'),
        admin: { description: 'The flattened Figma image supplies original photo regions where no replacement photo is set. Use each section’s photo fields to replace the original images.' },
      } as Field] },
    ],
  }],
}
