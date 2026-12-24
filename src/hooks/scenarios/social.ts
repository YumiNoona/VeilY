import { SocialPlatform } from '@/hooks/useSocialPostState';

export interface SocialScenario {
  platform: SocialPlatform;
  name: string;
  author: { name: string; handle: string };
  text: string;
  image?: string | null;
  metrics: { likes: string; comments: string; reposts: string; views: string };
}

export const socialScenarios: SocialScenario[] = [
  {
    platform: 'twitter',
    name: 'Monsoon Commute',
    author: { name: 'Neha Kulkarni', handle: 'nehakulkarni' },
    text: "The umbrella made it all the way from Pune station to my building. Snapped while I was trying to close it at the door.",
    metrics: { likes: '2.8K', comments: '96', reposts: '311', views: '74K' }
  },
  {
    platform: 'twitter',
    name: 'Release Morning',
    author: { name: 'Omar Rahman', handle: 'omarbuilds' },
    text: "If you’ve been hitting Esc twice to close the calendar, try it again today. Finally fixed that one.",
    metrics: { likes: '684', comments: '37', reposts: '52', views: '18K' }
  },
  {
    platform: 'twitter',
    name: 'Bookshop Find',
    author: { name: 'Leah Morgan', handle: 'leahreads' },
    text: "Found the translation I borrowed from the library every summer as a kid. £4, and it still has the little foldout map.",
    metrics: { likes: '1.1K', comments: '44', reposts: '83', views: '29K' }
  },
  {
    platform: 'twitter',
    name: 'Cricket Evening',
    author: { name: 'Ishaan Batra', handle: 'ishaanb' },
    text: "The people upstairs are about 12 seconds ahead of my stream. I knew we’d won before he even bowled it.",
    metrics: { likes: '7.9K', comments: '214', reposts: '1.3K', views: '206K' }
  },
  {
    platform: 'instagram',
    name: "Terrace dinner",
    image: '/stories/rooftop-evening.png',
    author: { name: 'Kavya Nair', handle: 'kavyaeats' },
    text: "We only went up to take the washing in. Ended up eating dinner on the terrace.",
    metrics: { likes: '1,842', comments: '63', reposts: '0', views: '0' }
  },
  {
    platform: 'instagram',
    name: "Bus sketch",
    image: '/stories/weekend-city.svg',
    author: { name: 'Aditi Soni', handle: 'aditisoni' },
    text: "Tried drawing the view from the bus home. The buildings on the right are mostly from memory.",
    metrics: { likes: '3,208', comments: '91', reposts: '0', views: '0' }
  },
  {
    platform: 'instagram',
    name: "New place",
    image: '/stories/rooftop-evening.png',
    author: { name: 'Sofia Martin', handle: 'sofia.makes' },
    text: "First evening at the new place. The previous tenants left us the fairy lights.",
    metrics: { likes: '742', comments: '34', reposts: '0', views: '0' }
  },
  {
    platform: 'instagram',
    name: "Sunday drawing",
    image: '/stories/weekend-city.svg',
    author: { name: 'Rohan Desai', handle: 'rohanontheroad' },
    text: "Sunday sketch. Spent most of the train ride trying to get that blue right.",
    metrics: { likes: '2,516', comments: '78', reposts: '0', views: '0' }
  },
  {
    platform: 'linkedin',
    name: 'Project Retrospective',
    author: { name: 'Nandita Rao', handle: 'nanditarao' },
    text: "On our last billing rehearsal we timed the rollback. It took 43 minutes. We’d booked a 30 minute maintenance window. Really glad we ran it on Tuesday instead of finding out on Friday night.",
    metrics: { likes: '418', comments: '32', reposts: '21', views: '13K' }
  },
  {
    platform: 'linkedin',
    name: 'Community Workshop',
    author: { name: 'Daniel Kim', handle: 'daniel-kim-design' },
    text: "I’ve booked a room in Indiranagar next Saturday for portfolio reviews. Four spots left, 20 minutes each. Bring one project you’re stuck on. A work in progress is fine.",
    metrics: { likes: '286', comments: '47', reposts: '39', views: '9.4K' }
  },
  {
    platform: 'linkedin',
    name: 'New Role',
    author: { name: 'Maya Chen', handle: 'maya-chen-research' },
    text: "Three years ago I came to Northstar to test an early version of the journey planner. Today I joined the research team. My first job is to run that same session with a new group of commuters.",
    metrics: { likes: '734', comments: '84', reposts: '16', views: '22K' }
  },
  {
    platform: 'linkedin',
    name: 'Hiring Note',
    author: { name: 'Sameer Shah', handle: 'sameer-shah-product' },
    text: "We’re looking for a designer to work on refunds and disputes. If you’ve ever tried to explain a partial refund on a tiny phone screen, I’d love to see how you did it. Remote within India, monthly team days in Mumbai.",
    metrics: { likes: '193', comments: '28', reposts: '61', views: '17K' }
  },
  {
    platform: 'facebook',
    name: 'Apartment Notice',
    author: { name: 'Anita Joseph', handle: 'anitajoseph' },
    text: "Has anyone in B block taken in a parcel for 204? The delivery photo shows it by the plant stand but it was gone when I got down there. Brown box, blue tape. Thanks!",
    metrics: { likes: '12', comments: '9', reposts: '0', views: '143' }
  },
  {
    platform: 'facebook',
    name: 'School Reunion',
    author: { name: 'Vivek Menon', handle: 'vivekmenon' },
    text: "Found the photos from our class trip to Mysuru. I’ve got names for everyone in the back row except the boy next to Vivek. Does anyone remember?",
    metrics: { likes: '86', comments: '31', reposts: '4', views: '1.2K' }
  },
  {
    platform: 'facebook',
    name: 'Garden Cuttings',
    author: { name: 'Helen Brooks', handle: 'helenbrooks' },
    text: "I’ve got six rooted mint cuttings on the front steps. Help yourself and please leave the tray. I need it for the tomatoes.",
    metrics: { likes: '27', comments: '18', reposts: '3', views: '392' }
  },
  {
    platform: 'facebook',
    name: 'Weekend Match',
    author: { name: 'Gurpreet Singh', handle: 'gurpreetsingh' },
    text: "We’re one short for Sunday cricket at 7. Anyone near the old ground fancy a game? We’ve got a spare bat.",
    metrics: { likes: '8', comments: '14', reposts: '1', views: '126' }
  },
  {
    platform: 'reddit',
    name: 'Bengaluru Metro',
    author: { name: 'filterkaapi92', handle: 'bangalore' },
    text: "Which exit at Majestic for the airport bus?\n\nTravelling with my mum and two suitcases on Friday. Is there a lift on that side or should we get off a stop earlier?",
    metrics: { likes: '846', comments: '117', reposts: '0', views: '0' }
  },
  {
    platform: 'reddit',
    name: 'Home Coffee',
    author: { name: 'smallbatchsam', handle: 'Coffee' },
    text: "Anyone else keep two grinders on the counter?\n\nMy partner drinks decaf and I keep forgetting to empty the hopper. Curious what works in a small kitchen.",
    metrics: { likes: '392', comments: '54', reposts: '0', views: '0' }
  },
  {
    platform: 'reddit',
    name: 'Old Laptop Repair',
    author: { name: 'solderandtea', handle: 'righttorepair' },
    text: "Found the missing screw for my old laptop\n\nIt was stuck to the magnet in the speaker. Posting this in case someone else has spent half an hour searching the carpet.",
    metrics: { likes: '2.1K', comments: '188', reposts: '0', views: '0' }
  },
  {
    platform: 'reddit',
    name: 'Dinner Question',
    author: { name: 'weeknightcook', handle: 'IndianFood' },
    text: "What do you pack with lemon rice?\n\nI’ve been taking cucumber and curd to work but the curd leaks every time. Would love a dry side I can cook while the rice cools.",
    metrics: { likes: '214', comments: '73', reposts: '0', views: '0' }
  }
];
