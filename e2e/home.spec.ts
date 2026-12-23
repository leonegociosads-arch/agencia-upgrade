import { test, expect } from "@playwright/test";
import { dismissConsentBanner } from "./helpers/builder";

/**
 * Nova Home (26/11/2026): seções na ordem do briefing, âncoras do menu, FAQ acessível e entradas no
 * Builder (Hero, card com pré-seleção, CTA final). Movimento reduzido (padrão da suíte).
 */

test("seções do briefing presentes, na ordem, com um único H1", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("O próximo nível da sua empresa.");
  const ids = await page.locator("main section[id]").evaluateAll((sections) => sections.map((section) => section.id));
  expect(ids).toEqual(["problemas", "servicos", "sistemas", "automacao", "segmentos", "projetos", "solucoes", "como-funciona", "monte-seu-upgrade", "perguntas", "contato"]);
});

test("menu: Sistemas leva à seção de sistemas", async ({ page }) => {
  await page.goto("/");
  await dismissConsentBanner(page);
  await page.getByRole("navigation", { name: "Navegação principal" }).getByRole("link", { name: "Sistemas" }).click();
  await expect(page).toHaveURL(/\/#sistemas$/);
  await expect(page.getByRole("heading", { level: 2, name: "Um sistema que se adapta à sua empresa. Não o contrário." })).toBeInViewport();
});

test("FAQ abre e fecha (aria-expanded) pelo clique e pelo teclado", async ({ page }) => {
  await page.goto("/");
  await dismissConsentBanner(page);
  const question = page.getByRole("button", { name: "Quanto custa e quanto tempo leva?" });
  await question.click();
  await expect(question).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText(/Valor e previsão de prazo fazem parte da proposta/)).toBeVisible();
  await question.press("Enter");
  await expect(question).toHaveAttribute("aria-expanded", "false");
});

test("card de Design abre o Builder já em Design & Social", async ({ page }) => {
  await page.goto("/");
  await dismissConsentBanner(page);
  await page.locator("#servicos").getByRole("link", { name: /Fortalecer minha marca/ }).click();
  await expect(page.getByRole("heading", { name: "O que sua marca precisa?" })).toBeVisible();
  await expect(page).toHaveURL(/\/builder$/);
});

test("Hero e CTA final levam ao Builder", async ({ page }) => {
  await page.goto("/");
  await dismissConsentBanner(page);
  await page.locator("main").getByRole("link", { name: "Monte seu Upgrade" }).first().click();
  // A URL vem antes do título: o H1 da Home ("…Merece um Upgrade.") também casa com "Upgrade." por
  // substring — sem esperar a rota, o teste seguia antes da navegação client-side terminar e o
  // `goto` seguinte corria contra ela (falha intermitente vista ao validar a Hero Upgrade Core).
  await expect(page).toHaveURL(/\/builder$/);
  await expect(page.getByRole("heading", { name: "Upgrade.", exact: true })).toBeVisible();
  await page.goto("/#contato");
  await page.locator("#contato").getByRole("link", { name: "Monte seu Upgrade" }).click();
  await expect(page).toHaveURL(/\/builder$/);
  await expect(page.getByRole("heading", { name: "Upgrade.", exact: true })).toBeVisible();
});

test("tipos de negócio: as abas funcionam por clique e por setas do teclado", async ({ page }) => {
  await page.goto("/");
  await dismissConsentBanner(page);
  const graficas = page.getByRole("tab", { name: "Gráficas" });
  await graficas.click();
  await expect(page.getByRole("tabpanel", { name: "Gráficas" })).toContainText("SM Design");
  await graficas.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Lojas", exact: true })).toBeFocused();
  await expect(page.getByRole("tabpanel", { name: "Lojas", exact: true })).toBeVisible();
  await expect(page.getByRole("tabpanel")).toHaveCount(1);
});

for (const width of [360, 390, 768, 1024, 1440]) {
  test(`sem rolagem lateral em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const path of ["/", "/projetos", "/builder"]) {
      await page.goto(path);
      await expect(page.getByRole("heading").first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), path).toBeLessThanOrEqual(0);
    }
  });
}
