export interface Scenario {
  name: string;
  contactName?: string;
  messages: {text:string; isOwn:boolean}[];
}

// Pick a complete exchange, keeping the editor’s selected app and appearance.
export function pickScenario<T>(items: T[], matchesCurrent: (item:T)=>boolean): T {
  const fresh = items.filter(item=>!matchesCurrent(item));
  const pool = fresh.length ? fresh : items;
  return pool[Math.floor(Math.random()*pool.length)];
}

export function conversation(name:string, contactName:string, ...lines:(`> ${string}` | `< ${string}`)[]) {
  return {name,contactName,messages:lines.map(line=>({text:line.slice(2),isOwn:line.startsWith('> ')}))};
}

const question = (name:string,...lines:string[]):Scenario => ({
  name, messages:lines.map((text,i)=>({text,isOwn:i%2===0})),
});

export const aiScenarios = [
  question('Lost roll of film',
    'I left a roll of film at a wedding. can you write a message for the group chat?',
    'What would help someone tell it apart from the other rolls? A label, a case, or where you last had it?',
    'black canister with a little bit of yellow tape. last seen near the guest book',
    'Did anyone pick up a black film canister near the guest book on Saturday? Mine has a strip of yellow tape on the lid. It’s got all my photos from the morning in it. Please DM me if you’ve seen it!'),
  question('Recipe notebook',
    'My gran wrote “one glass” in every recipe. How do I work out what she meant?',
    'Does she give a weight anywhere else for the same ingredient? A note like “2 glasses of sugar (400 g)” would give you a way to check.',
    'I actually still have the glasses',
    'Fill one with water to the level she used and pour it into a measuring jug. Write that volume inside the cover. You can keep using her glass and still share the recipes.'),
  question('Community garden',
    'Shorten this sign please: All visitors are requested to return any gardening equipment they have borrowed to the storage shed prior to departure.',
    'Please return tools to the shed before you leave.',
    'add that the key is at the cafe',
    'Please return tools to the shed before you leave. Ask at the café for the key.'),
  question('Photo captions',
    'I’m scanning my dad’s slides. what should I put in the filenames?',
    'Start with the date, then a short place or event name and a frame number. Keep the frame number even when two photos look identical.',
    'I only know the year for most of them',
    'Use the year on its own, like 1978_Goa_014.tif. For undated slides, try undated_box03_014.tif so you can still find the original.'),
  question('School play',
    'Need a prop train window for a school play. We’ve got two sheets of cardboard and some paint.',
    'Cut a rounded rectangle out of the first sheet. Paint the other sheet as a landscape and slide it behind the opening to make the train look like it’s moving.',
    'how do we get it to last a whole minute?',
    'Paint a night sky and keep it still. Have someone pass paper silhouettes of trees and houses across the window every few seconds. You can reuse them in a different order.'),
  question('Potluck portions',
    '12 people for lunch, 3 bringing food. How much pasta salad should I make?',
    'If it’s a side, I’d start with about 600 g of dry pasta. What else is coming?',
    'two big pizzas, fruit, and someone just offered focaccia',
    'I’d go with a 500 g pack. With pizza and focaccia on the table, that leaves room for vegetables, dressing and a few second helpings.'),
  question('Museum visit',
    'I have 45 minutes in a museum with a six year old who only cares about boats',
    'Head for the ship models first. Give them a job, like spotting a lifeboat or counting the masts. Save ten minutes at the end to draw a favourite.',
    'the models gallery is closed 😭',
    'Try a boat hunt in the paintings. Harbour scenes are a good bet. Ask which boat they’d take home and what they’d pack for the trip.'),
  question('Library rota',
    'Can you split a 9am to 2pm library shift evenly between Noor, Emma and me?',
    'That’s 100 minutes each. Noor can cover 9:00–10:40, Emma 10:40–12:20, and you 12:20–2:00.',
    'Emma needs to leave at 11',
    'Swap the first two shifts. Emma takes 9:00–10:40, Noor takes 10:40–12:20, and you keep 12:20–2:00.'),
];
