import '../styles/globals.css'
import Layout from '../components/Layout'
import SmoothScroll from '../components/SmoothScroll'
import CursorTrail from '../components/CursorTrail'
import HeadingGlow from '../components/HeadingGlow'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { useEffect } from 'react'
import { useRouter } from 'next/router'
import { trackView, watchLinks } from '../lib/track'

export default function App({ Component, pageProps }) {
  const router = useRouter()

  // Counts each page shown, for the private /stats page
  useEffect(() => {
    const pathOf = (url) => url.split(/[?#]/)[0] || '/'
    trackView(pathOf(router.asPath))
    const onRoute = (url) => trackView(pathOf(url))
    router.events.on('routeChangeComplete', onRoute)
    const stopLinks = watchLinks()
    return () => {
      router.events.off('routeChangeComplete', onRoute)
      stopLinks()
    }
    // Runs once; later pages arrive through routeChangeComplete
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <SmoothScroll>
      <Layout>
        <Component {...pageProps} />
        <CursorTrail />
        <HeadingGlow />
        <Analytics />
        <SpeedInsights />
      </Layout>
    </SmoothScroll>
  )
}
