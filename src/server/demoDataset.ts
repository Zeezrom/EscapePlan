export type DemoTribe = {
  id: string;
  name: string;
  description: string;
  leaderHandle: string;
  styleKey: import("./tribeStyle").TribeStyleKey;
};

export type DemoChannel = {
  id: string;
  name: string;
  scope: "village" | "tribe";
  tribeId?: string;
  blurb?: string;
};

export type DemoBulletin = {
  id: string;
  title: string;
  body: string;
  pinned: boolean;
  priority: "LOW" | "NORMAL" | "HIGH";
  createdAt: string;
  expiresAt?: string | null;
};

export type DemoListing = {
  id: string;
  title: string;
  description: string;
  category: string;
  tradeType: "BARTER" | "TOKEN" | "MIXED";
  condition: "NEW" | "LIKE_NEW" | "GOOD" | "FAIR" | "POOR";
  locationText?: string;
  radiusKmBucket?: number;
  createdAt: string;
};

export type DemoProposal = {
  id: string;
  type: "POLICY_CHANGE" | "ELECTION" | "BUDGET_RESOURCE" | "OTHER";
  title: string;
  body: string;
  status: "OPEN" | "DRAFT" | "CLOSED" | "ENACTED" | "REJECTED";
  scope: "VILLAGE_MEMBERS" | "TRIBE_MEMBERS";
  quorumCount: number;
  closeAt: string;
  createdAt: string;
};

export type DemoDataset = {
  village: {
    name: string;
    slug: string;
    tagline: string;
    leaderHandle: string;
  };
  tribes: DemoTribe[];
  channels: DemoChannel[];
  bulletins: DemoBulletin[];
  listings: DemoListing[];
  proposals: DemoProposal[];
};

export function getDemoDataset(): DemoDataset {
  const now = Date.now();
  const day = 1000 * 60 * 60 * 24;
  const iso = (ms: number) => new Date(ms).toISOString();

  return {
    village: {
      name: "Demo Village",
      slug: "demo-village",
      tagline: "Mutual aid, trade, and governance — invite-only.",
      leaderHandle: "warden",
    },
    tribes: [
      {
        id: "demo-tribe",
        name: "The Salvagers",
        description:
          "Resourceful builders and fixers. Focused on repair, reuse, and resilience.",
        leaderHandle: "chief",
        styleKey: "steel_blue",
      },
      {
        id: "demo-tribe-2",
        name: "The Growers",
        description:
          "Gardeners, cooks, and organizers. Focused on food security and care.",
        leaderHandle: "chief",
        styleKey: "neon_green",
      },
    ],
    channels: [
      {
        id: "demo-channel-general",
        name: "general",
        scope: "village",
        blurb: "Village-wide chat. Keep it respectful and lawful.",
      },
      {
        id: "demo-channel-requests",
        name: "requests",
        scope: "village",
        blurb: "Ask for help, tools, rides, supplies — mutual aid first.",
      },
      {
        id: "demo-channel-tribe",
        name: "tribe-chat",
        scope: "tribe",
        tribeId: "demo-tribe",
        blurb: "Tribe coordination and project updates.",
      },
    ],
    bulletins: [
      {
        id: "demo-bulletin-welcome",
        title: "Welcome to EscapePlan (Demo)",
        body: "This is a demo dataset while DB/Docker is blocked. No violence, harassment, illegal items, or doxxing. Keep location info approximate.",
        pinned: true,
        priority: "HIGH",
        createdAt: iso(now - day * 2),
        expiresAt: null,
      },
      {
        id: "demo-bulletin-market",
        title: "Marketplace rules: safe + legal only",
        body: "No weapons, illegal goods, stolen items, or harassment. Listings must use approximate location (city/region only).",
        pinned: false,
        priority: "NORMAL",
        createdAt: iso(now - day),
        expiresAt: null,
      },
    ],
    listings: [
      {
        id: "demo-listing-tomatoes",
        title: "Extra garden tomatoes",
        description:
          "Looking to trade for eggs or bread. Please keep messages friendly. Approx location: Demo City.",
        category: "Food",
        tradeType: "BARTER",
        condition: "GOOD",
        locationText: "Demo City",
        radiusKmBucket: 10,
        createdAt: iso(now - 1000 * 60 * 60 * 6),
      },
      {
        id: "demo-listing-tools",
        title: "Tool swap: wrench set",
        description:
          "Barter preferred. Also open to partial token payment. Pickup area: Demo City.",
        category: "Tools",
        tradeType: "MIXED",
        condition: "GOOD",
        locationText: "Demo City",
        radiusKmBucket: 10,
        createdAt: iso(now - 1000 * 60 * 60 * 20),
      },
    ],
    proposals: [
      {
        id: "demo-proposal-market-rules",
        type: "POLICY_CHANGE",
        title: "Adopt marketplace safety rules (MVP)",
        body: "No weapons, illegal goods, harassment, or doxxing. Keep listings family-friendly and lawful.",
        status: "OPEN",
        scope: "VILLAGE_MEMBERS",
        quorumCount: 3,
        closeAt: iso(now + day * 5),
        createdAt: iso(now - day * 1),
      },
      {
        id: "demo-proposal-requests",
        type: "OTHER",
        title: "Create a ‘requests’ channel for mutual aid",
        body: "Village-wide channel focused on needs, offers of help, and coordination. Moderation rules apply.",
        status: "OPEN",
        scope: "VILLAGE_MEMBERS",
        quorumCount: 3,
        closeAt: iso(now + day * 3),
        createdAt: iso(now - 1000 * 60 * 60 * 12),
      },
    ],
  };
}

