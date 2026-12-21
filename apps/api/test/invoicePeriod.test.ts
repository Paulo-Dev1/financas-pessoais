import { expect } from 'chai';
import { describe, it } from 'mocha';
import { invoiceDueDate, invoicePeriodForPurchase } from '../src/modules/cards/invoicePeriod.js';

describe('períodos de fatura', () => {
  it('inclui compra feita no dia de fechamento na fatura atual', () => {
    expect(invoicePeriodForPurchase('2026-12-20', 20)).to.deep.equal({ periodStart: '2026-11-21', periodEnd: '2026-12-20' });
  });
  it('envia compra posterior ao fechamento para o ciclo seguinte', () => {
    expect(invoicePeriodForPurchase('2026-12-21', 20)).to.deep.equal({ periodStart: '2026-12-21', periodEnd: '2027-01-20' });
  });
  it('ajusta vencimento quando o mês não contém o dia configurado', () => {
    expect(invoiceDueDate('2027-02-20', 31)).to.equal('2027-02-28');
  });
});
