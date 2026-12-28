/**
 * The classroom theme hangs on this <html> attribute. A `html:has(...)` selector here
 * makes Chrome restyle the whole page on every tap that adds or focuses anything, site-wide.
 */
export const EDU_SKY_ROOT_ATTR = 'data-edu-sky';

/** Themes a server-rendered classroom page before its first paint. */
export const EDU_SKY_ROOT_SCRIPT = `document.documentElement.setAttribute('${EDU_SKY_ROOT_ATTR}','')`;

let mounted = 0;

export function holdEduSkyRoot(): () => void {
  mounted += 1;
  document.documentElement.setAttribute(EDU_SKY_ROOT_ATTR, '');
  return () => {
    mounted -= 1;
    if (mounted === 0) document.documentElement.removeAttribute(EDU_SKY_ROOT_ATTR);
  };
}
