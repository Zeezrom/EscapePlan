import {
  PrismaClient,
  ChannelType,
  VillageRole,
  TribeRole,
  ProposalStatus,
  ProposalType,
  ProposalScopeEligibility,
  BulletinPriority,
  ListingCondition,
  ListingTradeType,
} from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const village = await prisma.village.upsert({
    where: { slug: "demo-village" },
    update: {},
    create: {
      name: "Demo Village",
      slug: "demo-village",
      description: "A seeded village for local development and demos.",
    },
  });

  const tribe = await prisma.tribe.upsert({
    where: { id: "demo-tribe" },
    update: {},
    create: {
      id: "demo-tribe",
      villageId: village.id,
      name: "Demo Tribe",
      description: "A seeded tribe for the MVP.",
    },
  });

  const chief = await prisma.user.upsert({
    where: { email: "chief@demo.local" },
    update: { villageId: village.id, handle: "chief" },
    create: {
      email: "chief@demo.local",
      handle: "chief",
      name: "Chief Admin",
      villageId: village.id,
      reputation: 10,
      tags: ["organizer"],
    },
  });

  await prisma.villageMembership.upsert({
    where: { userId: chief.id },
    update: { villageId: village.id, role: VillageRole.CHIEF_ADMIN },
    create: { userId: chief.id, villageId: village.id, role: VillageRole.CHIEF_ADMIN },
  });

  await prisma.tribeMembership.upsert({
    where: { userId: chief.id },
    update: { tribeId: tribe.id, role: TribeRole.LEADER },
    create: { userId: chief.id, tribeId: tribe.id, role: TribeRole.LEADER },
  });

  await prisma.tribe.update({
    where: { id: tribe.id },
    data: { leaderUserId: chief.id },
  });

  const general = await prisma.channel.upsert({
    where: { id: "demo-channel-general" },
    update: {},
    create: {
      id: "demo-channel-general",
      villageId: village.id,
      type: ChannelType.VILLAGE,
      name: "general",
    },
  });

  await prisma.channel.upsert({
    where: { id: "demo-channel-tribe" },
    update: {},
    create: {
      id: "demo-channel-tribe",
      villageId: village.id,
      tribeId: tribe.id,
      type: ChannelType.TRIBE,
      name: "tribe-chat",
    },
  });

  await prisma.message.upsert({
    where: { id: "demo-message-welcome" },
    update: {},
    create: {
      id: "demo-message-welcome",
      villageId: village.id,
      channelId: general.id,
      authorId: chief.id,
      content: "Welcome to the Demo Village. Keep it kind, safe, and legal.",
    },
  });

  await prisma.bulletin.upsert({
    where: { id: "demo-bulletin-welcome" },
    update: {},
    create: {
      id: "demo-bulletin-welcome",
      villageId: village.id,
      authorId: chief.id,
      title: "Welcome",
      body: "This is the MVP seed data. Invite-only access is enabled.",
      pinned: true,
      priority: BulletinPriority.HIGH,
    },
  });

  await prisma.inviteCode.upsert({
    where: { code: "DEMO-INVITE" },
    update: {},
    create: {
      villageId: village.id,
      tribeId: tribe.id,
      createdById: chief.id,
      code: "DEMO-INVITE",
      maxUses: 25,
      assignVillageRole: VillageRole.MEMBER,
      assignTribe: true,
    },
  });

  await prisma.listing.upsert({
    where: { id: "demo-listing-tomatoes" },
    update: {},
    create: {
      id: "demo-listing-tomatoes",
      villageId: village.id,
      tribeId: tribe.id,
      creatorId: chief.id,
      title: "Extra garden tomatoes",
      description:
        "Looking to trade for eggs or bread. Approx location: Demo City.",
      category: "Food",
      condition: ListingCondition.GOOD,
      tradeType: ListingTradeType.BARTER,
      locationText: "Demo City",
      radiusKmBucket: 10,
    },
  });

  await prisma.proposal.upsert({
    where: { id: "demo-proposal-market-rules" },
    update: {},
    create: {
      id: "demo-proposal-market-rules",
      villageId: village.id,
      creatorId: chief.id,
      type: ProposalType.POLICY_CHANGE,
      title: "Marketplace Safety Rules (MVP)",
      body: "No weapons, illegal goods, harassment, or doxxing. Keep listings family-friendly and lawful.",
      status: ProposalStatus.OPEN,
      eligibility: ProposalScopeEligibility.VILLAGE_MEMBERS,
      quorumCount: 1,
      openAt: new Date(),
      closeAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
    },
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

