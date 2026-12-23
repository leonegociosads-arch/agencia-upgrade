import { expect, test, type Page } from "@playwright/test";
import { gotoBuilder } from "./helpers/builder";

/** Roleta de serviços do celular: toque de verdade (CDP), por isso só roda no Chromium. */
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "no-preference" });

const PICKER = '[role="group"][aria-label="Serviços"] button';

async function openWheel(page: Page) {
  await gotoBuilder(page);
  await expect(page.locator(`${PICKER}[aria-current]`)).toHaveCount(1);
  // Espera a entrada da tela e a micro-puxada que ensina o gesto.
  await page.waitForTimeout(2200);
  const card = await page.locator("button[data-service=site][aria-describedby]").boundingBox();
  if (!card) throw new Error("carta central não encontrada");
  const cdp = await page.context().newCDPSession(page);
  const y = card.y + card.height / 2;
  const touch = (type: "touchStart" | "touchMove" | "touchEnd", x?: number, timestamp?: number) =>
    cdp.send("Input.dispatchTouchEvent", { type, timestamp, touchPoints: x === undefined ? [] : [{ x, y }] });
  return { touch };
}

type Touch = Awaited<ReturnType<typeof openWheel>>["touch"];

/** O horário vai em cada evento: a força do gesto não depende da velocidade da máquina de teste. */
async function swipe(touch: Touch, from: number, to: number, steps: number, stepMs: number) {
  const start = Date.now() / 1000;
  await touch("touchStart", from, start);
  for (let step = 1; step <= steps; step++) {
    await touch("touchMove", from + ((to - from) * step) / steps, start + (step * stepMs) / 1000);
  }
  await touch("touchEnd", undefined, start + (steps * stepMs + 4) / 1000);
}

/** Registra cada carta que passa pelo centro, com o horário. */
async function recordCards(page: Page) {
  await page.evaluate((selector) => {
    const log: Array<{ service: string; time: number }> = [];
    (window as unknown as { __cards: typeof log }).__cards = log;
    const note = () => {
      const service = document.querySelector<HTMLElement>(`${selector}[aria-current]`)?.dataset.service;
      if (service && log[log.length - 1]?.service !== service) log.push({ service, time: performance.now() });
      requestAnimationFrame(note);
    };
    note();
  }, PICKER);
}

const recorded = (page: Page) =>
  page.evaluate(() => (window as unknown as { __cards: Array<{ service: string; time: number }> }).__cards);

test("deslizar com calma passa uma carta por vez", async ({ page }) => {
  const { touch } = await openWheel(page);
  await swipe(touch, 270, 150, 12, 30);
  await page.waitForTimeout(1500);
  await expect(page.locator(`${PICKER}[aria-current]`)).toHaveAttribute("data-service", "trafego");
  await swipe(touch, 150, 270, 12, 30);
  await page.waitForTimeout(1500);
  await expect(page.locator(`${PICKER}[aria-current]`)).toHaveAttribute("data-service", "site");
});

test("deslizar forte faz várias cartas passarem e a roleta desacelera", async ({ page }) => {
  const { touch } = await openWheel(page);
  await recordCards(page);
  await swipe(touch, 340, 60, 5, 16);
  await page.waitForTimeout(5000);
  const cards = await recorded(page);
  expect(cards.length).toBeGreaterThanOrEqual(5);
  const gaps = cards.slice(1).map((card, index) => card.time - cards[index]!.time);
  expect(gaps[gaps.length - 1]!).toBeGreaterThan(gaps[1]!);
  // Parou centralizada: a carta do botão aceso é a única tocável por teclado.
  const active = await page.locator(`${PICKER}[aria-current]`).getAttribute("data-service");
  await expect(page.locator(`button[aria-describedby][data-service=${active}]`)).not.toHaveAttribute("aria-hidden");
});

test("encostar o dedo segura a roleta sem escolher serviço", async ({ page }) => {
  const { touch } = await openWheel(page);
  await swipe(touch, 340, 60, 5, 16);
  await page.waitForTimeout(120);
  await touch("touchStart", 195);
  await page.waitForTimeout(60);
  await touch("touchEnd");
  await page.waitForTimeout(1200);
  await expect(page.getByRole("heading", { name: "Upgrade." })).toBeVisible();
  const held = await page.locator(`${PICKER}[aria-current]`).getAttribute("data-service");
  await page.waitForTimeout(1500);
  await expect(page.locator(`${PICKER}[aria-current]`)).toHaveAttribute("data-service", held!);
  // Parada, o toque volta a escolher.
  await touch("touchStart", 195);
  await touch("touchEnd");
  await expect(page.getByRole("heading", { name: "Upgrade." })).toBeHidden({ timeout: 10_000 });
});

test("com movimento reduzido, gesto forte passa uma carta só", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const { touch } = await openWheel(page);
  await swipe(touch, 270, 150, 3, 10);
  await expect(page.locator(`${PICKER}[aria-current]`)).toHaveAttribute("data-service", "trafego");
});

test("a carta central recebe o toque em qualquer posição da roleta, nos dois sentidos", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const { touch } = await openWheel(page);
  for (const [from, to] of [[270, 150], [150, 270]] as const) {
    for (let turn = 0; turn < 6; turn++) {
      await swipe(touch, from, to, 3, 10);
      const active = await page.locator(`${PICKER}[aria-current]`).getAttribute("data-service");
      const card = page.locator(`button[aria-describedby][data-service=${active}]`);
      await expect(card).not.toHaveAttribute("aria-hidden");
      const hit = await card.evaluate((button) => {
        const box = button.getBoundingClientRect();
        const target = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
        return button.contains(target);
      });
      expect(hit, `toque na carta ${active}`).toBe(true);
    }
  }
});
