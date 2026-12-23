import { test, expect } from "@playwright/test";
import {
  VALID_LEAD,
  completeAutomacao,
  completeSistemas,
  completeTrafego,
  continueFromServiceComplete,
  fillLeadForm,
  goToReviewAndContinue,
  gotoBuilder,
  submitLeadForm,
  viewSummaryFromServiceComplete,
} from "./helpers/builder";

/** Upgrade 2.0: caminhos novos, recomendação opcional e envio, nos cinco navegadores/aparelhos. */

test("Sistemas: caminho completo, resumo em texto e envio", async ({ page }) => {
  await gotoBuilder(page);
  await completeSistemas(page);
  await expect(page.getByText("Sistemas Sob Medida já está no seu projeto.")).toBeVisible();
  await viewSummaryFromServiceComplete(page);
  await expect(page.getByTestId("project-narrative")).toContainText("organizar pedidos e vendas e acompanhar a produção");
  await goToReviewAndContinue(page);
  await fillLeadForm(page, VALID_LEAD);
  await submitLeadForm(page);
  await expect(page.getByRole("heading", { name: "Recebemos seu projeto." })).toBeVisible({ timeout: 10_000 });
});

test("Automação: a sugestão é opcional, e recusada não volta", async ({ page }) => {
  await gotoBuilder(page);
  await completeAutomacao(page);
  await expect(page.getByText("Sugestão opcional")).toBeVisible();
  await page.getByRole("button", { name: /Não, obrigado/ }).click();
  await expect(page.getByText("Sugestão opcional")).toHaveCount(0);
  await viewSummaryFromServiceComplete(page);
  await expect(page.getByTestId("project-narrative")).toBeVisible();
  await expect(page.getByText("Sugestão opcional")).toHaveCount(0);
});

test("aceitar uma sugestão abre as perguntas, sem adicionar nada sozinho", async ({ page }) => {
  await gotoBuilder(page);
  await completeAutomacao(page);
  await page.getByRole("button", { name: /Quero ver/ }).click();
  await expect(page.getByRole("heading", { name: "O que você gostaria de melhorar na sua empresa?" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Meu Upgrade \(1\)/ })).toBeVisible();
});

test("três frentes combinadas aparecem juntas no resumo", async ({ page }) => {
  await gotoBuilder(page);
  await completeTrafego(page);
  await continueFromServiceComplete(page);
  await completeSistemas(page);
  await continueFromServiceComplete(page);
  await completeAutomacao(page);
  await viewSummaryFromServiceComplete(page);
  for (const name of ["Tráfego Pago", "Sistemas Sob Medida", "Automação e Inteligência Artificial"]) {
    await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
  }
});
