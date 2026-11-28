import '../styles/globals.css'
import Layout from '../components/Layout'
import SmoothScroll from '../components/SmoothScroll'
import CursorTrail from '../components/CursorTrail'
import HeadingGlow from '../components/HeadingGlow'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'

export default function App({ Component, pageProps }) {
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
