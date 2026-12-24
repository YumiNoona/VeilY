const femaleNames = new Set([
  "sarah", "emma", "priya", "kavya", "neha", "ananya", "riya", "shreya", "olivia",
  "sophia", "ava", "mia", "zoe", "lily", "chloe", "emily", "elena", "luna",
  "diya", "amara", "fatima", "yasmin", "aisha", "jasmine", "rose", "grace",
  "hannah", "isabella", "charlotte", "amelia", "harper", "evelyn", "abigail",
  "ella", "scarlett", "victoria", "madison", "aria", "penelope", "layla",
  "riley", "nora", "ellie", "hazel", "violet", "aurora", "savannah", "audrey",
  "brooklyn", "bella", "claire", "skylar", "lucy", "anna", "samantha", "caroline",
  "maya", "katherine", "alice", "julia", "sadie", "eva", "jessica", "rachel",
  "natasha", "tanya", "meera", "divya", "sonia", "lisa", "diana", "clara",
  "sofia", "mom", "mira", "leena", "saanvi", "tara"
]);

const namedAvatars: Record<string, string> = {
  "maya chen": "/avatars/maya-chen.webp",
  "daniel kim": "/avatars/daniel-kim.webp",
  "sofia martinez": "/avatars/sofia-martinez.webp",
  "liam carter": "/avatars/liam-carter.webp",
  "rohan mehta": "/avatars/indian/indian-01.webp",
  "priya sharma": "/avatars/indian/indian-02.webp",
  "aarav patel": "/avatars/indian/indian-03.webp",
  "ananya rao": "/avatars/indian/indian-04.webp",
  "meera iyer": "/avatars/indian/indian-05.webp",
  "kabir singh": "/avatars/indian/indian-06.webp",
  "kavya nair": "/avatars/indian/indian-07.webp",
  "vikram sethi": "/avatars/indian/indian-08.webp",
  "rahul verma": "/avatars/indian/indian-09.webp",
  "tara desai": "/avatars/indian/indian-10.webp",
  "aditya bose": "/avatars/indian/indian-11.webp",
  "neha joshi": "/avatars/indian/indian-12.webp",
  "diya shah": "/avatars/indian/indian-13.webp",
  "nikhil jain": "/avatars/indian/indian-14.webp",
  "saanvi gupta": "/avatars/indian/indian-15.webp",
  "ishaan malhotra": "/avatars/indian/indian-16.webp",
  "mom": "/avatars/indian/indian-13.webp",
  "dad": "/avatars/indian/indian-09.webp",
  "arjun kapoor": "/avatars/indian/indian-08.webp",
  "leena menon": "/avatars/indian/indian-05.webp",
  "riya kulkarni": "/avatars/indian/indian-10.webp",
  "dev khanna": "/avatars/indian/indian-03.webp",
};

const indianMaleAvatars = [
  "/avatars/indian/indian-01.webp",
  "/avatars/indian/indian-03.webp",
  "/avatars/indian/indian-06.webp",
  "/avatars/indian/indian-08.webp",
  "/avatars/indian/indian-09.webp",
  "/avatars/indian/indian-11.webp",
  "/avatars/indian/indian-14.webp",
  "/avatars/indian/indian-16.webp",
];

const indianFemaleAvatars = [
  "/avatars/indian/indian-02.webp",
  "/avatars/indian/indian-04.webp",
  "/avatars/indian/indian-05.webp",
  "/avatars/indian/indian-07.webp",
  "/avatars/indian/indian-10.webp",
  "/avatars/indian/indian-12.webp",
  "/avatars/indian/indian-13.webp",
  "/avatars/indian/indian-15.webp",
];

const maleAvatars = [
  ...indianMaleAvatars,
  "/avatars/daniel-kim.webp",
  "/avatars/liam-carter.webp",
];

const femaleAvatars = [
  ...indianFemaleAvatars,
  "/avatars/maya-chen.webp",
  "/avatars/sofia-martinez.webp",
];

function hashCode(s: string): number {
  let hash = 0;
  for (let i = 0; i < s.length; i++) {
    hash = ((hash << 5) - hash) + s.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function getAvatarUrl(name: string): string {
  const normalizedName = name.trim().toLowerCase();
  if (namedAvatars[normalizedName]) return namedAvatars[normalizedName];

  const firstName = name.split(" ")[0].toLowerCase();
  const isFemale = femaleNames.has(firstName);
  const pool = isFemale ? femaleAvatars : maleAvatars;
  return pool[hashCode(name) % pool.length];
}
