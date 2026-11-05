import { FramIndexPattern } from '../../../frameIndexPatren.js';
import { Animations } from '../../../animation.js';
import { STAND_DOWN, STAND_LEFT, STAND_RIGHT, STAND_UP, WALK_DOWN, WALK_LEFT, WALK_RIGHT, WALK_UP } from '../heroAnmation.js';
import { UP, DOWN, LEFT, RIGHT } from '../../../Input.js';
import { walls, isSpaceFree } from '../../../helpers/grid.js';
import { Monster } from '../monster.js';
import { resources } from '../../../resource.js';
import { Vector2 } from '../../../vector2.js';


export class Zombie extends Monster {
  constructor(x, y) {
    super(x, y, {
      image: resources.images.monster,
      hFrames: 3,
      vFrames: 8,
      frame: 1,
      speed: 0.3,
      chaseRange: 16 * 8,
      animations: new Animations({
        walkDown: new FramIndexPattern(WALK_DOWN),
        walkUp: new FramIndexPattern(WALK_UP),
        walkLeft: new FramIndexPattern(WALK_LEFT),
        walkRight: new FramIndexPattern(WALK_RIGHT),
        standDown: new FramIndexPattern(STAND_DOWN),
        standUp: new FramIndexPattern(STAND_UP),
        standLeft: new FramIndexPattern(STAND_LEFT),
        standRight: new FramIndexPattern(STAND_RIGHT),
      }),
    });
  }

  chase() {
    const info = this.getHeroDistance();
    if (!info) return;
    const { dx, dy, dist } = info;


    if (dist > this.chaseRange || dist < 30) {
      this.playStand();
      return;
    }

    const size = 16;
    const stepX = { x: Math.sign(dx) * size, y: 0 };
    const stepY = { x: 0, y: Math.sign(dy) * size };

    const options = Math.abs(dx) > Math.abs(dy) ? [stepX, stepY] : [stepY, stepX];

    for (const s of options) {
      if (s.x === 0 && s.y === 0) continue;

      const nextX = this.destinationPosition.x + s.x;
      const nextY = this.destinationPosition.y + s.y;

      if (isSpaceFree(walls, nextX, nextY)) {
        this.destinationPosition.x = nextX;
        this.destinationPosition.y = nextY;
        this.playWalk(s);
        return;
      }
    }
    this.playStand();
  }

  playWalk(s) {
    if (s.x > 0) { this.facingDirection = RIGHT; this.body.animations.play("walkRight"); }
    if (s.x < 0) { this.facingDirection = LEFT;  this.body.animations.play("walkLeft"); }
    if (s.y > 0) { this.facingDirection = DOWN;  this.body.animations.play("walkDown"); }
    if (s.y < 0) { this.facingDirection = UP;    this.body.animations.play("walkUp"); }
  }

  playStand() {
    if (this.facingDirection === LEFT)  this.body.animations.play("standLeft");
    if (this.facingDirection === RIGHT) this.body.animations.play("standRight");
    if (this.facingDirection === UP)    this.body.animations.play("standUp");
    if (this.facingDirection === DOWN)  this.body.animations.play("standDown");
  }
}