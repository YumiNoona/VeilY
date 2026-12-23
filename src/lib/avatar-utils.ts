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
  "maya chen": "/avatars/maya-chen.png",
  "daniel kim": "/avatars/daniel-kim.png",
  "sofia martinez": "/avatars/sofia-martinez.png",
  "liam carter": "/avatars/liam-carter.png",
  "rohan mehta": "/avatars/indian/indian-01.png",
  "priya sharma": "/avatars/indian/indian-02.png",
  "aarav patel": "/avatars/indian/indian-03.png",
  "ananya rao": "/avatars/indian/indian-04.png",
  "meera iyer": "/avatars/indian/indian-05.png",
  "kabir singh": "/avatars/indian/indian-06.png",
  "kavya nair": "/avatars/indian/indian-07.png",
  "vikram sethi": "/avatars/indian/indian-08.png",
  "rahul verma": "/avatars/indian/indian-09.png",
  "tara desai": "/avatars/indian/indian-10.png",
  "aditya bose": "/avatars/indian/indian-11.png",
  "neha joshi": "/avatars/indian/indian-12.png",
  "diya shah": "/avatars/indian/indian-13.png",
  "nikhil jain": "/avatars/indian/indian-14.png",
  "saanvi gupta": "/avatars/indian/indian-15.png",
  "ishaan malhotra": "/avatars/indian/indian-16.png",
  "mom": "/avatars/indian/indian-13.png",
  "dad": "/avatars/indian/indian-09.png",
  "arjun kapoor": "/avatars/indian/indian-08.png",
  "leena menon": "/avatars/indian/indian-05.png",
  "riya kulkarni": "/avatars/indian/indian-10.png",
  "dev khanna": "/avatars/indian/indian-03.png",
};

const indianMaleAvatars = [
  "/avatars/indian/indian-01.png",
  "/avatars/indian/indian-03.png",
  "/avatars/indian/indian-06.png",
  "/avatars/indian/indian-08.png",
  "/avatars/indian/indian-09.png",
  "/avatars/indian/indian-11.png",
  "/avatars/indian/indian-14.png",
  "/avatars/indian/indian-16.png",
];

const indianFemaleAvatars = [
  "/avatars/indian/indian-02.png",
  "/avatars/indian/indian-04.png",
  "/avatars/indian/indian-05.png",
  "/avatars/indian/indian-07.png",
  "/avatars/indian/indian-10.png",
  "/avatars/indian/indian-12.png",
  "/avatars/indian/indian-13.png",
  "/avatars/indian/indian-15.png",
];

const maleAvatars = [
  ...indianMaleAvatars,
  "/avatars/daniel-kim.png",
  "/avatars/liam-carter.png",
];

const femaleAvatars = [
  ...indianFemaleAvatars,
  "/avatars/maya-chen.png",
  "/avatars/sofia-martinez.png",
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
