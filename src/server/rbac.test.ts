import { describe, expect, it } from "vitest";
import { VillageRole, TribeRole } from "@prisma/client";

import { hasVillageRole, isAdmin, isModeratorOrAbove, isTribeLeader } from "./rbac";

describe("rbac", () => {
  it("hasVillageRole: false when no village membership", () => {
    expect(
      hasVillageRole(
        {
          user: null as never,
          villageRole: null,
          tribeRole: null,
          tribeId: null,
          villageId: null,
        },
        [VillageRole.CHIEF_ADMIN],
      ),
    ).toBe(false);
  });

  it("isAdmin: true only for CHIEF_ADMIN", () => {
    const base = {
      user: null as never,
      tribeRole: null,
      tribeId: null,
      villageId: "v1",
    };

    expect(isAdmin({ ...base, villageRole: VillageRole.MEMBER })).toBe(false);
    expect(isAdmin({ ...base, villageRole: VillageRole.MODERATOR })).toBe(false);
    expect(isAdmin({ ...base, villageRole: VillageRole.CHIEF_ADMIN })).toBe(true);
  });

  it("isModeratorOrAbove: MODERATOR + CHIEF_ADMIN", () => {
    const base = {
      user: null as never,
      tribeRole: null,
      tribeId: null,
      villageId: "v1",
    };
    expect(isModeratorOrAbove({ ...base, villageRole: VillageRole.MEMBER })).toBe(
      false,
    );
    expect(
      isModeratorOrAbove({ ...base, villageRole: VillageRole.MODERATOR }),
    ).toBe(true);
    expect(
      isModeratorOrAbove({ ...base, villageRole: VillageRole.CHIEF_ADMIN }),
    ).toBe(true);
  });

  it("isTribeLeader: true only for TribeRole.LEADER", () => {
    const base = {
      user: null as never,
      villageRole: VillageRole.MEMBER,
      villageId: "v1",
      tribeId: "t1",
    };
    expect(isTribeLeader({ ...base, tribeRole: TribeRole.MEMBER })).toBe(false);
    expect(isTribeLeader({ ...base, tribeRole: TribeRole.LEADER })).toBe(true);
  });
});

