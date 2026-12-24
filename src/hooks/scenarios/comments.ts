import { CommentPlatform } from '@/hooks/useCommentState';

export interface CommentScenario {
  platform: CommentPlatform;
  name: string;
  creator: { name: string; handle: string };
  comments: Array<{
    id: string;
    userId: string;
    name: string;
    text: string;
    likes: string;
    timeAgo: string;
    isLikedByAuthor?: boolean;
  }>;
}


export const commentScenarios: CommentScenario[] = [
  {
    platform: 'youtube', name: 'TypeScript Walkthrough',
    creator: { name: 'Arjun Menon', handle: 'arjuncodes' },
    comments: [
      { id: 'c1', userId: 'u1', name: 'Mehul Shah', text: "8:14 ohhh I was checking the wrong field this whole time", likes: '438', timeAgo: '3h', isLikedByAuthor: true },
      { id: 'c2', userId: 'u2', name: 'Claire Adams', text: "Could you do one where the API sends back null? That’s where mine breaks.", likes: '91', timeAgo: '2h' }
    ]
  },
  {
    platform: 'youtube', name: 'Classical Guitar',
    creator: { name: 'Nikhil Jain', handle: 'nikhilplays' },
    comments: [
      { id: 'c1', userId: 'u3', name: 'Aarohi Sen', text: "Been stuck on that bit for two weeks. Finally saw what your thumb was doing", likes: '1.1K', timeAgo: '1d' },
      { id: 'c2', userId: 'u4', name: 'Jon Bell', text: "what strings are on this guitar? love how long that last chord rings", likes: '214', timeAgo: '22h' }
    ]
  },
  {
    platform: 'youtube', name: 'Kerala Fish Curry',
    creator: { name: 'Ammas Table', handle: 'ammastable' },
    comments: [
      { id: 'c1', userId: 'u5', name: 'Deepa Nair', text: "Made this for Amma today. She asked where I got the kudampuli 😊", likes: '2.4K', timeAgo: '6h', isLikedByAuthor: true },
      { id: 'c2', userId: 'u6', name: 'Ravi Thomas', text: "I’ve got sardines. How long did you leave yours in the pan?", likes: '176', timeAgo: '4h' }
    ]
  },
  {
    platform: 'youtube', name: 'Camera Review',
    creator: { name: 'Frame by Frame', handle: 'framebyframe' },
    comments: [
      { id: 'c1', userId: 'u7', name: 'Maya Chen', text: "That shot of the dog running straight at you is exactly what I needed to see", likes: '684', timeAgo: '9h' },
      { id: 'c2', userId: 'u8', name: 'Dev Malhotra', text: "12:30 looks so close to my old camera. Keeping mine another year I think", likes: '327', timeAgo: '7h' }
    ]
  },
  {
    platform: 'youtube', name: 'Train Journey Film',
    creator: { name: 'Window Seat Films', handle: 'windowseatfilms' },
    comments: [
      { id: 'c1', userId: 'u9', name: 'Sana Qureshi', text: "Hearing the chai guy before you even see the platform 🥹", likes: '3.8K', timeAgo: '2d' },
      { id: 'c2', userId: 'u10', name: 'Alex Morgan', text: "Was this the morning train? Trying to work out which side to sit on", likes: '941', timeAgo: '1d' }
    ]
  },
  {
    platform: 'instagram', name: 'Handloom Detail',
    creator: { name: 'Tara Desai', handle: 'taratextiles' },
    comments: [
      { id: 'c1', userId: 'u11', name: 'Mira Iyer', text: "Tara is that the rust one from December??", likes: '86', timeAgo: '40m', isLikedByAuthor: true },
      { id: 'c2', userId: 'u12', name: 'Naina Kapoor', text: "Could you show the whole sari in daylight please?", likes: '51', timeAgo: '28m' }
    ]
  },
  {
    platform: 'instagram', name: 'Goa Photo Roll',
    creator: { name: 'Kavya Nair', handle: 'kavyanair' },
    comments: [
      { id: 'c1', userId: 'u13', name: 'Rhea Dsouza', text: "slide 4!! send me the uncropped one please", likes: '73', timeAgo: '1h', isLikedByAuthor: true },
      { id: 'c2', userId: 'u14', name: 'Arun Menon', text: "Did you get to the bakery by the church before they ran out of poi?", likes: '34', timeAgo: '47m' }
    ]
  },
  {
    platform: 'instagram', name: 'First 10K Run',
    creator: { name: 'Zoya Khan', handle: 'zoyaruns' },
    comments: [
      { id: 'c1', userId: 'u15', name: 'Pallavi Joshi', text: "I’m the one in the green tee waving at you near the water station 😂", likes: '129', timeAgo: '2h' },
      { id: 'c2', userId: 'u16', name: 'Sameer Ali', text: "59:48 on your first go!! so proud of you", likes: '62', timeAgo: '1h' }
    ]
  },
  {
    platform: 'instagram', name: 'Ceramic Studio',
    creator: { name: 'Sofia Martinez', handle: 'sofiamakes' },
    comments: [
      { id: 'c1', userId: 'u17', name: 'Lena Park', text: "Did you dip the rim twice to get that blue?", likes: '44', timeAgo: '3h' },
      { id: 'c2', userId: 'u18', name: 'Noah Reed', text: "Still using my green one every morning. It survived two moves", likes: '28', timeAgo: '2h', isLikedByAuthor: true }
    ]
  },
  {
    platform: 'instagram', name: 'Balcony Garden',
    creator: { name: 'Ritu Sen', handle: 'ritugrows' },
    comments: [
      { id: 'c1', userId: 'u19', name: 'Anjali Bose', text: "my curry leaf plant has those little spots too. did anything help?", likes: '37', timeAgo: '5h' },
      { id: 'c2', userId: 'u20', name: 'Kabir Sethi', text: "How is that the same tomato plant you gave me a cutting from in May", likes: '19', timeAgo: '4h' }
    ]
  },
  {
    platform: 'tiktok', name: 'Desk Repair',
    creator: { name: 'Sam Ellis', handle: 'fixitwithsam' },
    comments: [
      { id: 'c1', userId: 'u21', name: 'Emily Ross', text: "finally retiring the folded takeaway menu under my desk", likes: '8.2K', timeAgo: '5h', isLikedByAuthor: true },
      { id: 'c2', userId: 'u22', name: 'Harsh Vardhan', text: "Tried this in April. Still steady and I lean on it all day", likes: '1.9K', timeAgo: '4h' }
    ]
  },
  {
    platform: 'tiktok', name: 'Metro Sketch',
    creator: { name: 'Ira Kapoor', handle: 'iradraws' },
    comments: [
      { id: 'c1', userId: 'u23', name: 'Tanvi Rao', text: "that’s my exact face when I’ve gone one stop too far", likes: '12K', timeAgo: '2h' },
      { id: 'c2', userId: 'u24', name: 'Ben Wallace', text: "Do you draw on the train or finish it at home? My lines go everywhere", likes: '2.7K', timeAgo: '1h' }
    ]
  },
  {
    platform: 'tiktok', name: 'Chai Test',
    creator: { name: 'Rohan Mehta', handle: 'rohancooks' },
    comments: [
      { id: 'c1', userId: 'u25', name: 'Ishita Sen', text: "no ginger?? in THIS weather?", likes: '18K', timeAgo: '3h' },
      { id: 'c2', userId: 'u26', name: 'Nikhil Jain', text: "my dad just watched this over my shoulder and went to make tea", likes: '7.4K', timeAgo: '2h', isLikedByAuthor: true }
    ]
  },
  {
    platform: 'tiktok', name: 'Thrift Alteration',
    creator: { name: 'Mina Shah', handle: 'minasews' },
    comments: [
      { id: 'c1', userId: 'u27', name: 'Jess Turner', text: "Just unpicked one shoulder on my blazer and the difference is wild", likes: '6.1K', timeAgo: '7h' },
      { id: 'c2', userId: 'u28', name: 'Aditi Verma', text: "can you slow down the lining bit? mine twists when I turn it out", likes: '3.3K', timeAgo: '6h' }
    ]
  },
  {
    platform: 'tiktok', name: 'Dog Training',
    creator: { name: 'Milo Learns', handle: 'milolearns' },
    comments: [
      { id: 'c1', userId: 'u29', name: 'Chris Hall', text: "he had to check the snack was still there before spin number two", likes: '21K', timeAgo: '1h' },
      { id: 'c2', userId: 'u30', name: 'Riya Mehta', text: "My beagle heard that bag open from the next room 😭", likes: '9.8K', timeAgo: '48m', isLikedByAuthor: true }
    ]
  },
  {
    platform: 'twitter', name: 'Transit Reply',
    creator: { name: 'Mumbai Metro Updates', handle: 'mumbaimetroupdate' },
    comments: [
      { id: 'c1', userId: 'u31', name: 'Devika Rao', text: "Is the 11:18 from Andheri running tonight?", likes: '43', timeAgo: '18m' },
      { id: 'c2', userId: 'u32', name: 'Aman Sheikh', text: "The new east exit signs helped. I used to walk straight past that turn.", likes: '87', timeAgo: '11m' }
    ]
  },
  {
    platform: 'twitter', name: 'Design Detail',
    creator: { name: 'Maya Chen', handle: 'mayachenux' },
    comments: [
      { id: 'c1', userId: 'u33', name: 'Jonas Lind', text: "I can read the dates now! The grey labels are still quite faint on my phone", likes: '126', timeAgo: '24m' },
      { id: 'c2', userId: 'u34', name: 'Sneha Iyer', text: "What happens to the last column at 320px?", likes: '71', timeAgo: '17m' }
    ]
  },
  {
    platform: 'twitter', name: 'Local Bookshop',
    creator: { name: 'Paper Boat Books', handle: 'paperboatbooks' },
    comments: [
      { id: 'c1', userId: 'u35', name: 'Farah Ali', text: "Can you keep a blue one aside for me till Saturday?", likes: '12', timeAgo: '32m' },
      { id: 'c2', userId: 'u36', name: 'Rohit Bose', text: "Picked mine up last week and finished it on the bus home. Any more by the same translator?", likes: '28', timeAgo: '21m' }
    ]
  },
  {
    platform: 'twitter', name: 'Match Discussion',
    creator: { name: 'Maya Krishnan', handle: 'mayawatchescricket' },
    comments: [
      { id: 'c1', userId: 'u37', name: 'Aditya Menon', text: "Why did they move him off the boundary with two balls left?", likes: '532', timeAgo: '9m' },
      { id: 'c2', userId: 'u38', name: 'Sonal Kapoor', text: "Had to watch the angle from behind the bowler twice. That dipped so late", likes: '304', timeAgo: '6m' }
    ]
  },
  {
    platform: 'twitter', name: 'Library Notice',
    creator: { name: 'City Central Library', handle: 'citycentrallib' },
    comments: [
      { id: 'c1', userId: 'u39', name: 'Priya Nair', text: "Does the study room stay open till 9 as well?", likes: '19', timeAgo: '46m' },
      { id: 'c2', userId: 'u40', name: 'Marcus Reed', text: "Just tried returning a book on King St. The slot is full again", likes: '11', timeAgo: '35m' }
    ]
  }
];
