import { describe, expect, it } from "vitest";

import { inviteUsabilityError, normalizeHandle } from "./inviteRedemption";

describe("invite redemption helpers", () => {
  it("normalizeHandle trims + lowercases", () => {
    expect(normalizeHandle("  MaTt_01  ")).toBe("matt_01");
  });

  it("inviteUsabilityError detects expiration and max uses", () => {
    expect(
      inviteUsabilityError({
        expiresAt: new Date(Date.now() - 1000),
        maxUses: 10,
        usesCount: 0,
        oneTime: false,
      }),
    ).toBe("Invite expired.");

    expect(
      inviteUsabilityError({
        expiresAt: null,
        maxUses: 1,
        usesCount: 1,
        oneTime: false,
      }),
    ).toBe("Invite is out of uses.");

    expect(
      inviteUsabilityError({
        expiresAt: null,
        maxUses: null,
        usesCount: 999,
        oneTime: false,
      }),
    ).toBe(null);
  });

  it("inviteUsabilityError oneTime invite blocks after 1 redemption", () => {
    expect(
      inviteUsabilityError({
        expiresAt: null,
        maxUses: null,
        usesCount: 1,
        oneTime: true,
      }),
    ).toBe("Invite is out of uses.");
  });
});

