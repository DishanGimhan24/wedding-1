import type { CollectionConfig } from 'payload'
import { refreshInvitation } from '../lib/invitation-cache'

export const GuestResponses: CollectionConfig = {
  slug: 'guest-responses',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'type', 'attendance', 'approved', 'createdAt'] },
  access: {
    create: ({ req }) => req.user?.collection === 'admins' || req.context.invitationSubmission === true,
    read: ({ req }) => req.user?.collection === 'admins' || { type: { equals: 'wish' }, approved: { equals: true } },
    update: ({ req }) => req.user?.collection === 'admins',
    delete: ({ req }) => req.user?.collection === 'admins',
  },
  hooks: {
    afterChange: [({ doc, previousDoc }) => {
      if (doc.approved || previousDoc?.approved) refreshInvitation()
    }],
    afterDelete: [({ doc }) => { if (doc.approved) refreshInvitation() }],
  },
  fields: [
    { name: 'type', type: 'select', required: true, options: [
      { label: 'RSVP', value: 'rsvp' }, { label: 'Wish', value: 'wish' },
    ] },
    { name: 'name', type: 'text', required: true, maxLength: 100 },
    { name: 'email', type: 'email', access: { read: ({ req }) => req.user?.collection === 'admins' }, admin: { condition: (data) => data.type === 'rsvp' } },
    { name: 'event', type: 'select', options: ['all', 'ceremony', 'reception'], admin: { condition: (data) => data.type === 'rsvp' } },
    { name: 'attendance', type: 'select', options: ['attending', 'declined'], admin: { condition: (data) => data.type === 'rsvp' } },
    { name: 'guests', type: 'number', min: 0, max: 8, admin: { condition: (data) => data.type === 'rsvp' } },
    { name: 'message', type: 'textarea', maxLength: 500, admin: { condition: (data) => data.type === 'wish' } },
    { name: 'approved', label: 'Show wish on invitation', type: 'checkbox', defaultValue: false,
      admin: { condition: (data) => data.type === 'wish' },
      access: {
        create: ({ req }) => req.user?.collection === 'admins',
        update: ({ req }) => req.user?.collection === 'admins',
      },
    },
  ],
}
