/** The hot bomb in the air and in somebody's hands, with a hoop round whoever is next. */
import * as THREE from 'three';
import type { HotView } from '@/shared/v2/blast/types';
import type { Fx } from '@/shared/v2/types';
import { buzz, sfx } from '../../sound';
import { ease, rand } from '../kit';
import type { Backstage } from '../show';

const AIR = 0.5;
const R = 0.4;
/** They hug it: eyes just over the top, and in sight even on the tallest pillar. */
const HUG = { y: 0.6, z: 0.82 };
const HEAT = ['#4a4478', '#a5305f', '#ff3d5a'].map((c) => new THREE.Color(c));
const GLOW = new THREE.Color('#fff6a8');
/** Seconds between beeps. */
const BEEP = [0.8, 0.4, 0.17];

export class HotBombShow {
  readonly root = new THREE.Group();
  private readonly bomb = new THREE.Group();
  private readonly hoop: THREE.Mesh;
  private readonly spark: THREE.Mesh;
  private readonly brows: THREE.Mesh[];
  private readonly paint;
  private hot: HotView | null = null;
  private me = '';
  private readonly from = new THREE.Vector3();
  private readonly to = new THREE.Vector3();
  private flown = 1;
  private beep = 0;

  constructor(private readonly on: Backstage) {
    const { kit } = on;
    this.paint = kit.toon('#4a4478');
    const ball = new THREE.Mesh(kit.geo('hotBall', () => new THREE.SphereGeometry(R, 36, 26)), this.paint);
    kit.outline(ball, 0.05);
    const cap = new THREE.Mesh(kit.geo('hotCap', () => new THREE.CylinderGeometry(0.12, 0.14, 0.12, 24)), kit.toon('#5b5680'));
    cap.position.y = R + 0.02;
    kit.outline(cap, 0.035);
    // Two eyes and no cheeks, so nobody takes it for a second head.
    const part = (geo: THREE.BufferGeometry, color: string, x: number, y: number, z: number) => {
      const m = new THREE.Mesh(geo, kit.toon(color));
      m.position.set(x, y, z);
      this.bomb.add(m);
      return m;
    };
    for (const s of [-1, 1]) {
      part(kit.geo('hotEye', () => new THREE.SphereGeometry(0.115, 22, 16)), '#ffffff', s * 0.14, 0.05, R - 0.07).scale.set(1, 1.15, 0.6);
      part(kit.geo('hotPupil', () => new THREE.SphereGeometry(0.052, 16, 12)), '#12121f', s * 0.115, 0.04, R + 0.01);
    }
    this.brows = [-1, 1].map((s) => part(kit.box(0.24, 0.07, 0.08, 0.03), '#12121f', s * 0.15, 0.2, R - 0.02));
    this.spark = new THREE.Mesh(kit.geo('hotSpark', () => new THREE.OctahedronGeometry(0.13)), new THREE.MeshBasicMaterial({ color: '#fff000' }));
    this.spark.position.y = R + 0.18;
    this.bomb.add(ball, cap, this.spark);
    this.hoop = new THREE.Mesh(kit.geo('hoop', () => new THREE.TorusGeometry(0.82, 0.07, 12, 48)), kit.toon('#ff3d5a'));
    kit.outline(this.hoop, 0.035);
    this.root.add(this.bomb, this.hoop);
    this.root.visible = false;
  }

  sync(hot: HotView | null, me: string): void {
    const was = this.hot;
    this.hot = hot;
    this.me = me;
    if (was && was.seat !== hot?.seat) this.drop(was.seat);
    this.root.visible = !!hot;
    if (!hot) return;
    this.brows.forEach((m, i) => { m.rotation.z = (i ? 1 : -1) * (0.15 + hot.heat * 0.22); });
    if (was?.seat === hot.seat) return;
    // It flies from wherever it is, so a lost message never leaves it with the wrong person.
    this.from.copy(was ? this.bomb.position : this.above(hot.seat, this.to).setY(this.to.y + 7));
    this.flown = 0;
    sfx.whoosh();
  }

