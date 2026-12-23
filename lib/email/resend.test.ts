import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getEmailConfig } from "./emailConfig";
import { sendEmail } from "./resend";

const config = { apiKey: "chave-de-teste", from: "Upgrade Builder <builder@exemplo.test>", to: ["equipe@exemplo.test"] };
const email = { subject: "Assunto", html: "<p>oi</p>", text: "oi", replyTo: "cliente@exemplo.test", idempotencyKey: "lead-notification/1" };
const fetchMock = vi.fn();
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });

async function send() {
  const promise = sendEmail(config, email);
  await vi.runAllTimersAsync();
  return promise;
}

beforeEach(() => {
  vi.useFakeTimers();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("sendEmail", () => {
  it("envia uma vez, com destinatário do servidor, resposta para o cliente e chave de idempotência", async () => {
    fetchMock.mockResolvedValue(reply(200, { id: "msg-1" }));
    expect(await send()).toEqual({ ok: true, messageId: "msg-1" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.headers).toMatchObject({ "Idempotency-Key": "lead-notification/1", Authorization: "Bearer chave-de-teste" });
    expect(init.headers["User-Agent"]).toBeTruthy();
    expect(JSON.parse(init.body)).toMatchObject({ from: config.from, to: config.to, reply_to: "cliente@exemplo.test" });
  });

  it("falha passageira: tenta de novo com a MESMA chave", async () => {
    fetchMock.mockRejectedValueOnce(new Error("rede")).mockResolvedValueOnce(reply(503, { name: "service_unavailable" })).mockResolvedValueOnce(reply(200, { id: "msg-2" }));
    expect(await send()).toEqual({ ok: true, messageId: "msg-2" });
    expect(new Set(fetchMock.mock.calls.map(([, init]) => init.headers["Idempotency-Key"])).size).toBe(1);
  });

  it("Resend fora do ar: desiste depois de 3 tentativas", async () => {
    fetchMock.mockImplementation(async () => reply(500, { name: "application_error" }));
    expect(await send()).toEqual({ ok: false, error: "500_application_error" });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it.each([
    [401, "missing_api_key"],
    [403, "validation_error"],
    [429, "daily_quota_exceeded"],
  ])("erro definitivo %i %s não é repetido nem expõe a mensagem do Resend", async (status, name) => {
    fetchMock.mockResolvedValue(reply(status, { name, message: "segredo equipe@exemplo.test" }));
    expect(await send()).toEqual({ ok: false, error: `${status}_${name}` });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("mesma chave já usada com outro conteúdo conta como já enviado", async () => {
    fetchMock.mockResolvedValue(reply(409, { name: "invalid_idempotent_request" }));
    expect(await send()).toEqual({ ok: true, messageId: null });
  });
});

describe("getEmailConfig", () => {
  function stub(from: string, to: string, key = "k") {
    vi.stubEnv("RESEND_API_KEY", key);
    vi.stubEnv("RESEND_FROM_EMAIL", from);
    vi.stubEnv("BUILDER_NOTIFICATION_EMAIL", to);
  }

  it("aceita endereço simples ou com nome, e mais de um destinatário", () => {
    stub("builder@exemplo.test", "a@exemplo.test, b@exemplo.test");
    expect(getEmailConfig()).toEqual({ apiKey: "k", from: "Upgrade Builder <builder@exemplo.test>", to: ["a@exemplo.test", "b@exemplo.test"] });
    stub('"Upgrade <builder@exemplo.test>"', "a@exemplo.test");
    expect(getEmailConfig()?.from).toBe("Upgrade <builder@exemplo.test>");
  });

  it.each([
    ["builder@exemplo.test", "a@exemplo.test", ""],
    ["", "a@exemplo.test", "k"],
    ["builder@exemplo.test", "", "k"],
    ["não é e-mail", "a@exemplo.test", "k"],
    ["builder@exemplo.test", "a@exemplo.test, errado", "k"],
  ])("valor ausente ou inválido desliga o envio (%s | %s | %s)", (from, to, key) => {
    stub(from, to, key);
    expect(getEmailConfig()).toBeNull();
  });
});
