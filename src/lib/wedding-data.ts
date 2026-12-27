export type MediaAsset = {
  url: string
  alt: string
}

export type PersonProfile = {
  name?: string
  portrait?: MediaAsset
  profile?: string
}

export type ArtworkSlot = 'story-left' | 'story-center' | 'story-right'

export type GalleryEntry = {
  photo?: MediaAsset
  artworkSlot?: ArtworkSlot
  caption?: string
}

export type WishEntry = {
  id: string
  name: string
  message: string
}

export type WeddingInvitationData = {
  coupleName?: string
  coverLabel?: string
  cover?: MediaAsset
  groom?: PersonProfile
  bride?: PersonProfile
  storyTitle?: string
  story?: string
  gallery?: GalleryEntry[]
  video?: MediaAsset
  videoPoster?: MediaAsset
  venue?: string
  directions?: string
  venuePhoto?: MediaAsset
  venueLeft?: MediaAsset
  venueRight?: MediaAsset
  ceremonyLabel?: string
  ceremonyAt?: string
  receptionLabel?: string
  receptionAt?: string
  countdownNote?: string
  instagram?: string
  zoom?: string
  youtube?: string
  rsvpNote?: string
  wishesNote?: string
  giftNote?: string
  giftLink?: string
  closingPhoto?: MediaAsset
  closingLabel?: string
  artwork?: MediaAsset
}

/**
 * Edit this file to customize your wedding invitation content and images.
 * Place image/video files under `public/` and reference them with paths like `/images/cover.jpg`.
 */
export const weddingInvitation: WeddingInvitationData = {
  coverLabel: 'The wedding of',
  coupleName: 'Wedding Invitation',
  storyTitle: 'Our Love Story',
  ceremonyLabel: 'Akad Nikah',
  receptionLabel: 'Resepsi Nikah',
  gallery: [],
}

export const initialWishes: WishEntry[] = []
