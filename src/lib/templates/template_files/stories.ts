import { StoriesState } from "@/hooks/useStoriesState";
import { AppearanceSettings } from "@/types/chat";

const createChatAppearance = (darkMode = false): AppearanceSettings => ({
  darkMode,
  showTimestamps: true,
  showStatus: true,
  use24HourFormat: false,
  showDeviceStatusBar: true,
  showDeviceFrame: true,
  statusBarTime: '9:41',
  batteryLevel: 85,
  transparentBackground: false,
  isTyping: false,
});

export const STORIES_TEMPLATES = {
  influencerDay: {
    platform: 'instagram',
    username: 'kavya.nair',
    verified: true,
    timeAgo: '2h',
    slides: [
      { id: 's1', imageUrl: '/stories/1507525428034-b723cf961d3e.webp' },
      { id: 's2', imageUrl: '/stories/1510414842594-a61c69b5ae57.webp' },
      { id: 's3', imageUrl: '/stories/lake.webp' }
    ],
    activeSlideIndex: 0,
    postedAt: new Date().toISOString().slice(0, 16),
    appearance: createChatAppearance(true)
  } as StoriesState,

  productLaunch: {
    platform: 'instagram',
    username: 'framebyframe',
    verified: true,
    timeAgo: '45m',
    slides: [
      { id: 's1', imageUrl: '/stories/1523275335684-37898b6baf30.webp' },
      { id: 's2', imageUrl: '/stories/1505740420928-5e560c06d30e.webp' }
    ],
    activeSlideIndex: 0,
    postedAt: new Date().toISOString().slice(0, 16),
    appearance: createChatAppearance(false)
  } as StoriesState,

  snapchatVibe: {
    platform: 'snapchat',
    username: 'leahmorgan',
    verified: false,
    timeAgo: 'Just now',
    slides: [
      { id: 's1', imageUrl: '/stories/1507525428034-b723cf961d3e.webp' },
      { id: 's2', imageUrl: '/stories/1510414842594-a61c69b5ae57.webp' }
    ],
    activeSlideIndex: 0,
    postedAt: new Date().toISOString().slice(0, 16),
    appearance: createChatAppearance(false)
  } as StoriesState,

  dayInLife: {
    platform: 'instagram',
    username: 'sarahsaturday',
    verified: false,
    timeAgo: '5h',
    slides: [
      { id: 's1', imageUrl: '/stories/1504674900247-0877df9cc836.webp' },
      { id: 's2', imageUrl: '/stories/1495474472287-4d71bcdd2085.webp' },
      { id: 's3', imageUrl: '/stories/1511385348-a52b4a160dc2.webp' }
    ],
    activeSlideIndex: 0,
    postedAt: new Date().toISOString().slice(0, 16),
    appearance: createChatAppearance(true)
  } as StoriesState,

  morningCoffee: {
    platform: 'instagram',
    username: 'ellabrooks',
    verified: false,
    timeAgo: '2h',
    slides: [
      { id: 's1', imageUrl: '/stories/1509042239860-f550ce710b93.webp' },
      { id: 's2', imageUrl: '/stories/1495474472287-4d71bcdd2085.webp' }
    ],
    activeSlideIndex: 0,
    postedAt: new Date().toISOString().slice(0, 16),
    appearance: createChatAppearance(false)
  } as StoriesState,

  gymSession: {
    platform: 'instagram',
    username: 'rohanruns',
    verified: true,
    timeAgo: '45m',
    slides: [
      { id: 's1', imageUrl: '/stories/1534438327276-14e5300c3a48.webp' },
      { id: 's2', imageUrl: '/stories/1517836357463-d25dfeac3438.webp' }
    ],
    activeSlideIndex: 0,
    postedAt: new Date().toISOString().slice(0, 16),
    appearance: createChatAppearance(true)
  } as StoriesState,

  travelJournal: {
    platform: 'snapchat',
    username: 'nikhiltravels',
    verified: false,
    timeAgo: '12h',
    slides: [
      { id: 's1', imageUrl: '/stories/1507525428034-b723cf961d3e.webp' },
      { id: 's2', imageUrl: '/stories/lake.webp' },
      { id: 's3', imageUrl: '/stories/1500530855697-b586d89ba3ee.webp' }
    ],
    activeSlideIndex: 0,
    postedAt: new Date().toISOString().slice(0, 16),
    appearance: createChatAppearance(false)
  } as StoriesState,

  natureEscape: {
    platform: 'instagram',
    username: 'meeraoutdoors',
    verified: true,
    timeAgo: '1h',
    slides: [
      { id: 's1', imageUrl: '/stories/1464822759023-fed622ff2c3b.webp' },
      { id: 's2', imageUrl: '/stories/1441974231531-c6227db76b6e.webp' }
    ],
    activeSlideIndex: 0,
    postedAt: new Date().toISOString().slice(0, 16),
    appearance: createChatAppearance(false)
  } as StoriesState,

  urbanVibe: {
    platform: 'instagram',
    username: 'tomwalks',
    verified: false,
    timeAgo: '3h',
    slides: [
      { id: 's1', imageUrl: '/stories/1449824913935-59a10b8d2000.webp' },
      { id: 's2', imageUrl: '/stories/1477959858617-67f85cf4f1df.webp' }
    ],
    activeSlideIndex: 0,
    postedAt: new Date().toISOString().slice(0, 16),
    appearance: createChatAppearance(true)
  } as StoriesState,

  petLove: {
    platform: 'instagram',
    username: 'milothebeagle',
    verified: false,
    timeAgo: '15m',
    slides: [
      { id: 's1', imageUrl: '/stories/1517841905240-472988babdf9.webp' },
      { id: 's2', imageUrl: '/stories/1583511655857-d19b40a7a54e.webp' }
    ],
    activeSlideIndex: 0,
    postedAt: new Date().toISOString().slice(0, 16),
    appearance: createChatAppearance(false)
  } as StoriesState,

  foodieHeaven: {
    platform: 'instagram',
    username: 'ritucooks',
    verified: true,
    timeAgo: '4h',
    slides: [
      { id: 's1', imageUrl: '/stories/1504674900247-0877df9cc836.webp' },
      { id: 's2', imageUrl: '/stories/1512621776951-a57141f2eefd.webp' }
    ],
    activeSlideIndex: 0,
    postedAt: new Date().toISOString().slice(0, 16),
    appearance: createChatAppearance(false)
  } as StoriesState,

  techSetup: {
    platform: 'instagram',
    username: 'mayacodes',
    verified: true,
    timeAgo: '6h',
    slides: [
      { id: 's1', imageUrl: '/stories/1498050108023-c5249f4df085.webp' },
      { id: 's2', imageUrl: '/stories/1555066931-4365d14bab8c.webp' }
    ],
    activeSlideIndex: 0,
    postedAt: new Date().toISOString().slice(0, 16),
    appearance: createChatAppearance(true)
  } as StoriesState,

  minimalFashion: {
    platform: 'instagram',
    username: 'sofiamartin',
    verified: false,
    timeAgo: '2h',
    slides: [
      { id: 's1', imageUrl: '/stories/1434389677669-e08b4cac3105.webp' },
      { id: 's2', imageUrl: '/stories/1485230895905-ec40ba36b9bc.webp' }
    ],
    activeSlideIndex: 0,
    postedAt: new Date().toISOString().slice(0, 16),
    appearance: createChatAppearance(false)
  } as StoriesState,

  modernArch: {
    platform: 'instagram',
    username: 'arjunbuilds',
    verified: false,
    timeAgo: '8h',
    slides: [
      { id: 's1', imageUrl: '/stories/1486406146926-c627a92ad1ab.webp' },
      { id: 's2', imageUrl: '/stories/paris.webp' }
    ],
    activeSlideIndex: 0,
    postedAt: new Date().toISOString().slice(0, 16),
    appearance: createChatAppearance(false)
  } as StoriesState,

  beachDay: {
    platform: 'snapchat',
    username: 'zoyakhan',
    verified: false,
    timeAgo: 'Just now',
    slides: [
      { id: 's1', imageUrl: '/stories/1507525428034-b723cf961d3e.webp' },
      { id: 's2', imageUrl: '/stories/1510414842594-a61c69b5ae57.webp' }
    ],
    activeSlideIndex: 0,
    postedAt: new Date().toISOString().slice(0, 16),
    appearance: createChatAppearance(false)
  } as StoriesState,

  cityNight: {
    platform: 'snapchat',
    username: 'devmalhotra',
    verified: false,
    timeAgo: '10m',
    slides: [
      { id: 's1', imageUrl: '/stories/city.webp' },
      { id: 's2', imageUrl: '/stories/1492684223066-81342ee5ff30.webp' }
    ],
    activeSlideIndex: 0,
    postedAt: new Date().toISOString().slice(0, 16),
    appearance: createChatAppearance(true)
  } as StoriesState,

  luxuryDrive: {
    platform: 'snapchat',
    username: 'vikramdrive',
    verified: true,
    timeAgo: '5m',
    slides: [
      { id: 's1', imageUrl: '/stories/1503376780353-7e6692767b70.webp' },
      { id: 's2', imageUrl: '/stories/1583121274602-3e2820c69888.webp' }
    ],
    activeSlideIndex: 0,
    postedAt: new Date().toISOString().slice(0, 16),
    appearance: createChatAppearance(true)
  } as StoriesState,

  artGallery: {
    platform: 'instagram',
    username: 'tarastudio',
    verified: true,
    timeAgo: '20m',
    slides: [
      { id: 's1', imageUrl: '/stories/1513364776144-60967b0f800f.webp' },
      { id: 's2', imageUrl: '/stories/1579783902614-a3fb3927b6a5.webp' },
      { id: 's3', imageUrl: '/stories/1549289524-06cf8837ace5.webp' }
    ],
    activeSlideIndex: 0,
    postedAt: new Date().toISOString().slice(0, 16),
    appearance: createChatAppearance(false)
  } as StoriesState,
};
