import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'VoiceLearning - AI-Powered Education Platform',
  description: 'Transform any topic into personalized audio learning experiences with AI',
  keywords: ['learning', 'voice', 'AI', 'education', 'personalized', 'audio', 'dashboard'],
  authors: [{ name: 'VoiceLearning' }],
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} bg-gray-50 text-gray-900 overflow-hidden`}>
        {children}
      </body>
    </html>
  )
}
