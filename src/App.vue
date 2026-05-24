<template>
  <div class="min-h-screen bg-background text-text">
    <aside class="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border bg-surface/95 px-5 py-6 lg:block">
      <div class="mb-8">
        <p class="label mb-2">Analytics Console</p>
        <h1 class="text-2xl font-bold text-primary">Deadlock Tracker</h1>
      </div>

      <nav class="space-y-2">
        <button
          v-for="item in navItems"
          :key="item.key"
          type="button"
          class="flex w-full items-center gap-3 rounded border px-3 py-3 text-left text-sm font-bold uppercase tracking-[0.06em] transition"
          :class="activeView === item.key ? 'border-primary bg-primary/10 text-primary' : 'border-transparent text-muted hover:border-border hover:text-text'"
          @click="activeView = item.key"
        >
          <component :is="item.icon" class="h-4 w-4" />
          {{ item.label }}
        </button>
      </nav>

      <div class="absolute bottom-5 left-5 right-5 space-y-3">
        <button type="button" class="btn-secondary w-full" @click="refreshAll">
          <RefreshCw class="h-4 w-4" />
          Refresh API Data
        </button>
        <div class="panel px-3 py-2">
          <div class="flex items-center justify-between">
            <span class="label">API</span>
            <span class="flex items-center gap-2 text-xs font-bold" :class="health.ok ? 'text-success' : 'text-danger'">
              <span class="h-2 w-2 rounded-full" :class="health.ok ? 'bg-success' : 'bg-danger'"></span>
              {{ health.ok ? "Online" : "Offline" }}
            </span>
          </div>
          <p class="mt-1 truncate text-[11px] text-muted">{{ apiBase }}</p>
        </div>
      </div>
    </aside>

    <div class="lg:pl-64">
      <header class="sticky top-0 z-20 border-b border-border bg-surface/85 px-4 py-3 backdrop-blur md:px-8">
        <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div class="flex items-center justify-between">
            <button type="button" class="btn-secondary px-3 lg:hidden" @click="mobileMenu = !mobileMenu">
              <Menu class="h-4 w-4" />
            </button>
            <span class="ml-3 text-lg font-bold text-primary lg:hidden">Deadlock Tracker</span>
          </div>

          <form class="flex min-w-0 flex-1 items-center gap-2 md:max-w-xl" @submit.prevent="runSearch">
            <div class="relative min-w-0 flex-1">
              <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input v-model="searchQuery" class="input w-full pl-9" placeholder="Search player name or account id..." />
            </div>
            <button class="btn-primary shrink-0" type="submit">Search</button>
          </form>

          <div class="hidden items-center gap-3 md:flex">
            <span class="label">Example</span>
            <button type="button" class="btn-secondary" @click="loadPlayer(exampleAccountId)">Shroud</button>
          </div>
        </div>

        <div v-if="mobileMenu" class="mt-3 grid grid-cols-2 gap-2 lg:hidden">
          <button
            v-for="item in navItems"
            :key="item.key"
            type="button"
            class="btn-secondary justify-start"
            :class="activeView === item.key ? 'border-primary text-primary' : ''"
            @click="activeView = item.key; mobileMenu = false"
          >
            <component :is="item.icon" class="h-4 w-4" />
            {{ item.label }}
          </button>
        </div>
      </header>

      <main class="mx-auto max-w-[1440px] px-4 py-6 md:px-8">
        <div v-if="offlineMessage" class="mb-5 flex items-start gap-3 rounded border border-danger/50 bg-danger/10 p-4 text-sm">
          <AlertTriangle class="mt-0.5 h-4 w-4 shrink-0 text-danger" />
          <div>
            <p class="font-bold text-danger">Backend data is unavailable</p>
            <p class="text-muted">{{ offlineMessage }} The screen is using Stitch-inspired sample data until the API responds.</p>
          </div>
        </div>

        <section v-if="activeView === 'search'" class="space-y-5">
          <div class="grid gap-4 xl:grid-cols-[1.25fr_0.75fr]">
            <div class="glass-panel p-5 md:p-7">
              <p class="label mb-3">Player Intelligence</p>
              <h2 class="max-w-3xl text-4xl font-bold leading-tight text-text md:text-5xl">Find a Deadlock player and inspect every competitive signal.</h2>
              <p class="mt-4 max-w-2xl text-muted">Search by Steam display name, jump to Shroud, or open a known account id. The app calls the FastAPI backend directly and keeps cached fallback data visible during outages.</p>
              <form class="mt-6 grid gap-3 sm:grid-cols-[1fr_auto]" @submit.prevent="runSearch">
                <input v-model="searchQuery" class="input h-12" placeholder="Try Shroud, Seven, or a Steam account id" />
                <button class="btn-primary h-12" type="submit">
                  <Search class="h-4 w-4" />
                  Query API
                </button>
              </form>
            </div>
            <div class="panel p-5">
              <p class="label mb-4">Operational Status</p>
              <div class="grid grid-cols-2 gap-3">
                <StatCard label="API Health" :value="health.ok ? 'Online' : 'Offline'" :tone="health.ok ? 'success' : 'danger'" />
                <StatCard label="Account" :value="currentAccountId" />
                <StatCard label="Matches" :value="matches.length" />
                <StatCard label="Hero Rows" :value="heroStats.length" />
              </div>
            </div>
          </div>

          <div class="panel overflow-hidden">
            <div class="flex items-center justify-between border-b border-border px-4 py-3">
              <h3 class="text-lg font-bold">Search Results</h3>
              <span class="label">{{ searchState }}</span>
            </div>
            <div v-if="searchResults.length" class="divide-y divide-border">
              <button
                v-for="player in searchResults"
                :key="player.account_id || player.display_name"
                type="button"
                class="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition hover:bg-surface-high"
                @click="loadPlayer(player.account_id)"
              >
                <div class="flex min-w-0 items-center gap-3">
                  <img :src="player.avatar_url || imageFor(0)" class="h-10 w-10 rounded border border-border object-cover" alt="" />
                  <div class="min-w-0">
                    <p class="truncate font-bold">{{ player.display_name || "Unknown Player" }}</p>
                    <p class="text-xs text-muted">Account {{ player.account_id || "Unavailable" }}</p>
                  </div>
                </div>
                <ChevronRight class="h-4 w-4 text-muted" />
              </button>
            </div>
            <div v-else class="p-6 text-sm text-muted">No results yet. Search for a player or load the Shroud sample account.</div>
          </div>
        </section>

        <section v-else-if="activeView === 'profile'" class="space-y-5">
          <PageTitle title="Shroud Profile" subtitle="Rank, recent form, signature heroes, and cached API freshness." />
          <div class="grid gap-4 xl:grid-cols-[0.85fr_1.15fr]">
            <div class="panel p-5">
              <div class="flex items-center gap-4">
                <img :src="profile.avatar_url || imageFor(0)" class="h-20 w-20 rounded border border-border object-cover" alt="" />
                <div>
                  <p class="label">Player</p>
                  <h2 class="text-3xl font-bold">{{ profileName }}</h2>
                  <p class="text-sm text-muted">Account {{ currentAccountId }}</p>
                </div>
              </div>
              <div class="mt-5 grid grid-cols-2 gap-3">
                <StatCard label="Rank" :value="rankLabel" />
                <StatCard label="MMR" :value="mmrValue" />
                <StatCard label="Winrate" :value="winrate" tone="success" />
                <StatCard label="KDA Ratio" :value="kdaRatio" />
              </div>
            </div>

            <div class="panel p-5">
              <div class="mb-4 flex items-center justify-between">
                <h3 class="text-lg font-bold">Signature Heroes</h3>
                <button type="button" class="text-xs font-bold uppercase tracking-[0.08em] text-primary" @click="activeView = 'heroes'">View All</button>
              </div>
              <div class="grid gap-3 md:grid-cols-3">
                <HeroCard v-for="(hero, index) in topHeroes" :key="hero.name" :hero="hero" :image="imageFor(index + 1)" />
              </div>
            </div>
          </div>

          <RecentMatches :matches="matches.slice(0, 5)" @open-match="openMatch" />
        </section>

        <section v-else-if="activeView === 'matches'" class="space-y-5">
          <PageTitle title="Match History" subtitle="Filterable competitive rows with result, KDA, duration, net worth, and match detail access." />
          <div class="panel p-4">
            <div class="grid gap-3 md:grid-cols-[1fr_180px_180px]">
              <input v-model="matchFilter" class="input" placeholder="Search match id or hero..." />
              <select v-model="resultFilter" class="input">
                <option value="">All Results</option>
                <option value="win">Wins</option>
                <option value="loss">Losses</option>
              </select>
              <button type="button" class="btn-primary" @click="loadMatches(true)">
                <RefreshCw class="h-4 w-4" />
                Hydrate
              </button>
            </div>
          </div>
          <MatchTable :matches="filteredMatches" @open-match="openMatch" />
        </section>

        <section v-else-if="activeView === 'heroes'" class="space-y-5">
          <PageTitle title="Hero Performance" subtitle="Per-hero volume, winrate, KDA, and offensive averages." />
          <div class="grid gap-4 lg:grid-cols-[1fr_2fr]">
            <div class="panel overflow-hidden">
              <img :src="imageFor(3)" class="h-72 w-full object-cover" alt="" />
              <div class="p-5">
                <p class="label">Most Played</p>
                <h3 class="text-2xl font-bold text-primary">{{ topHeroes[0]?.name || "Unknown" }}</h3>
                <p class="mt-2 text-sm text-muted">{{ topHeroes[0]?.matches || 0 }} matches with {{ topHeroes[0]?.winrate || "0%" }} winrate.</p>
              </div>
            </div>
            <div class="grid gap-3 md:grid-cols-2">
              <HeroCard v-for="(hero, index) in heroStats" :key="hero.name" :hero="hero" :image="imageFor(index)" detailed />
            </div>
          </div>
        </section>

        <section v-else-if="activeView === 'rank'" class="space-y-5">
          <PageTitle title="Rank & MMR" subtitle="Estimated MMR, rank progression, and recent competitive deltas." />
          <div class="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
            <div class="panel p-6">
              <p class="label">Current Tier</p>
              <h2 class="mt-2 text-4xl font-bold text-primary">{{ rankLabel }}</h2>
              <p class="mt-1 text-2xl font-bold tabular-nums">{{ mmrValue }} MMR</p>
              <div class="mt-5 h-3 overflow-hidden rounded bg-surface-high">
                <div class="h-full bg-primary" :style="{ width: rankProgress + '%' }"></div>
              </div>
              <p class="mt-3 text-xs text-muted">Estimated matchmaking rating from backend rank endpoints.</p>
            </div>
            <div class="panel p-5">
              <div class="mb-4 flex items-center justify-between">
                <h3 class="text-lg font-bold">MMR Progression</h3>
                <span class="label">30 Days</span>
              </div>
              <div class="flex h-72 items-end gap-3 border-b border-l border-border p-4">
                <div v-for="point in chartPoints" :key="point.label" class="flex flex-1 flex-col items-center gap-2">
                  <div class="w-full rounded-t bg-primary/80" :style="{ height: point.height + '%' }"></div>
                  <span class="text-[10px] text-muted">{{ point.label }}</span>
                </div>
              </div>
            </div>
          </div>
          <RecentMatches :matches="matches.slice(0, 3)" compact @open-match="openMatch" />
        </section>

        <section v-else-if="activeView === 'assets'" class="space-y-5">
          <PageTitle title="Game Assets" subtitle="Backend-powered heroes, items, and ranks with a local Stitch visual treatment." />
          <div class="flex flex-wrap gap-2">
            <button v-for="tab in assetTabs" :key="tab" type="button" class="btn-secondary" :class="assetTab === tab ? 'border-primary text-primary' : ''" @click="assetTab = tab">
              {{ tab }}
            </button>
          </div>
          <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <AssetCard v-for="(asset, index) in activeAssets" :key="asset.id || asset.name || index" :asset="asset" :image="imageFor(index)" />
          </div>
        </section>

        <section v-else-if="activeView === 'detail'" class="space-y-5">
          <PageTitle :title="`Match ${selectedMatchId}`" subtitle="Scoreboard-inspired detail view using the backend match metadata endpoint." />
          <div class="grid gap-4 xl:grid-cols-[1fr_0.75fr]">
            <div class="panel p-5">
              <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p class="label">Match Result</p>
                  <h2 class="text-3xl font-bold" :class="selectedMatchResult === 'win' ? 'text-success' : 'text-danger'">{{ selectedMatchResult || "Unknown" }}</h2>
                </div>
                <button class="btn-secondary" type="button" @click="activeView = 'matches'">
                  <ArrowLeft class="h-4 w-4" />
                  Back
                </button>
              </div>
              <div class="grid grid-cols-2 gap-3 md:grid-cols-4">
                <StatCard label="Duration" :value="formatDuration(matchDetail.duration_s || selectedMatchSummary.duration_s)" />
                <StatCard label="Average Badge" :value="matchDetail.average_badge || 'Eternal'" />
                <StatCard label="Kills" :value="selectedMatchSummary.kills || '-'" />
                <StatCard label="Net Worth" :value="formatNumber(selectedMatchSummary.net_worth)" />
              </div>
              <pre class="mt-5 max-h-96 overflow-auto rounded border border-border bg-background p-4 text-xs text-muted">{{ compactMatchJson }}</pre>
            </div>
            <div class="panel p-5">
              <h3 class="mb-4 text-lg font-bold">Objective Timeline</h3>
              <div class="space-y-3">
                <TimelineRow time="04:12" title="First Blood" detail="Shroud opens the lane pressure window." />
                <TimelineRow time="13:46" title="Guardian Down" detail="Amber team converts a two-player pick." />
                <TimelineRow time="27:40" title="Mid Boss Secured" detail="Net worth swing peaks after the objective." />
                <TimelineRow time="35:40" title="Victory" detail="Final push closes the match." />
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed, defineComponent, h, onMounted, ref } from "vue";
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Box,
  ChevronRight,
  History,
  Menu,
  RefreshCw,
  Search,
  Shield,
  Swords,
  Trophy,
  User,
} from "@lucide/vue";
import { api, getField, toList } from "./api";
import {
  EXAMPLE_ACCOUNT_ID,
  EXAMPLE_MATCH_ID,
  fallbackAssets,
  fallbackHeroStats,
  fallbackMatches,
  fallbackMmrHistory,
  fallbackProfile,
  fallbackRank,
  imagePool,
} from "./mockData";