  fx(f: Extract<Fx, { k: 'bomb' }>, me: string): void {
    if (f.what !== 'blow') return;
    const c = this.on.people.get(f.id);
    if (!c) return;
    const { x, y, z } = c.root.position;
    this.on.bits.burst({ x, y: y + 1.6, z }, ['#ff3d5a', '#ffd84d', '#4d4864', '#ffffff'], 60, 7, -5, 1.3);
    c.hop(7);
    sfx.boom();
    this.on.shake(f.id === me ? 1 : 0.7);
    if (f.id === me) buzz([60, 40, 140]);
    const thrower = f.from ? this.on.people.get(f.from) : undefined;
    thrower?.emote('laugh');
  }

  private above(id: string, out: THREE.Vector3): THREE.Vector3 {
    const c = this.on.people.get(id);
    return c ? out.copy(c.root.position).setY(c.root.position.y + HUG.y).setZ(c.root.position.z + HUG.z) : out;
  }
  private drop(id: string): void {
    const c = this.on.people.get(id);
    if (c) c.holding = false;
  }

  tick(dt: number, t: number): void {
    const { hot, bomb } = this;
    if (!hot) return;
    this.above(hot.seat, this.to);
    if (this.flown < 1) {
      this.flown = Math.min(1, this.flown + dt / AIR);
      const k = this.flown;
      bomb.position.lerpVectors(this.from, this.to, k);
      bomb.position.y += Math.sin(k * Math.PI) * 1.1;
      bomb.position.z += Math.sin(k * Math.PI) * 1.3;
      bomb.rotation.set(0, 0, (1 - k) * -Math.PI * 2);
      if (k === 1) {
        sfx.drop();
        this.on.people.get(hot.seat)?.hop(3.5);
        if (hot.seat === this.me) { buzz([30, 30, 60]); this.on.shake(0.45); }
      }
    } else {
      bomb.position.copy(this.to);
      bomb.rotation.z = Math.sin(t * (6 + hot.heat * 12)) * (0.05 + hot.heat * 0.06);
      const c = this.on.people.get(hot.seat);
      if (c) c.holding = true;
    }
    const pulse = 0.5 + Math.sin(t * (5 + hot.heat * 9)) * 0.5;
    bomb.scale.setScalar(1 + pulse * (0.04 + hot.heat * 0.07));
    this.paint.color.copy(HEAT[hot.heat]).lerp(GLOW, hot.heat === 2 ? pulse * 0.6 : 0);
    this.spark.rotation.set(t * 9, t * 7, 0);
    this.spark.scale.setScalar(0.8 + Math.sin(t * 31) * 0.3);
    if (Math.random() < dt * (this.on.quiet ? 2 : 14)) this.on.bits.burst({ x: bomb.position.x + rand(-0.05, 0.05), y: bomb.position.y + R + 0.2, z: bomb.position.z }, ['#fff000', '#ff9d5c'], 1, 1.6, -2, 0.6);

    const next = this.on.people.get(hot.aim);
    this.hoop.visible = !!next;
    if (next) {
      const p = next.root.position;
      this.hoop.position.lerp(this.probe.set(p.x, p.y + 0.62 + Math.sin(t * 5) * 0.1, p.z), this.hoop.position.lengthSq() ? ease(12, dt) : 1);
      this.hoop.rotation.x = Math.PI / 2 - 0.3 + Math.sin(t * 4) * 0.08;
    }
    // Only the two it is about hear it tick.
    this.beep -= dt;
    if (this.beep <= 0 && (hot.seat === this.me || hot.aim === this.me)) {
      this.beep = BEEP[hot.heat];
      sfx.tick(hot.heat === 2);
    }
  }
  private readonly probe = new THREE.Vector3();

  clear(): void {
    if (this.hot) this.drop(this.hot.seat);
    this.hot = null;
    this.root.visible = false;
  }
}
