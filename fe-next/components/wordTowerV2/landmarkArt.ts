import { Assets, Container, Sprite, type Texture } from 'pixi.js';
import { LANDMARKS, landmarkReveal, landmarkSrc } from '@/lib/wordTowerV2/landmarks';
import logger from '@/utils/logger';

/** Share of the stage width a landmark spans: big enough to be an event, behind the tower. */
const WIDTH_SHARE = 0.55;
/** Navy tint of a landmark not reached yet. */
const SHADOW = 0x0a0e28;

/** The sky landmarks. Art loads only once its floor is about to come into view. */
export class LandmarkLayer {
  readonly container = new Container();
  private readonly sprites = new Map<string, Sprite | 'loading'>();

  /** `yAt` maps a floor to screen y, with the same parallax as the other sky props. */
  update(w: number, h: number, floors: number, yAt: (floor: number) => number, ts: number, reducedMotion: boolean): void {
    for (const l of LANDMARKS) {
      const y = yAt(l.floor);
      const reveal = landmarkReveal(l.id, floors);
      const near = reveal !== 'hidden' && y > -h && y < h * 1.5;
      const s = this.sprites.get(l.id);
      if (!s) {
        if (near) this.load(l.id);
        continue;
      }
      if (s === 'loading') continue;
      s.visible = near;
      if (!near) continue;
      s.tint = reveal === 'shadow' ? SHADOW : 0xffffff;
      s.alpha = reveal === 'shadow' ? 0.6 : 1;
      s.scale.set((w * WIDTH_SHARE) / s.texture.width);
      s.position.set(w / 2 + l.side * w * 0.26, y + (reducedMotion ? 0 : Math.sin(ts / 1400) * 6));
    }
  }

  private load(id: (typeof LANDMARKS)[number]['id']): void {
    this.sprites.set(id, 'loading');
    // A missing picture only costs scenery; it stays 'loading' so it is not refetched every frame.
    void Assets.load<Texture>(landmarkSrc(id))
      .then((texture) => {
        if (this.container.destroyed) return;
        const sprite = new Sprite(texture);
        sprite.anchor.set(0.5);
        this.sprites.set(id, this.container.addChild(sprite));
      })
      .catch((err) => logger.warn('[word-tower] landmark art failed', id, err));
  }
}