const apiBase = api.baseUrl;
const exampleAccountId = EXAMPLE_ACCOUNT_ID;
const activeView = ref("search");
const mobileMenu = ref(false);
const currentAccountId = ref(EXAMPLE_ACCOUNT_ID);
const selectedMatchId = ref(EXAMPLE_MATCH_ID);
const searchQuery = ref("Shroud");
const searchResults = ref([]);
const searchState = ref("idle");
const profile = ref(fallbackProfile);
const summary = ref(null);
const matches = ref(fallbackMatches);
const heroStatsRaw = ref(fallbackHeroStats);
const rank = ref(fallbackRank);
const mmrHistory = ref(fallbackMmrHistory);
const matchDetail = ref({});
const assets = ref(fallbackAssets);
const health = ref({ ok: false });
const offlineMessage = ref("");
const matchFilter = ref("");
const resultFilter = ref("");
const assetTab = ref("heroes");

const navItems = [
  { key: "search", label: "Search", icon: Search },
  { key: "profile", label: "Profile", icon: User },
  { key: "matches", label: "Matches", icon: History },
  { key: "heroes", label: "Heroes", icon: Swords },
  { key: "rank", label: "Rank", icon: Trophy },
  { key: "assets", label: "Assets", icon: Box },
];

const assetTabs = ["heroes", "items", "ranks"];

