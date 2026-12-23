import { test, expect, type Page } from "@playwright/test";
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

/** Aviso interno por e-mail. No modo de teste nada sai do computador (`e2eSendEmail`). */
async function sendProject(page: Page, name: string, company: string) {
  await gotoBuilder(page);
  await completeAutomacao(page);
  await page.getByRole("button", { name: /Quero ver/ }).click();
  await answerSistemas(page);
  await viewSummaryFromServiceComplete(page);
  await goToReviewAndContinue(page);
  await fillLeadForm(page, { ...VALID_LEAD, name, company });
  await submitLeadForm(page);
  await expect(page.getByRole("heading", { name: "Recebemos seu projeto." })).toBeVisible();
}

async function openLead(page: Page, name: string) {
  await loginAsAdmin(page);
  const href = await page.getByRole("row").filter({ hasText: name }).getByRole("link").first().getAttribute("href");
  await page.goto(href!);
}

test("lead novo gera o aviso, e recarregar a página não gera outro", async ({ page }) => {
  const name = `TESTE Aviso ${Date.now()}`;
  await sendProject(page, name, "TESTE Empresa");
  await page.reload();
  await openLead(page, name);
  await expect(page.getByRole("heading", { name: "Aviso por e-mail" })).toBeVisible();
  await expect(page.getByText(/^Enviado em/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Enviar aviso agora" })).toHaveCount(0);
});

test("e-mail fora do ar: o cliente conclui, o lead fica salvo e o painel manda depois", async ({ page }) => {
  const name = `TESTE Falha ${Date.now()}`;
  await sendProject(page, name, "__E2E_EMAIL_FAILURE__");
  await openLead(page, name);
  await expect(page.getByText("Não enviado. O Resend não respondeu.")).toBeVisible();
  await page.getByRole("button", { name: "Enviar aviso agora" }).click();
  await expect(page.getByText(/^Enviado em/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Enviar aviso agora" })).toHaveCount(0);
});
