export const EXAMPLE_ACCOUNT_ID = 211776018;
export const EXAMPLE_MATCH_ID = 84370341;

export const imagePool = [
  "/images/stitch-image-1.png",
  "/images/stitch-image-2.png",
  "/images/stitch-image-3.png",
  "/images/stitch-image-4.png",
  "/images/stitch-image-5.png",
  "/images/stitch-image-6.png",
  "/images/stitch-image-7.png",
  "/images/stitch-image-8.png",
];

export const fallbackProfile = {
  account_id: EXAMPLE_ACCOUNT_ID,
  display_name: "Shroud",
  avatar_url: imagePool[0],
  raw: { persona_name: "Shroud", country: "CA" },
};

export const fallbackRank = {
  account_id: EXAMPLE_ACCOUNT_ID,
  mmr: { mmr: 3450, rank: "Eternal", badge_level: "II", leaderboard_rank: 128 },
  rank_predict: { current_rank: "Eternal II", next_rank: "Eternal III", confidence: 0.82 },
};

export const fallbackHeroStats = [
  { hero_id: 1, hero_name: "Vindicta", matches: 120, wins: 77, losses: 43, kda: 4.7, avg_kills: 14.2, avg_deaths: 3.1, avg_assists: 8.8 },
  { hero_id: 2, hero_name: "Seven", matches: 95, wins: 57, losses: 38, kda: 3.4, avg_kills: 11.9, avg_deaths: 4.4, avg_assists: 7.5 },
  { hero_id: 3, hero_name: "Warden", matches: 82, wins: 50, losses: 32, kda: 3.8, avg_kills: 10.1, avg_deaths: 3.7, avg_assists: 9.2 },
  { hero_id: 4, hero_name: "Infernus", matches: 64, wins: 39, losses: 25, kda: 3.1, avg_kills: 12.4, avg_deaths: 5.1, avg_assists: 6.7 },
];

export const fallbackMatches = [
  { account_id: EXAMPLE_ACCOUNT_ID, match_id: EXAMPLE_MATCH_ID, hero_id: 1, result: "win", started_at: "2026-05-24T19:10:00Z", summary: { hero_name: "Vindicta", kills: 18, deaths: 3, assists: 11, duration_s: 2140, net_worth: 52300 } },
  { account_id: EXAMPLE_ACCOUNT_ID, match_id: 84370112, hero_id: 2, result: "loss", started_at: "2026-05-24T16:42:00Z", summary: { hero_name: "Seven", kills: 9, deaths: 6, assists: 14, duration_s: 1882, net_worth: 40100 } },
  { account_id: EXAMPLE_ACCOUNT_ID, match_id: 84369044, hero_id: 3, result: "win", started_at: "2026-05-23T22:11:00Z", summary: { hero_name: "Warden", kills: 12, deaths: 2, assists: 19, duration_s: 2324, net_worth: 48750 } },
  { account_id: EXAMPLE_ACCOUNT_ID, match_id: 84361102, hero_id: 1, result: "win", started_at: "2026-05-23T18:33:00Z", summary: { hero_name: "Vindicta", kills: 21, deaths: 4, assists: 7, duration_s: 2014, net_worth: 55220 } },
  { account_id: EXAMPLE_ACCOUNT_ID, match_id: 84360291, hero_id: 4, result: "loss", started_at: "2026-05-22T21:03:00Z", summary: { hero_name: "Infernus", kills: 8, deaths: 7, assists: 13, duration_s: 1970, net_worth: 39220 } },
];

export const fallbackMmrHistory = {
  account_id: EXAMPLE_ACCOUNT_ID,
  history: [
    { date: "2026-04-25", mmr: 3280 },
    { date: "2026-05-01", mmr: 3335 },
    { date: "2026-05-07", mmr: 3310 },
    { date: "2026-05-13", mmr: 3390 },
    { date: "2026-05-19", mmr: 3435 },
    { date: "2026-05-24", mmr: 3450 },
  ],
};

export const fallbackAssets = {
  heroes: fallbackHeroStats.map((hero, index) => ({
    id: hero.hero_id,
    name: hero.hero_name,
    image: imagePool[index % imagePool.length],
    role: ["Precision", "Burst", "Control", "Tempo"][index % 4],
  })),
  items: [
    { id: "high-velocity-mag", name: "High-Velocity Mag", tier: "Weapon", cost: 500, stat: "+14% Bullet Velocity" },
    { id: "extra-stamina", name: "Extra Stamina", tier: "Vitality", cost: 500, stat: "+1 Stamina" },
    { id: "superior-cooldown", name: "Superior Cooldown", tier: "Spirit", cost: 3000, stat: "-32% Cooldown" },
    { id: "glass-cannon", name: "Glass Cannon", tier: "Weapon", cost: 6200, stat: "+70% Weapon Damage" },
  ],
  ranks: [
    { id: "oracle", name: "Oracle", range: "2600-2999" },
    { id: "phantom", name: "Phantom", range: "3000-3399" },
    { id: "eternal", name: "Eternal", range: "3400+" },
  ],
};
