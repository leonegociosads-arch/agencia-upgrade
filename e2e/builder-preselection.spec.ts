import { test, expect } from "@playwright/test";
import { completeSiteQuickly, continueFromServiceComplete, dismissConsentBanner, gotoBuilder, myUpgradeText, openMyUpgrade, answerSingleChoice } from "./helpers/builder";

/**
 * Pré-seleção vinda dos cards da nova Home (`/builder?servico=...`, regras em
 * `features/builder/logic/servicePreselection.ts`): abre o serviço certo numa sessão nova, nunca
 * duplica nem apaga o que já foi montado, e sai da URL para um recarregamento não reabrir nada.
 */

test("sessão nova: ?servico=trafego abre direto a 1ª pergunta de Tráfego e limpa a URL", async ({ page }) => {
  await page.goto("/builder?servico=trafego&utm_source=teste");
  await dismissConsentBanner(page);
  await expect(page.getByRole("heading", { name: "O que você quer divulgar?" })).toBeVisible();
  await expect(page).toHaveURL(/\/builder\?utm_source=teste$/);
});

test("valor desconhecido é ignorado: o Builder abre na escolha de serviços", async ({ page }) => {
  await page.goto("/builder?servico=nao-existe");
  await dismissConsentBanner(page);
  await expect(page.getByRole("heading", { name: "Upgrade." })).toBeVisible();
  await expect(page).toHaveURL(/\/builder$/);
});

test("serviço já confirmado não é duplicado nem apagado; outro serviço começa mantendo o primeiro", async ({ page }) => {
  await gotoBuilder(page);
  await completeSiteQuickly(page);
  await continueFromServiceComplete(page);

  // Já tem Site: pedir Site de novo não reabre nem duplica nada.
  await page.goto("/builder?servico=site");
  await dismissConsentBanner(page);
  await expect(page.getByRole("heading", { name: "Upgrade." })).toBeVisible();
  await openMyUpgrade(page);
  await expect(myUpgradeText(page, "Criar ou melhorar meu site")).toHaveCount(1);
  await page.getByRole("button", { name: "Fechar Meu Upgrade" }).click();

  // Pedir Design começa Design, e o Site continua no Meu Upgrade.
  await page.goto("/builder?servico=design");
  await dismissConsentBanner(page);
  await expect(page.getByRole("heading", { name: "O que sua marca precisa?" })).toBeVisible();
  await page.getByRole("button", { name: /^Meu Upgrade/ }).click();
  await expect(myUpgradeText(page, "Criar ou melhorar meu site")).toBeVisible();
});

test("rascunho em andamento não é interrompido por um link com ?servico", async ({ page }) => {
  await gotoBuilder(page);
  await page.getByRole("button", { name: /^Atrair mais clientes/ }).click();
  await answerSingleChoice(page, "Negócio local");
  await expect(page.getByRole("heading", { name: "Onde você quer gerar o resultado?" })).toBeVisible();

  await page.goto("/builder?servico=design");
  await dismissConsentBanner(page);
  await expect(page.getByRole("heading", { name: "Onde você quer gerar o resultado?" })).toBeVisible();
});
