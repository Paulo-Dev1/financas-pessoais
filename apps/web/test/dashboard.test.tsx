import { expect } from 'chai';
import React from 'react';
import { JSDOM } from 'jsdom';
import { describe, it } from 'mocha';

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost' });
Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, Node: dom.window.Node, IS_REACT_ACT_ENVIRONMENT: true });
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: dom.window.navigator });
Object.assign(globalThis, { React });
const { render, screen, fireEvent, waitFor, cleanup } = await import('@testing-library/react');
const { DashboardPage } = await import('../src/components/auth/DashboardPage.js');

describe('tela principal de lançamentos', () => {
  it('navega entre meses e envia reais convertidos em centavos', async () => {
    const requests: Array<{ url: string; init?: RequestInit }> = [];
    let saved: Record<string, unknown> | null = null;
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input); requests.push({ url, init });
      if (url.includes('/transactions') && init?.method === 'DELETE') { saved = null; return new Response(null, { status: 204 }); }
      let data: unknown = url.includes('/categories') ? [{ id: '11111111-1111-4111-8111-111111111111', name: 'Mercado', type: 'expense', sortOrder: 1 }]
        : url.includes('/summary') ? { incomeCents: 0, expenseCents: 0, balanceCents: 0 }
          : url.endsWith('/cards') ? []
            : url.includes('/transactions') && (init?.method === 'POST' || init?.method === 'PATCH') ? { id: '22222222-2222-4222-8222-222222222222', ...JSON.parse(String(init.body)) }
              : url.includes('/transactions') ? saved ? [saved] : []
              : [];
      if (init?.method === 'POST' || init?.method === 'PATCH') saved = data as Record<string, unknown>;
      return new Response(JSON.stringify(data), { status: 200, headers: { 'content-type': 'application/json' } });
    }) as typeof fetch;
    const { unmount } = render(<DashboardPage user={{ id: '33333333-3333-4333-8333-333333333333', name: 'Ana', email: 'ana@example.com' }} isLoggingOut={false} errorMessage={null} onLogout={() => undefined} />);
    await screen.findByLabelText('Período');
    expect(screen.getAllByText('Receitas').length).to.be.greaterThan(0);
    expect(screen.getByLabelText('Resumo mensal')).to.exist;
    const firstMonth = requests.find((request) => request.url.includes('/summary'))?.url;
    fireEvent.click(screen.getByRole('button', { name: 'Próximo mês' }));
    await waitFor(() => expect(requests.some((request) => request.url.includes('/summary') && request.url !== firstMonth)).to.equal(true));
    fireEvent.change(screen.getByLabelText('Descrição'), { target: { value: 'Compra' } });
    fireEvent.change(screen.getByLabelText('Valor em reais'), { target: { value: '12,34' } });
    fireEvent.click(screen.getByRole('button', { name: 'Adicionar lançamento' }));
    await waitFor(() => expect(requests.some((request) => request.init?.method === 'POST')).to.equal(true));
    const posted = requests.find((request) => request.init?.method === 'POST');
    expect(JSON.parse(String(posted?.init?.body)).amountCents).to.equal(1234);
    const editButton = await screen.findByRole('button', { name: 'Editar' });
    fireEvent.click(editButton);
    fireEvent.change(screen.getByLabelText('Descrição'), { target: { value: 'Almoço' } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }));
    await screen.findByText('Almoço');
    dom.window.confirm = () => true;
    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }));
    await waitFor(() => expect(screen.getByText('Nenhum lançamento neste período.')).to.exist);
    unmount(); cleanup();
  });
});
