import { expect, test } from '@playwright/test';

test('cadastra, consulta e encerra uma sessão com lançamento', async ({ page }) => {
  await page.goto('/app');
  await expect(page.getByRole('heading', { name: 'Entrar na sua conta' })).toBeVisible();
  await page.getByRole('button', { name: 'Criar conta' }).click();
  const email = `e2e-${Date.now()}@example.com`;
  await page.getByLabel('Nome').fill('Pessoa de teste');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Senha', { exact: true }).fill('Senha-segura-123');
  await page.getByLabel('Confirmar senha').fill('Senha-segura-123');
  await page.getByRole('button', { name: 'Criar conta', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Olá, Pessoa de teste' })).toBeVisible();

  await page.getByRole('button', { name: 'Sair' }).click();
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Senha', { exact: true }).fill('Senha-segura-123');
  await page.getByRole('button', { name: 'Entrar', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Olá, Pessoa de teste' })).toBeVisible();

  await page.getByLabel('Descrição').fill('Compra de teste');
  await page.getByLabel('Valor em reais').fill('15,00');
  await page.getByRole('button', { name: 'Adicionar lançamento' }).click();
  await expect(page.getByText('Compra de teste')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Resumo mensal' }).getByText('R$ 15,00', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Sair' }).click();
  await expect(page.getByRole('heading', { name: 'Entrar na sua conta' })).toBeVisible();
});
