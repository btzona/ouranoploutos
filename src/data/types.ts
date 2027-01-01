export type StorySection =
  | 'spcx'
  | 'musk'
  | 'merger'
  | 'orbit'
  | 'robotics'
  | 'systems'

export type TechBeat = 'telecom' | 'energy' | 'space'

export type RoboticsBeat = 'tesla_optimus' | 'spacex_aerospace_robotics' | 'competitive_context'

export type CalendarBucket = 'stock' | 'launch' | 'regulatory' | 'corporate' | 'robotics'

export interface XAccount {
  handle: string
  name: string
  url: string
}

export interface XPostMetrics {
  bookmark_count: number
  impression_count: number
  like_count: number
  quote_count: number
  reply_count: number
  retweet_count: number
}

export interface XPost {
  id: string
  handle: string
  name: string
  created_at: string
  text: string
  url: string
  metrics: XPostMetrics
}

export interface XFeed {
  fetched_at: string
  accounts: XAccount[]
  posts: XPost[]
}

export interface Story {
  id: string
  title: string
  date: string
  category: string
  summary_original: string
  why_it_matters: string
  source_name: string
  source_url: string
  tags: string[]
  supporting_sources?: string[]
  additional_source_urls?: string[]
  url_note?: string
  status?: string
  desk?: string
  subcategory?: RoboticsBeat
}

export interface DailyPrice {
  date: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface CalendarEvent {
  date: string
  event: string
  type: string
  status: string
  source_url: string
}

export interface CompletedLaunch {
  date_utc: string
  time_utc: string
  vehicle: string
  mission: string
  site: string
  outcome: string
  source_url: string
  note?: string
}

export interface UpcomingLaunch {
  date: string
  time: string
  vehicle: string
  mission: string
  site: string
  status: string
  source_url: string
  note?: string
}

export interface LicensedImage {
  id: string
  subject: string
  direct_url: string
  source_page: string
  license: string
  attribution: string
  dimensions: string
  http_status: number
  content_type: string
  note?: string
}

export interface Archive {
  metadata: {
    title: string
    archive_start: string
    archive_end: string
    compiled_on: string
    prepared_for: string
    verification: string
    counts: Record<string, number>
  }
  spcx_stock: {
    what_spcx_is: string
    identity_sources: string[]
    latest_price: {
      close: number
      change: number
      change_pct: number
      as_of: string
      after_hours: number
      after_hours_change?: number
      after_hours_change_pct?: number
      after_hours_as_of?: string
      open?: number
      day_range: [number, number]
      volume_dec18: number
      volume_dec21?: number
      volume_dec22?: number
      volume_dec23?: number
      volume_dec24?: number
      volume_dec28?: number
      volume_dec29?: number
      volume_dec30?: number
      volume_dec31?: number
      note: string
      source_url: string
    }
    key_metrics: {
      market_cap: string
      shares_outstanding: string
      revenue_ttm: string
      net_income_ttm_stockanalysis: string
      forward_pe: number
      fifty_two_week_range: [number, number]
      analyst_consensus: string
      avg_price_target: number
      ipo_price: number
      last_reported_earnings: string
      next_earnings: string
      source_url: string
    }
    q3_2026_results_context: {
      revenue: string
      net_income: string
      adjusted_ebitda: string
      segments: Record<string, string>
      starlink_consumer_subscribers: string
      note: string
      source_url: string
    }
    performance_since_nov1: {
      baseline: string
      latest: string
      change_pct_from_oct30_close: number
      change_pct_from_nov2_close: number
      nov30_close: number
      period_intraday_low: { date: string; low: number }
      period_intraday_high: { date: string; high: number }
      lowest_close: { date: string; close: number }
      vs_ipo_price_pct: number
      vs_52w_high_pct: number
      trading_sessions: number
      calculation_note: string
    }
    daily_prices: DailyPrice[]
    tsla_context: {
      dec18_close: number
      dec18_change_pct: number
      dec21_close?: number
      dec21_change_pct?: number
      dec22_close?: number
      dec22_change_pct?: number
      dec22_after_hours?: number
      dec22_volume?: number
      dec23_close?: number
      dec23_change_pct?: number
      dec23_volume?: number
      dec24_close?: number
      dec24_change_pct?: number
      dec24_after_hours?: number
      dec24_volume?: number
      dec24_ratio_to_spcx?: number
      dec28_close?: number
      dec28_change_pct?: number
      dec28_after_hours?: number
      dec28_volume?: number
      dec28_ratio_to_spcx?: number
      dec29_close?: number
      dec29_change_pct?: number
      dec29_after_hours?: number
      dec29_volume?: number
      dec29_ratio_to_spcx?: number
      dec30_close?: number
      dec30_change_pct?: number
      dec31_close?: number
      dec31_change_pct?: number
      dec31_after_hours?: number
      dec31_volume?: number
      dec31_ratio_to_spcx?: number
      oct30_close: number
      dec7_close: number
      dec7_change_pct: number
      source_url: string
    }
    stories: Story[]
  }
  calendar: CalendarEvent[]
  stories: {
    spcx_stock: Story[]
    spacex_musk_moves: Story[]
    tsla_merger_watch: Story[]
    rockets_launches: Story[]
    tech_deep_dives: Story[]
  }
  launch_manifest: {
    completed_nov1_dec19: CompletedLaunch[]
    upcoming: UpcomingLaunch[]
    notes: string[]
  }
  licensed_images: LicensedImage[]
  gaps_and_caveats: string[]
}

export interface Dispatch extends Story {
  section: StorySection
  sectionLabel: string
  techBeat?: TechBeat
  roboticsBeat?: RoboticsBeat
}

export interface RoboticsArchive {
  metadata: Archive['metadata']
  stories: {
    robotics: Story[]
  }
  calendar: CalendarEvent[]
  licensed_images: LicensedImage[]
  gaps_and_caveats: string[]
}
