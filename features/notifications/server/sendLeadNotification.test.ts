import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ claim: vi.fn(), finish: vi.fn(), getLead: vi.fn(), send: vi.fn(), config: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ getSupabaseServerClient: () => ({}) }));
vi.mock("@/lib/repositories/leadNotifications", () => ({ claimLeadNotification: mocks.claim, finishLeadNotification: mocks.finish }));
vi.mock("@/lib/repositories/leads", () => ({ getLeadById: mocks.getLead }));
vi.mock("@/lib/email/resend", () => ({ sendEmail: mocks.send }));
vi.mock("@/lib/email/emailConfig", () => ({ getEmailConfig: mocks.config }));

import { resetRateLimitForTests } from "@/lib/security/rateLimit";
import { sendLeadNotification } from "./sendLeadNotification";

const lead = {
  id: "lead-1", name: "TESTE", company: "TESTE", whatsapp: "5513999998888", email: "t@exemplo.test", websiteOrInstagram: null,
  project: { services: [{ serviceId: "site", answers: {} }] }, leadScore: 1, leadScoreTier: "LOW", createdAt: "2026-12-23T18:30:00.000Z",
};

beforeEach(() => {
  resetRateLimitForTests();
  vi.spyOn(console, "error").mockImplementation(() => {});
  mocks.claim.mockReset().mockResolvedValue("claimed");
  mocks.finish.mockReset().mockResolvedValue(undefined);
  mocks.getLead.mockReset().mockResolvedValue({ ok: true, lead });
  mocks.send.mockReset().mockResolvedValue({ ok: true, messageId: "m" });
  mocks.config.mockReset().mockReturnValue({ apiKey: "k", from: "f", to: ["equipe@exemplo.test"] });
});

describe("sendLeadNotification", () => {
  it("envia com a chave do lead e registra o resultado", async () => {
    expect(await sendLeadNotification("lead-1", "automatic")).toBe("sent");
    expect(mocks.send.mock.calls[0]![1]).toMatchObject({ idempotencyKey: "lead-notification/lead-1", replyTo: "t@exemplo.test" });
    expect(mocks.finish).toHaveBeenCalledWith({}, "lead-1", { ok: true, messageId: "m" });
  });

  it.each(["already_sent", "in_progress"])("%s: não envia", async (claim) => {
    mocks.claim.mockResolvedValue(claim);
    expect(await sendLeadNotification("lead-1", "automatic")).toBe(claim);
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it("sem a tabela de registro, o aviso sai mesmo assim", async () => {
    mocks.claim.mockResolvedValue("unavailable");
    expect(await sendLeadNotification("lead-1", "automatic")).toBe("sent");
    expect(mocks.finish).not.toHaveBeenCalled();
  });

  it("sem configuração, registra o motivo e não chama o Resend", async () => {
    mocks.config.mockReturnValue(null);
    expect(await sendLeadNotification("lead-1", "automatic")).toBe("failed");
    expect(mocks.send).not.toHaveBeenCalled();
    expect(mocks.finish).toHaveBeenCalledWith({}, "lead-1", { ok: false, error: "not_configured" });
  });

  it("erro inesperado nunca escapa", async () => {
    mocks.send.mockRejectedValue(new Error("boom"));
    expect(await sendLeadNotification("lead-1", "automatic")).toBe("failed");
    mocks.claim.mockRejectedValue(new Error("boom"));
    expect(await sendLeadNotification("lead-1", "automatic")).toBe("failed");
  });

  it("enxurrada de leads: o automático para no teto e o manual continua", async () => {
    for (let i = 0; i < 40; i += 1) await sendLeadNotification(`l-${i}`, "automatic");
    expect(await sendLeadNotification("l-41", "automatic")).toBe("failed");
    expect(mocks.finish).toHaveBeenLastCalledWith({}, "l-41", { ok: false, error: "hourly_limit" });
    expect(await sendLeadNotification("l-41", "manual")).toBe("sent");
  });
});
