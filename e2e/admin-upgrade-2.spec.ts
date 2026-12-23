import { test, expect } from "@playwright/test";
import { loginAsAdmin } from "./helpers/admin";
import {
  VALID_LEAD,
  answerSistemas,
  completeAutomacao,
  fillLeadForm,
  goToReviewAndContinue,
  gotoBuilder,
  submitLeadForm,
  viewSummaryFromServiceComplete,
} from "./helpers/builder";

/** Upgrade 2.0, de ponta a ponta: sugestão aceita → envio → filtro e detalhe no painel. */
test("lead com serviços novos chega ao painel com filtro, respostas, sugestão aceita e versão", async ({ page }) => {
  const name = `Lead Dois Ponto Zero ${Date.now()}`;

  await gotoBuilder(page);
  await completeAutomacao(page);
  await page.getByRole("button", { name: /Quero ver/ }).click();
  await answerSistemas(page);
  await viewSummaryFromServiceComplete(page);
  await goToReviewAndContinue(page);
  await fillLeadForm(page, { ...VALID_LEAD, name });
  await submitLeadForm(page);
  await expect(page.getByRole("heading", { name: "Recebemos seu projeto." })).toBeVisible();

  await loginAsAdmin(page);
  await page.goto("/admin?service=trafego");
  await expect(page.getByText(name)).toHaveCount(0);
  await page.goto("/admin?service=sistemas");
  const href = await page.getByRole("row").filter({ hasText: name }).getByRole("link").first().getAttribute("href");
  await page.goto(href!);

  await expect(page.getByRole("heading", { name: "Sistemas Sob Medida", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Automação e Inteligência Artificial", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Sugestões aceitas no Builder" })).toBeVisible();
  await expect(page.getByText("Versão do Builder").locator("xpath=following-sibling::dd")).toHaveText("2");
  await expect(page.getByText(/AUTOMACAO_PROJETO/).first()).toBeVisible();
});
