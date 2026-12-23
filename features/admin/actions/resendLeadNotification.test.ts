import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ session: vi.fn(), send: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/auth/adminSession", () => ({ requireAdminSession: mocks.session }));
vi.mock("@/features/notifications/server/sendLeadNotification", () => ({ sendLeadNotification: mocks.send }));

import { resendLeadNotification } from "./resendLeadNotification";

const ID = "11111111-1111-4111-8111-111111111111";

describe("resendLeadNotification", () => {
  beforeEach(() => {
    mocks.session.mockReset().mockResolvedValue({});
    mocks.send.mockReset().mockResolvedValue("sent");
  });

  it("sem sessão de admin, nada é enviado", async () => {
    mocks.session.mockRejectedValue(new Error("NEXT_REDIRECT"));
    await expect(resendLeadNotification(ID)).rejects.toThrow();
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it("id inválido é recusado", async () => {
    expect((await resendLeadNotification("x")).ok).toBe(false);
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it("admin consegue tentar de novo e vê quando falha", async () => {
    expect((await resendLeadNotification(ID)).ok).toBe(true);
    mocks.send.mockResolvedValue("failed");
    expect((await resendLeadNotification(ID)).ok).toBe(false);
  });
});
