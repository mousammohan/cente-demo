import './globals.css'
export const metadata = {
  title: 'CÉNTE — Beyond the Ordinary',
  description:
    'Discover Drop 01 from CÉNTE. A FW2026 streetwear catalogue of oversized silhouettes and everyday essentials.',
  robots: { index: false },
  icons: { icon: '/favicon.svg' },
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