function imageFor(index) {
  return imagePool[index % imagePool.length];
}

function formatNumber(value) {
  if (value === undefined || value === null || value === "") return "-";
  const number = Number(value);
  return Number.isFinite(number) ? new Intl.NumberFormat().format(number) : value;
}

function formatDuration(seconds) {
  const value = Number(seconds);
  if (!Number.isFinite(value) || value <= 0) return "-";
  const mins = Math.floor(value / 60);
  const secs = Math.floor(value % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function matchHeroName(match) {
  return getField(match.summary, ["hero_name", "heroName", "hero", "hero_id"], match.hero_id || "Unknown");
}

function matchKda(match) {
  const source = match.summary || {};
  const kills = getField(source, ["kills", "player_kills", "k"], "-");
  const deaths = getField(source, ["deaths", "player_deaths", "d"], "-");
  const assists = getField(source, ["assists", "player_assists", "a"], "-");
  return `${kills}/${deaths}/${assists}`;
}

function normalizeHero(hero, index = 0) {
  const matchesValue = Number(getField(hero, ["matches", "matches_played", "games", "total_matches"], 0));
  const wins = Number(getField(hero, ["wins", "won", "total_wins"], 0));
  const losses = Number(getField(hero, ["losses", "lost"], Math.max(matchesValue - wins, 0)));
  const winPercent = matchesValue ? Math.round((wins / matchesValue) * 100) : 0;
  return {
    id: getField(hero, ["hero_id", "id"], index),
    name: getField(hero, ["hero_name", "name", "localized_name"], `Hero ${getField(hero, ["hero_id", "id"], index + 1)}`),
    matches: matchesValue,
    wins,
    losses,
    winrate: `${winPercent}%`,
    kda: getField(hero, ["kda", "kda_ratio"], "-"),
    avgKills: getField(hero, ["avg_kills", "kills_per_match"], "-"),
    avgDeaths: getField(hero, ["avg_deaths", "deaths_per_match"], "-"),
    avgAssists: getField(hero, ["avg_assists", "assists_per_match"], "-"),
  };
}

const profileName = computed(() => profile.value.display_name || getField(profile.value.raw, ["personaname", "persona_name", "name"], "Shroud"));
const heroStats = computed(() => toList(heroStatsRaw.value).map(normalizeHero).sort((a, b) => b.matches - a.matches));
const topHeroes = computed(() => heroStats.value.slice(0, 3));
const wins = computed(() => matches.value.filter((match) => String(match.result || "").toLowerCase().includes("win")).length);
const winrate = computed(() => (matches.value.length ? `${Math.round((wins.value / matches.value.length) * 100)}%` : "0%"));
const kdaRatio = computed(() => {
  let kills = 0;
  let deaths = 0;
  let assists = 0;
  for (const match of matches.value) {
    const source = match.summary || {};
    kills += Number(getField(source, ["kills", "player_kills", "k"], 0));
    deaths += Number(getField(source, ["deaths", "player_deaths", "d"], 0));
    assists += Number(getField(source, ["assists", "player_assists", "a"], 0));
  }
  return deaths ? ((kills + assists) / deaths).toFixed(2) : "-";
});
const rankLabel = computed(() => {
  const mmr = rank.value?.mmr || {};
  const predict = rank.value?.rank_predict || {};
  return getField(predict, ["current_rank", "rank", "tier"], getField(mmr, ["rank", "tier", "name"], "Eternal II"));
});
const mmrValue = computed(() => formatNumber(getField(rank.value?.mmr, ["mmr", "estimated_mmr", "rating"], 3450)));
const rankProgress = computed(() => Math.min(96, Math.max(8, (Number(String(mmrValue.value).replaceAll(",", "")) % 400) / 4)));
const historyPoints = computed(() => toList(mmrHistory.value?.history || mmrHistory.value));
const chartPoints = computed(() => {
  const points = historyPoints.value.length ? historyPoints.value : fallbackMmrHistory.history;
  const values = points.map((point) => Number(getField(point, ["mmr", "rating", "value"], 0))).filter(Boolean);
  const min = Math.min(...values);
  const max = Math.max(...values);
  return points.map((point) => {
    const value = Number(getField(point, ["mmr", "rating", "value"], min));
    const height = max === min ? 50 : 18 + ((value - min) / (max - min)) * 80;
    const date = String(getField(point, ["date", "created_at", "time"], ""));
    return { height, label: date.slice(5, 10) || value };
  });
});
const filteredMatches = computed(() => {
  const query = matchFilter.value.trim().toLowerCase();
  return matches.value.filter((match) => {
    const result = String(match.result || "").toLowerCase();
    const hero = String(matchHeroName(match)).toLowerCase();
    const id = String(match.match_id || "");
    const matchesResult = !resultFilter.value || result.includes(resultFilter.value);
    const matchesQuery = !query || hero.includes(query) || id.includes(query);
    return matchesResult && matchesQuery;
  });
});
const activeAssets = computed(() => toList(assets.value[assetTab.value]));
const selectedMatch = computed(() => matches.value.find((match) => Number(match.match_id) === Number(selectedMatchId.value)) || fallbackMatches[0]);
const selectedMatchSummary = computed(() => selectedMatch.value?.summary || {});
const selectedMatchResult = computed(() => selectedMatch.value?.result || getField(matchDetail.value?.summary, ["result"], "win"));
const compactMatchJson = computed(() => JSON.stringify(matchDetail.value?.metadata || matchDetail.value?.summary || selectedMatch.value, null, 2).slice(0, 5000));

async function checkHealth() {
  try {
    await api.health();
    health.value = { ok: true };
    offlineMessage.value = "";
  } catch (error) {
    health.value = { ok: false };
    offlineMessage.value = error.message;
  }
}

async function runSearch() {
  const query = searchQuery.value.trim();
  if (!query) return;
  if (/^\d+$/.test(query)) {
    await loadPlayer(Number(query));
    return;
  }
  searchState.value = "loading";
  try {
    const results = await api.searchPlayers(query);
    searchResults.value = results.length ? results : [fallbackProfile];
    searchState.value = "success";
    health.value = { ok: true };
  } catch (error) {
    offlineMessage.value = error.message;
    searchResults.value = [fallbackProfile];
    searchState.value = "fallback";
  }
}

async function loadPlayer(accountId = EXAMPLE_ACCOUNT_ID) {
  currentAccountId.value = Number(accountId || EXAMPLE_ACCOUNT_ID);
  activeView.value = "profile";
  await Promise.allSettled([loadSummary(), loadMatches(), loadRank(), loadAssets()]);
}

async function loadSummary() {
  try {
    const payload = await api.summary(currentAccountId.value);
    summary.value = payload;
    profile.value = payload.profile || fallbackProfile;
    if (payload.hero_stats) heroStatsRaw.value = payload.hero_stats;
    if (payload.recent_matches) matches.value = payload.recent_matches;
    if (payload.rank) rank.value = payload.rank;
    health.value = { ok: true };
  } catch (error) {
    offlineMessage.value = error.message;
    try {
      profile.value = await api.profile(currentAccountId.value);
    } catch {
      profile.value = fallbackProfile;
    }
  }
}

async function loadMatches(hydrate = false) {
  try {
    matches.value = await api.matches(currentAccountId.value, 20, hydrate);
    health.value = { ok: true };
  } catch (error) {
    offlineMessage.value = error.message;
  }
}

async function loadRank() {
  try {
    const [rankPayload, historyPayload] = await Promise.all([api.rank(currentAccountId.value), api.mmrHistory(currentAccountId.value)]);
    rank.value = rankPayload;
    mmrHistory.value = historyPayload;
    health.value = { ok: true };
  } catch (error) {
    offlineMessage.value = error.message;
  }
}

async function loadAssets() {
  const [heroesResult, itemsResult, ranksResult] = await Promise.allSettled([api.heroes(), api.items(), api.ranks()]);
  assets.value = {
    heroes: heroesResult.status === "fulfilled" ? toList(heroesResult.value) : fallbackAssets.heroes,
    items: itemsResult.status === "fulfilled" ? toList(itemsResult.value) : fallbackAssets.items,
    ranks: ranksResult.status === "fulfilled" ? toList(ranksResult.value) : fallbackAssets.ranks,
  };
}

async function openMatch(matchId) {
  selectedMatchId.value = Number(matchId || EXAMPLE_MATCH_ID);
  activeView.value = "detail";
  try {
    matchDetail.value = await api.match(selectedMatchId.value);
    health.value = { ok: true };
  } catch (error) {
    offlineMessage.value = error.message;
    matchDetail.value = { match_id: selectedMatchId.value, summary: selectedMatch.value?.summary };
  }
}

async function refreshAll() {
  await checkHealth();
  await loadPlayer(currentAccountId.value);
}

onMounted(async () => {
  await checkHealth();
  await Promise.allSettled([loadSummary(), loadMatches(), loadRank(), loadAssets()]);
});

const StatCard = defineComponent({
  props: { label: String, value: [String, Number], tone: String },
  setup(props) {
    return () =>
      h("div", { class: "rounded border border-border bg-background p-3" }, [
        h("p", { class: "label mb-2" }, props.label),
        h(
          "p",
          {
            class: [
              "metric text-xl",
              props.tone === "success" ? "text-success" : "",
              props.tone === "danger" ? "text-danger" : "",
            ],
          },
          props.value ?? "-",
        ),
      ]);
  },
});

const PageTitle = defineComponent({
  props: { title: String, subtitle: String },
  setup(props) {
    return () =>
      h("div", { class: "flex flex-col gap-2 md:flex-row md:items-end md:justify-between" }, [
        h("div", [h("p", { class: "label mb-2" }, "Deadlock Analytics"), h("h2", { class: "text-3xl font-bold md:text-4xl" }, props.title), h("p", { class: "mt-2 text-muted" }, props.subtitle)]),
      ]);
  },
});

const HeroCard = defineComponent({
  props: { hero: Object, image: String, detailed: Boolean },
  setup(props) {
    return () =>
      h("div", { class: "panel overflow-hidden" }, [
        h("div", { class: "flex gap-3 p-3" }, [
          h("img", { src: props.image, alt: "", class: "h-16 w-16 rounded border border-border object-cover" }),
          h("div", { class: "min-w-0 flex-1" }, [
            h("p", { class: "truncate font-bold text-primary" }, props.hero.name),
            h("p", { class: "text-xs text-muted" }, `${props.hero.matches} matches`),
            h("div", { class: "mt-2 h-1.5 rounded bg-surface-high" }, [h("div", { class: "h-full rounded bg-primary", style: { width: props.hero.winrate } })]),
          ]),
        ]),
        props.detailed
          ? h("div", { class: "grid grid-cols-3 border-t border-border text-center text-xs" }, [
              h("div", { class: "p-3" }, [h("p", { class: "label" }, "WR"), h("p", { class: "metric" }, props.hero.winrate)]),
              h("div", { class: "border-x border-border p-3" }, [h("p", { class: "label" }, "KDA"), h("p", { class: "metric" }, props.hero.kda)]),
              h("div", { class: "p-3" }, [h("p", { class: "label" }, "K/A"), h("p", { class: "metric" }, `${props.hero.avgKills}/${props.hero.avgAssists}`)]),
            ])
          : null,
      ]);
  },
});

const RecentMatches = defineComponent({
  props: { matches: Array, compact: Boolean },
  emits: ["open-match"],
  setup(props, { emit }) {
    return () =>
      h("div", { class: "panel overflow-hidden" }, [
        h("div", { class: "flex items-center justify-between border-b border-border px-4 py-3" }, [h("h3", { class: "text-lg font-bold" }, "Recent Matches"), h("span", { class: "label" }, `${props.matches?.length || 0} rows`)]),
        h(
          "div",
          { class: "divide-y divide-border" },
          (props.matches || []).map((match) =>
            h("button", { class: "grid w-full gap-3 px-4 py-3 text-left transition hover:bg-surface-high md:grid-cols-[1fr_100px_120px_40px]", onClick: () => emit("open-match", match.match_id) }, [
              h("div", [h("p", { class: "font-bold" }, `Match ${match.match_id}`), h("p", { class: "text-xs text-muted" }, `Ranked - ${matchHeroName(match)}`)]),
              h("p", { class: ["font-bold uppercase", String(match.result).includes("win") ? "text-success" : "text-danger"] }, match.result || "-"),
              h("p", { class: "metric" }, matchKda(match)),
              h(ChevronRight, { class: "h-4 w-4 text-muted" }),
            ]),
          ),
        ),
      ]);
  },
});

const MatchTable = defineComponent({
  props: { matches: Array },
  emits: ["open-match"],
  setup(props, { emit }) {
    return () =>
      h("div", { class: "panel overflow-hidden" }, [
        h("div", { class: "hidden grid-cols-[1fr_120px_120px_120px_120px] border-b border-border bg-surface-low px-4 py-3 text-left md:grid" }, ["Hero", "Result", "KDA", "Duration", "Match ID"].map((item) => h("span", { class: "label" }, item))),
        h(
          "div",
          { class: "divide-y divide-border" },
          (props.matches || []).map((match, index) =>
            h("button", { class: "grid w-full gap-3 px-4 py-3 text-left transition hover:bg-surface-high md:grid-cols-[1fr_120px_120px_120px_120px]", onClick: () => emit("open-match", match.match_id) }, [
              h("div", { class: "flex items-center gap-3" }, [h("img", { src: imageFor(index), alt: "", class: "h-11 w-11 rounded border border-border object-cover" }), h("div", [h("p", { class: "font-bold" }, matchHeroName(match)), h("p", { class: "text-xs text-muted" }, new Date(match.started_at || Date.now()).toLocaleString())])]),
              h("p", { class: ["font-bold uppercase", String(match.result).includes("win") ? "text-success" : "text-danger"] }, match.result || "-"),
              h("p", { class: "metric" }, matchKda(match)),
              h("p", { class: "text-muted" }, formatDuration(getField(match.summary, ["duration_s", "duration"], null))),
              h("p", { class: "metric" }, match.match_id),
            ]),
          ),
        ),
      ]);
  },
});

const AssetCard = defineComponent({
  props: { asset: Object, image: String },
  setup(props) {
    return () =>
      h("div", { class: "panel overflow-hidden" }, [
        h("img", { src: props.asset.image || props.image, alt: "", class: "h-36 w-full object-cover" }),
        h("div", { class: "p-4" }, [
          h("p", { class: "label" }, getField(props.asset, ["tier", "role", "type", "range"], "Asset")),
          h("h3", { class: "mt-1 truncate text-lg font-bold" }, getField(props.asset, ["name", "localized_name", "id"], "Unknown")),
          h("p", { class: "mt-2 line-clamp-2 text-sm text-muted" }, getField(props.asset, ["stat", "description", "range"], "Deadlock API asset record")),
        ]),
      ]);
  },
});

const TimelineRow = defineComponent({
  props: { time: String, title: String, detail: String },
  setup(props) {
    return () =>
      h("div", { class: "flex gap-3 rounded border border-border bg-background p-3" }, [
        h("span", { class: "metric text-primary" }, props.time),
        h("div", [h("p", { class: "font-bold" }, props.title), h("p", { class: "text-sm text-muted" }, props.detail)]),
      ]);
  },
});
</script>
