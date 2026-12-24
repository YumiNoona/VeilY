import type { StoryPlatform } from '../useStoriesState';

// Use bundled images so randomized stories work offline and can always be exported.
const evening = '/stories/rooftop-evening.png';
const city = '/stories/weekend-city.svg';
function story(platform:StoryPlatform,username:string,name:string,...images:string[]) {
  return {platform,username,name,slides:images.map(imageUrl=>({imageUrl}))};
}
export const storyScenarios = [
  story('instagram','priya.onfilm','After the rain',evening),
  story('instagram','danielkim.draws','Weekend sketchbook',city,evening),
  story('instagram','sofia.martinez','From the terrace',evening,city),
  story('instagram','aarav.patel','City study',city),
  story('snapchat','mayachen','Last night',evening),
  story('snapchat','rohan.m','Friday evening',evening,city),
  story('snapchat','lucas.martin','New wallpaper',city),
  story('snapchat','ananya.rao','City lights',city,evening),
  story('whatsapp','Kavya Nair','Roof garden',evening),
  story('whatsapp','Tara Desai','Sketch for Sunday',city),
  story('whatsapp','Aditya Bose','Before dinner',evening,city),
  story('whatsapp','Diya Shah','Postcard series',city,evening),
  story('messenger','Sofia Martinez','Rooftop dinner',evening),
  story('messenger','Meera Iyer','Weekend away',evening,city),
  story('messenger','Daniel Kim','From the sketchbook',city,evening),
  story('messenger','Emma Foster','City postcard',city),
];
