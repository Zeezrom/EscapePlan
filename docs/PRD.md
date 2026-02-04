# EscapePlan MVP PRD (Mobile-first)

## Summary
EscapePlan is an invite-only, mobile-first community app for **mutual aid** and **local coordination** that combines:
- **Community chat** (Discord-like channels + DMs)
- **Local barter/token marketplace**
- **Village/tribe governance** (proposals + voting + elections)
- **Bulletins/news** (admin and tribe leader announcements)
- **Non-custodial wallet integration** for an on-chain ERC-20 token used in trading

This PRD covers the **MVP**: core flows, permissions, and the minimum architecture to support multi-village tenancy safely.

## Safety, Policy, and Scope Constraints (MVP)
### Allowed use
- Community organization, mutual aid, neighborhood trade, and governance.

### Not allowed (hard rules)
- Violence, harassment, hate content, doxxing, intimidation.
- Illegal activity facilitation, evasion of law enforcement.
- Trading prohibited items (explicitly: weapons, illegal drugs, stolen goods, explosive/weapon components).
- Precise location tracking or publishing sensitive location data.

### Enforcement and moderation (MVP)
- **Report** flows for messages and listings.
- **Moderator queue** for triage and action.
- Moderator actions: remove content, warn user (audit logged), temporary mute (chat), listing takedown.
- Clear marketplace rules surfaced in listing creation UI.

## Core Entities and Tenancy Model
### Tenancy
- A **User belongs to exactly 1 Village** (or none until invite redemption).
- A Village contains multiple **Tribes**.
- MVP simplification: a user may join **0..1 Tribe** (Phase 2 expands to N).

### Roles
- **Platform Super Admin** (dev-only): manage any village, view audit logs, emergency tools.
- **Village Chief/Admin**: manage village settings, tribes, channels, bulletins, invites, moderators.
- **Tribe Leader**: manage tribe channels, tribe bulletins, tribe governance proposals.
- **Moderator**: content moderation across village (or scoped to tribe in Phase 2).
- **Member**: standard participant.

## MVP User Flows
### 1) Auth + Invite Onboarding
1. User visits `/login` and authenticates (email magic link for MVP).
2. If user has no `villageId`, redirect to `/redeem-invite`.
3. User enters invite code:
   - Validate code: not expired, has remaining uses.
   - Determine target Village, optional initial Tribe assignment, optional role assignment.
4. Create membership records and set user’s `villageId`.
5. Redirect to `/village`.

### 2) Village Dashboard (Home)
`/village` shows:
- Pinned/high priority bulletins
- Tribes list + membership
- Marketplace highlights (recent listings)
- Governance items needing votes (open proposals)

### 3) Tribe Page
`/tribe/[id]` shows:
- Tribe bulletins
- Channels list (tribe-scoped)
- Members list (MVP minimal)
- Active tribe proposals + elections

### 4) Chat (Channels + DMs)
- `/chat/[channelId]` shows messages for a channel (village or tribe scope).
- Post message, react, delete (author or moderator), report.
- Realtime: subscribe to channel message inserts/updates via Realtime provider.
- DMs: Phase 1 supports 1:1 threads; UI is minimal.

### 5) Marketplace
`/marketplace`:
- Browse + filter listings (category, barter/token, tribe/village).

`/listing/[id]`:
- View listing details + offers thread
- Make offer (structured fields + message)

Create listing:
- Enforce rules (blocked categories / prohibited items).
- Location: **approx only** (city/region string); optional radius bucket.

Transactions:
- When offer accepted, create a `Transaction`:
  - Status: pending -> completed / disputed
  - If token payment: record `chainId`, `txHash`

### 6) Governance
`/governance`:
- List proposals relevant to user (village-wide + tribe if member)
- Create proposal (if allowed by role/eligibility)

`/proposal/[id]`:
- Proposal details, voting UI, audit trail
- Lifecycle:
  - Draft -> Open -> Closed -> Enacted/Rejected
- Voting MVP: `YES | NO | ABSTAIN`, with:
  - Quorum threshold (min votes)
  - Eligibility (village-wide or tribe members)
  - Time window

### 7) Bulletins / News
`/bulletins`:
- View village bulletins
- Tribe bulletins shown on tribe page

Creation:
- Village Admins/Chiefs can post village bulletins
- Tribe Leaders can post tribe bulletins
- Fields: pinned, priority, expiration

### 8) Wallet + Token (Non-custodial)
`/settings/wallet`:
- Connect wallet (WalletConnect)
- Store/display wallet address (no private keys stored)
- Display ERC-20 token balance
- Send token flow
- “Pay for trade” flow:
  - User initiates ERC-20 transfer to counterparty (or escrow address in Phase 2)
  - Record tx hash on transaction record

Crypto onboarding wizard (MVP):
- What is a wallet?
- Connect wallet
- Confirm network (testnet supported)
- Optional faucet link / instructions

## Permissions Matrix (MVP)
High level:
- **Member**: read village, chat, create listings/offers, vote, create proposals (village policy proposals allowed), report content.
- **Moderator**: everything member + content takedown, message delete, view moderation queue.
- **Tribe Leader**: manage tribe channels, tribe bulletins, create tribe proposals/elections.
- **Village Admin/Chief**: manage village/tribes/channels, create bulletins, create invites, manage moderators.
- **Platform Super Admin**: dev-only backdoor.

Specific actions (examples):
- Create invite: Village Admin/Chief only
- Redeem invite: Authenticated user with no village OR same village in Phase 2
- Create channel: Admin/Chief (village scope) or Tribe Leader (tribe scope)
- Delete message: author OR Moderator/Admin
- Create listing: Member+
- Takedown listing: Moderator/Admin
- Create proposal: Member+ (subject to eligibility rules)
- Open/close proposal: creator OR Admin/Leader (depending on scope)

## Non-Functional Requirements (MVP)
### Security
- Strict **RBAC** on every API route (server-side).
- Input validation with Zod.
- Rate limiting for auth-like endpoints and posting content.
- Audit logs for admin/moderation actions and governance transitions.

### Privacy
- No precise GPS storage in MVP.
- Listings store approximate location string and optional radius bucket only.
- Minimize PII; keep phone/email in auth provider only.

### Observability
- Structured logs on API routes.
- Error reporting hook ready (Sentry TODO).

### Scalability
- Multi-village tenancy first-class in schema.
- Chat designed to scale with Realtime provider; store messages in Postgres.

## Phase 2 TODOs (explicit)
- Ranked-choice voting for elections
- On-chain anchoring of proposal/vote hashes (periodic)
- Reputation system and anti-sybil measures
- Multi-tribe memberships and cross-tribe permissions
- Escrow smart contract for marketplace (optional), disputes workflow
- Media uploads with signed URLs + thumbnails
- Advanced moderation tooling (ban evasion, appeal flow)

