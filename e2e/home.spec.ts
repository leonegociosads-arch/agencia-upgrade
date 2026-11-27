import { test, expect } from "@playwright/test";
import { dismissConsentBanner } from "./helpers/builder";

/**
 * Nova Home (26/11/2026): seções na ordem do briefing, âncoras do menu, FAQ acessível e entradas no
 * Builder (Hero, card com pré-seleção, CTA final). Movimento reduzido (padrão da suíte).
 */

test("seções do briefing presentes, na ordem, com um único H1", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sua ideia merece mais do que um site comum. Merece um Upgrade.");
  const ids = await page.locator("main section[id]").evaluateAll((sections) => sections.map((section) => section.id));
  expect(ids).toEqual(["servicos", "projetos", "sobre", "seguranca", "solucoes", "como-funciona", "perguntas", "contato"]);
});

test("menu: Soluções leva à seção das plataformas", async ({ page }) => {
  await page.goto("/");
  await dismissConsentBanner(page);
  await page.getByRole("navigation", { name: "Navegação principal" }).getByRole("link", { name: "Soluções" }).click();
  await expect(page).toHaveURL(/\/#solucoes$/);
  await expect(page.getByRole("heading", { level: 2, name: "Desenvolvemos soluções para desafios que vão além de um site." })).toBeInViewport();
});

test("FAQ abre e fecha (aria-expanded) pelo clique e pelo teclado", async ({ page }) => {
  await page.goto("/");
  await dismissConsentBanner(page);
  const question = page.getByRole("button", { name: "Quanto custa desenvolver um site ou sistema?" });
  await question.click();
  await expect(question).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText(/Após entender sua necessidade, preparamos uma proposta\./)).toBeVisible();
  await question.press("Enter");
  await expect(question).toHaveAttribute("aria-expanded", "false");
});

test("card 'Quero valorizar minha marca' abre o Builder já em Design & Social", async ({ page }) => {
  await page.goto("/");
  await dismissConsentBanner(page);
  await page.locator("#servicos").getByRole("link", { name: /Quero valorizar minha marca/ }).click();
  await expect(page.getByRole("heading", { name: "O que sua marca precisa?" })).toBeVisible();
  await expect(page).toHaveURL(/\/builder$/);
});

test("Hero e CTA final levam ao Builder", async ({ page }) => {
  await page.goto("/");
  await dismissConsentBanner(page);
  await page.getByRole("link", { name: "Começar meu projeto" }).first().click();
  // A URL vem antes do título: o H1 da Home ("…Merece um Upgrade.") também casa com "Upgrade." por
  // substring — sem esperar a rota, o teste seguia antes da navegação client-side terminar e o
  // `goto` seguinte corria contra ela (falha intermitente vista ao validar a Hero Upgrade Core).
  await expect(page).toHaveURL(/\/builder$/);
  await expect(page.getByRole("heading", { name: "Upgrade.", exact: true })).toBeVisible();
  await page.goto("/#contato");
  await page.locator("#contato").getByRole("link", { name: "Montar meu Upgrade" }).click();
  await expect(page).toHaveURL(/\/builder$/);
  await expect(page.getByRole("heading", { name: "Upgrade.", exact: true })).toBeVisible();
});
