/**
 * Rasterize a live avatar SVG to PNG so Higgsfield can anchor a glow-up to the
 * user's OWN avatar (passed as the `--image` reference).
 *
 * Design: operate on the already-rendered DOM `<svg>` (the avatar is on screen
 * when the user taps "Glow Up"), not a server-side re-render — this avoids
 * re-instantiating AvatarRenderer's context hooks in a headless environment.
 *
 * `serializeAvatarSvg` is pure and testable; `rasterizeSvgToPngBlob` needs the
 * browser canvas and is guarded for non-browser contexts.
 *
 * See docs/superpowers/specs/2026-06-20-higgsfield-avatar-system-design.md (Track B).
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Serialize a rendered avatar `<svg>` into standalone markup:
 *  - clones (never mutates the live element),
 *  - ensures the SVG xmlns (required for standalone parsing / Image src),
 *  - strips baked `<animate>` so the snapshot is a single static frame.
 */
export function serializeAvatarSvg(svgEl: SVGSVGElement): string {
  const clone = svgEl.cloneNode(true) as SVGSVGElement;

  if (!clone.getAttribute('xmlns')) {
    clone.setAttribute('xmlns', SVG_NS);
  }

  clone.querySelectorAll('animate, animateTransform, animateMotion').forEach((node) => {
    node.parentNode?.removeChild(node);
  });

  return new XMLSerializer().serializeToString(clone);
}
