import { revalidatePath, revalidateTag } from 'next/cache'

export const invitationTag = 'wedding-invitation'

export function refreshInvitation() {
  // CLI operations do not run inside a Next.js request.
  if (!process.env.NEXT_RUNTIME) return
  revalidateTag(invitationTag, { expire: 0 })
  revalidatePath('/')
}
