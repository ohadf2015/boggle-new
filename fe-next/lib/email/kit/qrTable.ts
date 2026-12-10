/**
 * A QR code an email can show with images turned off: one table cell per module.
 * The modules come from qrcode.react (already shipped for the projector and join slips), rendered to SVG on the server
 * and read back from its path, so the email and the screens encode links the same way.
 */
import { NEO_COLORS } from './neoEmail';

export type QrMatrix = boolean[][];

const RUN = /M(\d+)[ ,](\d+) ?h(\d+)v1H\d+z/g;

/** Reads the dark-module runs of a qrcode.react SVG back into rows of cells. Null when the markup is not a QR. */
export function qrMatrixFromSvg(svg: string): QrMatrix | null {
  const box = svg.match(/viewBox="0 0 (\d+) \1"/);
  const paths = [...svg.matchAll(/<path[^>]*\sd="([^"]*)"/g)];
  if (!box || paths.length === 0) return null;
  const n = Number(box[1]);
  const m: QrMatrix = Array.from({ length: n }, () => Array<boolean>(n).fill(false));
  for (const [, x, y, w] of paths[paths.length - 1][1].matchAll(RUN)) {
    const row = m[Number(y)];
    if (!row) return null;
    for (let i = Number(x); i < Number(x) + Number(w) && i < n; i++) row[i] = true;
  }
  return m;
}

/** The modules for `text`, or null when the QR library cannot be loaded (the email then goes without the code). */
export async function buildQrMatrix(text: string): Promise<QrMatrix | null> {
  try {
    const [{ createElement }, { renderToStaticMarkup }, { QRCodeSVG }] = await Promise.all([
      import('react'),
      import('react-dom/server'),
      import('qrcode.react'),
    ]);
    return qrMatrixFromSvg(renderToStaticMarkup(createElement(QRCodeSVG, { value: text, level: 'M', marginSize: 0 })));
  } catch {
    return null;
  }
}

/** The matrix as a table: `cell` px per module and a `quiet` module border, which scanners need. */
export function qrTableHtml(m: QrMatrix, { cell = 5, quiet = 4, label = '' }: { cell?: number; quiet?: number; label?: string } = {}): string {
  const n = m.length + quiet * 2;
  const dark = (r: number, c: number) => m[r - quiet]?.[c - quiet] === true;
  const rows: string[] = [];
  for (let r = 0; r < n; r++) {
    let cells = '';
    for (let c = 0; c < n; c++) cells += `<td width="${cell}" height="${cell}"${dark(r, c) ? ` bgcolor="${NEO_COLORS.black}"` : ''}></td>`;
    rows.push(`<tr>${cells}</tr>`);
  }
  const size = n * cell;
  return `<table dir="ltr" role="img" aria-label="${label.replace(/"/g, '&quot;')}" cellpadding="0" cellspacing="0" border="0" width="${size}" align="center" bgcolor="${NEO_COLORS.white}" style="width:${size}px;border-collapse:collapse;font-size:0;line-height:0;table-layout:fixed;">${rows.join('')}</table>`;
}
