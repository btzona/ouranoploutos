/**
 * Verified archive module.
 *
 * Future automated updates should append records to `archive.json`:
 *   - stories.spcx_stock / spacex_musk_moves / tsla_merger_watch / rockets_launches / tech_deep_dives
 *   - spcx_stock.daily_prices
 *   - launch_manifest.completed_nov1_dec19 / upcoming
 *   - calendar
 *   - licensed_images
 * Robotics updates append to `robotics.json`:
 *   - stories.robotics
 *   - calendar
 *   - licensed_images
 * X posts append to `x-feed.json`.
 * Then refresh latest_price, key_metrics, and metadata.archive_end.
 * Do not invent prices, dates, stories, or URLs.
 */
import raw from './archive.json'
import roboticsRaw from './robotics.json'
import xFeedRaw from './x-feed.json'
import type {
  Archive,
  CalendarBucket,
  CalendarEvent,
  Dispatch,
  LicensedImage,
  RoboticsArchive,
  RoboticsBeat,
  Story,
  StorySection,
  TechBeat,
  XFeed,
} from './types'

export const archive = raw as unknown as Archive
export const roboticsArchive = roboticsRaw as unknown as RoboticsArchive
export const xFeed = xFeedRaw as unknown as XFeed

export const SECTION_LABELS: Record<StorySection, string> = {
  spcx: 'SPCX Stock',
  musk: 'SpaceX & Musk Moves',
  merger: 'TSLA Merger Watch',
  orbit: 'Rockets & Launches',
  robotics: 'Robotics',
  systems: 'Tech Frontier',
}

export const ROBOTICS_BEAT_LABELS: Record<RoboticsBeat, string> = {
  tesla_optimus: 'Tesla Optimus',
  spacex_aerospace_robotics: 'SpaceX Robotics',
  competitive_context: 'Competitor Watch',
}

function withSection(
  stories: Story[],
  section: StorySection,
  extras?: (story: Story) => Partial<Dispatch>,
): Dispatch[] {
  return stories.map((story) => ({
    ...story,
    supporting_sources: story.supporting_sources ?? story.additional_source_urls,
    section,
    sectionLabel: SECTION_LABELS[section],
    ...extras?.(story),
  }))
}

function techBeatFromCategory(story: Story): TechBeat | undefined {
  const category = story.category.toLowerCase()
  if (category.includes('telecom')) return 'telecom'
  if (category.includes('energy')) return 'energy'
  if (category.includes('space')) return 'space'
  return undefined
}

export const dispatches: Dispatch[] = [
  ...withSection(archive.stories.spcx_stock, 'spcx'),
  ...withSection(archive.stories.spacex_musk_moves, 'musk'),
  ...withSection(archive.stories.tsla_merger_watch, 'merger'),
  ...withSection(archive.stories.rockets_launches, 'orbit'),
  ...withSection(archive.stories.tech_deep_dives, 'systems', (story) => ({
    techBeat: techBeatFromCategory(story),
  })),
  ...withSection(roboticsArchive.stories.robotics, 'robotics', (story) => ({
    roboticsBeat: story.subcategory,
  })),
].sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id))

export const calendarEvents: CalendarEvent[] = [
  ...archive.calendar,
  ...roboticsArchive.calendar,
]

export const dispatchById = new Map(dispatches.map((story) => [story.id, story]))

export const allTags = [...new Set(dispatches.flatMap((story) => story.tags))].sort(
  (a, b) => a.localeCompare(b),
)

export const imagesById = new Map(
  [...archive.licensed_images, ...roboticsArchive.licensed_images].map((image) => [
    image.id,
    image,
  ]),
)

export function imageById(id: string): LicensedImage {
  const image = imagesById.get(id)
  if (!image) {
    throw new Error(`Missing licensed image ${id}`)
  }
  return image
}

