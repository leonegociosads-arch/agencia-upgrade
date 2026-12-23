import type { SupabaseClient } from "@supabase/supabase-js";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { claimLeadNotification, finishLeadNotification, getLeadNotification, STALE_CLAIM_MS } from "./leadNotifications";

type Row = Record<string, unknown> & { attempts: number };
let rows: Map<string, Row>;
let tableError: { code: string; message: string } | null;

/** Tabela mínima com a chave única e o `update ... where` que o código usa. */
const client = {
  from: () => ({
    insert: async (row: Row & { lead_id: string }) => {
      if (tableError) return { error: tableError };
      if (rows.has(row.lead_id)) return { error: { code: "23505", message: "duplicate" } };
      rows.set(row.lead_id, { sent_at: null, last_error: null, ...row, attempts: 1 });
      return { error: null };
    },
    select: () => ({ eq: (_: string, id: string) => ({ maybeSingle: async () => (tableError ? { data: null, error: tableError } : { data: rows.get(id) ? { ...rows.get(id) } : null, error: null }) }) }),
    update: (values: Partial<Row>) => {
      const where: Array<[string, unknown]> = [];
      const run = () => {
        const row = rows.get(where[0]![1] as string);
        const matches = row && where.slice(1).every(([column, value]) => row[column] === value);
        if (matches) Object.assign(row, values);
        return { data: matches ? [{}] : [], error: null };
      };
      const chain = {
        eq: (column: string, value: unknown) => (where.push([column, value]), chain),
        select: async () => run(),
        then: (resolve: (value: unknown) => void) => resolve(run()),
      };
      return chain;
    },
  }),
} as unknown as SupabaseClient;

beforeEach(() => {
  rows = new Map();
  tableError = null;
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("registro do aviso por lead", () => {
  it("execuções simultâneas: só uma ganha o direito de enviar", async () => {
    const results = await Promise.all(Array.from({ length: 5 }, () => claimLeadNotification(client, "a")));
    expect(results.filter((result) => result === "claimed")).toHaveLength(1);
  });

  it("depois de enviado, nunca mais libera", async () => {
    await claimLeadNotification(client, "a");
    await finishLeadNotification(client, "a", { ok: true, messageId: "m" });
    expect(await claimLeadNotification(client, "a")).toBe("already_sent");
  });

  it("depois de falhar, libera uma nova tentativa só", async () => {
    await claimLeadNotification(client, "a");
    await finishLeadNotification(client, "a", { ok: false, error: "network_error" });
    const results = await Promise.all([claimLeadNotification(client, "a"), claimLeadNotification(client, "a")]);
    expect(results.sort()).toEqual(["claimed", "in_progress"]);
    expect(rows.get("a")?.attempts).toBe(2);
  });

  it("envio interrompido no meio pode ser retomado depois do prazo", async () => {
    await claimLeadNotification(client, "a");
    expect(await claimLeadNotification(client, "a")).toBe("in_progress");
    rows.get("a")!.claimed_at = new Date(Date.now() - STALE_CLAIM_MS - 1000).toISOString();
    expect(await claimLeadNotification(client, "a")).toBe("claimed");
  });

  it("tabela ainda não criada: avisa que está indisponível, sem lançar", async () => {
    tableError = { code: "PGRST205", message: "table not found" };
    expect(await claimLeadNotification(client, "a")).toBe("unavailable");
    expect(await getLeadNotification(client, "a")).toEqual({ available: false });
  });
});
