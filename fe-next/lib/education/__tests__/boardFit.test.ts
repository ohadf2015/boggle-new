import { describe, expect, it } from 'vitest';
import { estimateBoardFit, shouldWarnBoardFit } from '../boardFit';

const TAX = ['TRIBUTARIO', 'TARIFA', 'Sujetos', 'Exigibilidad', 'contribuyente', 'Exención', 'Compensación', 'Prescripción', 'SENAE', 'SRI', 'PREDIAL', 'MULTA', 'DEUDA', 'FACTURA', 'coactiva', 'ADMINISTRACION', 'BASE', 'IVA'];

describe('estimateBoardFit', () => {
  it('given a list with many long terms, when estimated on a medium board, then well under all of them fit and the rarely placed ones are named', () => {
    const fit = estimateBoardFit(TAX, 'es', 'medium');
    expect(fit.total).toBe(18);
    expect(fit.fit).toBeLessThan(13);
    expect(fit.rarelyOnBoard.length).toBeGreaterThanOrEqual(5);
    expect(shouldWarnBoardFit(fit)).toBe(true);
  });

  it('given a short list of short words, when estimated, then every word fits and there is no warning', () => {
    const fit = estimateBoardFit(['cat', 'dog', 'sun', 'tree', 'bird', 'fish'], 'en', 'medium');
    expect(fit.fit).toBe(6);
    expect(fit.rarelyOnBoard).toEqual([]);
    expect(shouldWarnBoardFit(fit)).toBe(false);
  });

  it('given fewer than 6 words, when estimated, then there is no warning however they fit', () => {
    expect(shouldWarnBoardFit(estimateBoardFit(['contribuyente', 'administracion'], 'es', 'medium'))).toBe(false);
  });
});
