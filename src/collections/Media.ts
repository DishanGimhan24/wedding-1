import type { CollectionConfig } from 'payload'

import { createFolderField, createTagField } from 'payload'
import { refreshInvitation } from '../lib/invitation-cache'

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
  },
  hooks: {
    afterChange: [() => { refreshInvitation() }],
    afterDelete: [() => { refreshInvitation() }],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
    createFolderField({ relationTo: 'folders' }),
    createTagField({ relationTo: 'tags' }),
  ],
  upload: {
    modifyResponseHeaders: ({ headers }) => {
      headers.set('Cache-Control', 'public, max-age=0, must-revalidate')
      return headers
    },
  },
}