export const HERO_STORY_ID = 'musk-19'
export const FEATURED_STORY_IDS = ['spcx-17', 'mrg-12', 'robo-15'] as const

export const STORY_IMAGES: Record<string, string> = {
  'rkt-10': 'img-06',
  'rkt-01': 'img-06',
  'rkt-02': 'img-06',
  'rkt-03': 'img-07',
  'rkt-04': 'img-08',
  'rkt-08': 'img-08',
  'rkt-09': 'img-02',
  'rkt-06': 'img-01',
  'rkt-11': 'img-05',
  'rkt-12': 'img-06',
  'rkt-13': 'img-07',
  'rkt-16': 'img-07',
  'rkt-14': 'img-05',
  'rkt-05': 'img-05',
  'rkt-07': 'img-04',
  'spcx-10': 'img-04',
  'spcx-08': 'img-03',
  'mrg-06': 'img-02',
  'tech-01': 'img-09',
  'tech-03': 'img-09',
  'tech-04': 'img-06',
  'musk-01': 'img-09',
  'musk-09': 'img-09',
  'robo-01': 'robo-img-02',
  'robo-02': 'img-07',
  'robo-03': 'robo-img-01',
  'robo-04': 'robo-img-02',
  'robo-05': 'robo-img-01',
  'robo-06': 'robo-img-03',
  'robo-07': 'robo-img-02',
  'robo-08': 'robo-img-01',
  'robo-09': 'robo-img-02',
  'robo-10': 'robo-img-01',
  'robo-11': 'robo-img-04',
  'robo-12': 'robo-img-02',
}

export function imageForStory(storyId: string): LicensedImage | undefined {
  const imageId = STORY_IMAGES[storyId]
  return imageId ? imagesById.get(imageId) : undefined
}

export const CHART_CATALYSTS = [
  {
    date: '2026-11-05',
    label: 'Midterm slide',
    detail: 'Lowest close of the window: $123.62',
  },
  {
    date: '2026-11-20',
    label: 'Anthropic / HSBC',
    detail: 'Close $127.79, down 7.69%',
  },
  {
    date: '2026-12-07',
    label: 'Merger talks ended',
    detail: 'SPCX close $128.20',
  },
  {
    date: '2026-12-08',
    label: 'Lockup release',
    detail: 'Close $135.13, up 5.40%',
  },
  {
    date: '2026-12-18',
    label: 'Dec 18 surge',
    detail: 'Close $154.00 on 383.6M shares',
  },
  {
    date: '2026-12-21',
    label: 'Flight 16 close',
    detail: 'Close $151.77, down 1.45%',
  },
] as const

export function calendarBuckets(event: CalendarEvent): CalendarBucket[] {
  const type = event.type.toLowerCase()
  const buckets: CalendarBucket[] = []
  if (
    type.includes('market') ||
    type.includes('lockup') ||
    type.includes('earnings') ||
    type.includes('financing') ||
    type.includes('shareholder') ||
    type.includes('share distribution')
  ) {
    buckets.push('stock')
  }
  if (type.includes('launch')) buckets.push('launch')
  if (type.includes('robotics')) buckets.push('robotics')
  if (type.includes('regulatory') || type.includes('telecom')) {
    buckets.push('regulatory')
  }
  if (
    type.includes('corporate') ||
    type.includes('politics') ||
    type.includes('macro') ||
    type.includes('tech milestone') ||
    type.includes('local')
  ) {
    buckets.push('corporate')
  }
  return buckets.length > 0 ? buckets : ['corporate']
}

export function isPastCalendarStatus(status: string): boolean {
  return status === 'past'
}

export function isUpcomingCalendarStatus(status: string): boolean {
  return status !== 'past'
}

export const flight16 = archive.launch_manifest.upcoming.find(
  (launch) => launch.vehicle.includes('Flight 16') || launch.mission.includes('Flight 16'),
)

export const latestClose = archive.spcx_stock.daily_prices.at(-1)
