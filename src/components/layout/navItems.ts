import { Bell, LayoutDashboard, Radio, Settings, Users, type LucideIcon } from 'lucide-react'

export interface NavItem {
  label: string
  icon: LucideIcon
  to?: string
  action?: 'notifications'
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Overview', icon: LayoutDashboard, to: '/dashboard' },
  { label: 'Crowd Entries', icon: Users, to: '/entries' },
  { label: 'Live Monitoring', icon: Radio, to: '/live' },
  { label: 'Notifications', icon: Bell, action: 'notifications' },
  { label: 'Settings', icon: Settings, to: '/settings' },
]

export const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Overview',
  '/entries': 'Crowd Entries',
  '/live': 'Live Monitoring',
  '/settings': 'Settings',
}
