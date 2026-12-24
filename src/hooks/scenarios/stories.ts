import type { StoryPlatform } from '../useStoriesState';

// Use bundled images so randomized stories work offline and can always be exported.
const evening = '/stories/evening.webp';
const city = '/stories/city.webp';
const paris = '/stories/paris.webp';
const lake = '/stories/lake.webp';
function story(platform:StoryPlatform,username:string,name:string,...images:string[]) {
  return {platform,username,name,slides:images.map(imageUrl=>({imageUrl}))};
}
export const storyScenarios = [
  story('instagram','priya.onfilm','After the rain',evening),
  story('instagram','danielkim.draws','From the boat',lake),
  story('instagram','sofia.martinez','Along the Seine',paris),
  story('instagram','aarav.patel','City study',city),
  story('snapchat','mayachen','Last night',evening),
  story('snapchat','rohan.m','Friday evening',evening,city),
  story('snapchat','lucas.martin','New wallpaper',lake),
  story('snapchat','ananya.rao','City lights',city,evening),
  story('whatsapp','Kavya Nair','Sunday in Paris',paris),
  story('whatsapp','Tara Desai','Alpine morning',lake),
  story('whatsapp','Aditya Bose','Before dinner',evening,city),
  story('whatsapp','Diya Shah','Postcard series',city,evening),
  story('messenger','Sofia Martinez','Rooftop dinner',evening),
  story('messenger','Meera Iyer','Weekend away',paris,lake),
  story('messenger','Daniel Kim','From the river',paris),
  story('messenger','Emma Foster','City postcard',city),
];
