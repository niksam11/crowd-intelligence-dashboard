import { Link } from 'react-router-dom'
import { LogoMark } from '@/components/ui/Logo'

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center p-6 text-center">
      <div>
        <LogoMark className="mx-auto size-12" />
        <p className="mt-6 text-6xl font-semibold text-gradient">404</p>
        <p className="mt-2 text-muted">This page wandered off the map.</p>
        <Link to="/dashboard" className="mt-6 inline-flex rounded-xl bg-violet/15 px-4 py-2 text-sm font-medium text-fg ring-1 ring-violet/30 hover:bg-violet/25">
          Back to dashboard
        </Link>
      </div>
    </div>
  )
}
