import { describe, expect, it } from 'vitest';
import { buildQrMatrix, qrMatrixFromSvg, qrTableHtml } from '../qrTable';

describe('qrMatrixFromSvg', () => {
  it('Given a QR path of runs, When parsed, Then each run lights its cells and nothing else', () => {
    const svg = '<svg viewBox="0 0 3 3"><path fill="#FFFFFF" d="M0,0 h3v3H0z"></path><path fill="#000000" d="M0 0h2v1H0zM2 1h1v1H2zM0 2h1v1H0z"></path></svg>';
    expect(qrMatrixFromSvg(svg)).toEqual([
      [true, true, false],
      [false, false, true],
      [true, false, false],
    ]);
  });

  it('Given markup with no view box, When parsed, Then it gives nothing rather than a broken code', () => {
    expect(qrMatrixFromSvg('<svg></svg>')).toBeNull();
  });
});

describe('buildQrMatrix', () => {
  it('Given a join link, When encoded, Then it is a square code with the three finder squares', async () => {
    const m = (await buildQrMatrix('https://www.lexiclash.live/en/join/QX7K2M'))!;
    const n = m.length;
    expect(n).toBeGreaterThanOrEqual(21);
    expect(m.every((row) => row.length === n)).toBe(true);
    const finder = (r: number, c: number) => [0, 6].every((d) => m[r][c + d] && m[r + d][c] && m[r + 6][c + d] && m[r + d][c + 6]);
    expect(finder(0, 0)).toBe(true);
    expect(finder(0, n - 7)).toBe(true);
    expect(finder(n - 7, 0)).toBe(true);
  });
});

describe('qrTableHtml', () => {
  it('Given a matrix, When drawn, Then every module is a cell inside a white quiet zone, dark ones filled', () => {
    const html = qrTableHtml([[true, false], [false, true]], { cell: 4, quiet: 1 });
    expect(html.match(/<td /g)).toHaveLength(16);
    expect(html.match(/bgcolor="#111111"/g)).toHaveLength(2);
    expect(html).toContain('role="img"');
  });

  it('Given a Hebrew email, When the code is drawn, Then its cells stay left to right so it is not mirrored', () => {
    expect(qrTableHtml([[true]])).toMatch(/^<table dir="ltr"/);
  });
});
