import { moveTowards } from "../../helpers/moveTowrds";
import { rectsOverlap } from "../../helpers/collision.js";
import { GameOpject } from "./gameObject";
import { Sprite } from '../../spritet.js';
import { resources } from '../../resource.js';
import { DOWN } from '../../Input.js';
import { events } from "../../Event.js";
import { Vector2 } from "../../vector2.js";

const DEBUG_MONSTER_BOX = true;  

export class Monster extends GameOpject {
  constructor(x, y, config) {
    super({ position: new Vector2(x, y) });

    this.addChild(new Sprite({
      resource: resources.images.shadow,
      frameSize: new Vector2(32, 32),
      position: config.shadowOffset ?? new Vector2(-8, -19),
    }));

    this.body = new Sprite({
      resource: config.image,
      frameSize: config.frameSize ?? new Vector2(32, 32),
      hFrames: config.hFrames,
      vFrames: config.vFrames,
      frame: config.frame ?? 0,
      position: config.bodyOffset ?? new Vector2(-8, -20),
      animations: config.animations,
    });
    this.addChild(this.body);

    this.facingDirection = DOWN;
    this.destinationPosition = this.position.duplicate();
    this.speed = config.speed ?? 0.3;
    this.chaseRange = config.chaseRange ?? 16 * 8;
    this.heroPosition = null;
    this.hitCooldown = 0;
    this.health = config.health ?? 3;                           
    this.hitFlashTime = 0;   

    events.on("HERO_POSITION", this, pos => {
      this.heroPosition = pos;
    });
  }

 
  ready() {
  events.on("HERO_ATTACK", this, box => {
    const myBox = { x: this.position.x, y: this.position.y, w: 16, h: 16 };
    console.log("zombie got attack | zombie:", myBox, "| attack:", box, "| overlap:", rectsOverlap(box, myBox));
    if (rectsOverlap(box, myBox)) {
      this.takeHit(box.damage);
    }
  });
}


    takeHit(damage) {
    this.health -= damage;
    this.hitFlashTime = 200;                  
    console.log("monster hit! health:", this.health);
    if (this.health <= 0) {
      this.destroy();                         
    }
  }


    updateHitFlash(delta) {
    if (this.hitFlashTime <= 0) return;
    this.hitFlashTime -= delta;
    this.body.visible =
      this.hitFlashTime <= 0 || Math.floor(this.hitFlashTime / 60) % 2 === 0;
  }


  chase() {}

  step(delta, root) {
    this.updateHitFlash(delta);  
    if (this.hitCooldown > 0) this.hitCooldown -= delta;

    moveTowards(this, this.destinationPosition, this.speed);

    const hasArrived =
      this.position.x === this.destinationPosition.x &&
      this.position.y === this.destinationPosition.y;

    if (hasArrived) this.chase();
    this.checkHitHero();
  }

  getHeroDistance() {
    if (!this.heroPosition) return null;
    const dx = this.heroPosition.x - this.position.x;
    const dy = this.heroPosition.y - this.position.y;
    return { dx, dy, dist: Math.hypot(dx, dy) };
  }

  checkHitHero() {
    const info = this.getHeroDistance();
    if (!info || this.hitCooldown > 0) return;

    if (info.dist < 10) {
      events.emit("MONSTER_HITS_HERO", this);
      this.hitCooldown = 1000;
    }
  }


    draw(ctx, x, y) {
    super.draw(ctx, x, y);
    if (!DEBUG_MONSTER_BOX) return;
    ctx.strokeStyle = "cyan";
    ctx.strokeRect(x + this.position.x + 0.5, y + this.position.y + 0.5, 15, 15);
  }
  
}