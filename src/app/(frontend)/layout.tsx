import React from 'react'
import type { Metadata } from 'next'
import { weddingInvitation } from '@/lib/wedding-data'
import './styles.css'

const title = weddingInvitation.coupleName || 'Wedding Invitation'
const description = 'Join us for our wedding celebration.'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title,
  description,
  icons: { icon: '/favicon.svg' },
  openGraph: {
    title,
    description,
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-zinc-950 antialiased">
        <div id="root" tabIndex={-1}>
          {children}
        </div>
      </body>
    </html>
  )
}
