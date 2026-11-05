import { Monster } from "../monster.js";
import { Vector2 } from "../../../vector2.js";
import { resources } from '../../../resource.js';
import { FramIndexPattern } from '../../../frameIndexPatren.js';
import { Animations } from '../../../animation.js';

const FLY_LEFT = {
  duration: 400,
  frames: [
    { time: 0, frame: 0 },
    { time: 100, frame: 1 },
    { time: 200, frame: 2 },
    { time: 300, frame: 3 },
  ],
};
const FLY_RIGHT = {
  duration: 400,
  frames: [
    { time: 0, frame: 4 },
    { time: 100, frame: 5 },
    { time: 200, frame: 6 },
    { time: 300, frame: 7 },
  ],
};

export class Bird extends Monster {
  constructor(x, y) {
    super(x, y, {
      image: resources.images.bird,
      hFrames: 4,
      vFrames: 2,
      frameSize: new Vector2(35,29),
      frame: 0,
      speed: 0.6,
      chaseRange: 16 * 12,
      bodyOffset: new Vector2(-8, -34),   
      shadowOffset: new Vector2(-8, -19),
      animations: new Animations({
        flyLeft: new FramIndexPattern(FLY_LEFT),
        flyRight: new FramIndexPattern(FLY_RIGHT),
      }),
    });
    this.body.animations.play("flyLeft"); 
  }

  chase() {
    const info = this.getHeroDistance();
    if (!info) return;
    const { dx, dy, dist } = info;

    if (dist > this.chaseRange || dist < 12) return;

    const step = 4;
    this.destinationPosition.x = this.position.x + Math.sign(dx) * Math.min(step, Math.abs(dx));
    this.destinationPosition.y = this.position.y + Math.sign(dy) * Math.min(step, Math.abs(dy));

    this.body.animations.play(dx < 0 ? "flyLeft" : "flyRight");
  }
}