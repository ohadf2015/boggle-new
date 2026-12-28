/** The boss of Blast Run: a mountain of a marshmallow behind the tower. It flinches at every word and falls apart when the wave is won. */
import { Character as Person } from '../character';
import type { Backstage } from '../show';

const SIZE = 1.62;
const COAT = '#b48cff';

export class Boss {
  private readonly who: Person;
  private up = false;
  private sulk = 0;

  constructor(private readonly on: Backstage, private readonly x: number, private readonly y: number, private readonly z: number) {
    this.who = new Person(on.kit, COAT);
    this.who.wear({ color: 7, hat: 0 }, true);
    this.who.rim('#ff3d6e');
    this.who.root.scale.setScalar(SIZE);
    this.who.root.visible = false;
    this.who.floor = y;
    on.scene.add(this.who.root);
  }

  /** Come crashing in, or go away for good. */
  show(on: boolean): void {
    if (on === this.up) return;
    this.up = on;
    if (on) {
      this.who.root.visible = true;
      this.who.dropIn(this.x, this.z);
      this.who.mood('grr');
      return;
    }
    if (this.who.root.visible && !this.on.quiet) for (let i = 0; i < 3; i++) this.on.bits.burst({ x: this.x, y: this.y + 1 + i * 0.8, z: this.z + 1 }, [COAT, '#ffd84d', '#ff3d6e'], 30, 7);
    this.who.root.visible = false;
  }

  /** 1: fresh, 0: beaten. It loses the crown halfway and looks worse for wear near the end. */
  health(left: number): void {
    const worn = left < 0.25 ? 2 : left < 0.55 ? 1 : 0;
    if (worn === this.worn) return;
    if (worn > this.worn && this.up && !this.on.quiet) this.on.bits.burst({ x: this.x, y: this.y + 2.6, z: this.z + 1 }, ['#ffd84d', '#fff6a8'], 34, 6);
    this.worn = worn;
    this.who.wear({ color: 7, hat: 0 }, worn === 0);
    this.who.mess(worn === 2 ? 'soot' : null);
  }
  private worn = 0;

  hurt(hard: boolean): void {
    if (!this.up) return;
    this.sulk = 0.9;
    this.who.mood('cry');
    this.who.hop(hard ? 6 : 3);
  }
  laugh(): void {
    if (this.up) this.who.emote('laugh');
  }

  tick(dt: number, t: number): void {
    if (!this.who.root.visible) return;
    if (this.sulk > 0 && (this.sulk -= dt) <= 0) this.who.mood('grr');
    if (this.who.tick(dt, t)) this.on.shake(1);
  }

}
