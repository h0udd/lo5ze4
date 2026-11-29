import { moveTowards } from "../../helpers/moveTowrds";
import { Vector2 } from "../../vector2";
import { GameOpject } from "./gameObject";
import { Sprite } from '../../spritet.js';
import { resources } from '../../resource.js';
import { FramIndexPattern } from '../../frameIndexPatren.js';
import {PICK_UP_DOWN, STAND_DOWN, STAND_LEFT, STAND_RIGHT, STAND_UP, WALK_DOWN, WALK_LEFT, WALK_RIGHT, WALK_UP,ATTACK_RIGHT, ATTACK_LEFT, ATTACK_DOWN, ATTACK_UP,} from '../Hero/heroAnmation.js';
import { UP, DOWN, LEFT, RIGHT } from '../../Input.js';
import { walls, isSpaceFree } from '../../helpers/grid.js';
import { Animations } from '../../animation.js';
import { events } from "../../Event.js";



const ATTACKS = {
  [RIGHT]: { key: "attackRight", stand: "standRight" },
  [LEFT]:  { key: "attackLeft",  stand: "standLeft"  },
  [DOWN]:  { key: "attackDown",  stand: "standDown"  },
  [UP]:    { key: "attackUp",    stand: "standUp"    },
};

const FACING = {
  [RIGHT]: { x: 1,  y: 0 },
  [LEFT]:  { x: -1, y: 0 },
  [DOWN]:  { x: 0,  y: 1 },
  [UP]:    { x: 0,  y: -1 },
};
const HIT_START = 230;        
const DEBUG_HITBOX = true;    
const TURN_DELAY = 150; //can try(80-120)
export class Hero extends GameOpject {
  constructor(x, y) {
    super({
      position: new Vector2(x, y)
    });

    const shadow = new Sprite({
      resource: resources.images.shadow,
      frameSize: new Vector2(32, 32),
      position: new Vector2(-8, -19),
    });
    this.addChild(shadow);
    

    this.body = new Sprite({
      resource: resources.images.hero,
      frameSize: new Vector2(32, 32),
      hFrames: 3,
      vFrames: 8,
      frame: 1,
      position: new Vector2(-8, -20),
      animations: new Animations({
        walkDown: new FramIndexPattern(WALK_DOWN),
        walkUp: new FramIndexPattern(WALK_UP),
        walkLeft: new FramIndexPattern(WALK_LEFT),
        walkRight: new FramIndexPattern(WALK_RIGHT),
        standDown: new FramIndexPattern(STAND_DOWN),
        standUp: new FramIndexPattern(STAND_UP),
        standLeft: new FramIndexPattern(STAND_LEFT),
        standRight: new FramIndexPattern(STAND_RIGHT),
        pickUpDown: new FramIndexPattern(PICK_UP_DOWN),
      })
    });
    this.addChild(this.body);

    this.attackBody = new Sprite({
      resource: resources.images.heroAttack,
      frameSize: new Vector2(64, 40),
      hFrames: 4,
      vFrames: 4,
      position: new Vector2(-19, -19),
      animations: new Animations({
        attackRight: new FramIndexPattern(ATTACK_RIGHT),
        attackLeft:  new FramIndexPattern(ATTACK_LEFT),
        attackDown:  new FramIndexPattern(ATTACK_DOWN),
        attackUp:    new FramIndexPattern(ATTACK_UP),
      }),
    });
    this.attackBody.visible = false;
    this.addChild(this.attackBody);
    this.attackTime = 0;
    this.attackHitSent = false;
    this.lastHitBox = null;
    this.turnTime = 0;
    this.facingDirection = DOWN;
    this.destinationPosition = this.position.duplicate();
    this.itemPickupTime = 0;
    this.itemPickupShall = null;

    events.on("HERO_PICKS_UP_ITEM", this, data => {
      this.onPickUpItem(data);
    });
  }

  step(_delta, root) {
    const { input } = root;

    if (this.attackTime > 0) {
      this.workOnAttack(_delta);
      return;
    }

    if (this.itemPickupTime > 0) {
      this.workOnItemPickup(_delta);
      return;
    }

    const distance = moveTowards(this, this.destinationPosition, 1);
    const hasArrived = distance <= 1;

    if (hasArrived) {                                    
      if (ATTACKS[this.facingDirection] && input.consumeAttack()) {
        this.startAttack();
        return;
      }
      this.tryMove(root, _delta);
    }
    this.tryEmitPosition();
  }

  tryEmitPosition() {
    if (this.lastX === this.position.x && this.lastY === this.position.y) {
      return;
    }
    this.lastX = this.position.x;
    this.lastY = this.position.y;
    events.emit("HERO_POSITION", this.position);
  }

  playStand() {
  const stand = ATTACKS[this.facingDirection].stand;
  this.body.animations.play(stand);
}
 tryMove(root, delta) {
  const { input } = root;

  if (!input.direction) {
    this.turnTime = 0;
    this.playStand();
    return;
  }
  if (input.direction !== this.facingDirection) {
    this.facingDirection = input.direction;
    this.turnTime = TURN_DELAY;
    this.playStand();
    return;
  }
  if (this.turnTime > 0) {
    this.turnTime -= delta;
    this.playStand();
    return;
  }

  let nexX = this.destinationPosition.x;
  let nexY = this.destinationPosition.y;
  const gridSize = 16;

  if (input.direction === DOWN)  { nexY += gridSize; this.body.animations.play("walkDown"); }
  if (input.direction === UP)    { nexY -= gridSize; this.body.animations.play("walkUp"); }
  if (input.direction === LEFT)  { nexX -= gridSize; this.body.animations.play("walkLeft"); }
  if (input.direction === RIGHT) { nexX += gridSize; this.body.animations.play("walkRight"); }

  if (isSpaceFree(walls, nexX, nexY)) {
    this.destinationPosition.x = nexX;
    this.destinationPosition.y = nexY;
  }
}

  onPickUpItem({ image, position }) {
    this.destinationPosition = position.duplicate();
    this.itemPickupTime = 2500;

    this.itemPickupShall = new GameOpject({});
    this.itemPickupShall.addChild(new Sprite({
      resource: image,
      position: new Vector2(0, -18)
    }));
    this.addChild(this.itemPickupShall);
  }

  workOnItemPickup(dalta) {
    this.itemPickupTime -= dalta;
    this.body.animations.play("pickUpDown");

    if (this.itemPickupTime <= 0) {
      this.itemPickupShall.destroy();
    }
  }

  startAttack() {
    const { key } = ATTACKS[this.facingDirection];
    const anim = this.attackBody.animations;
    anim.activeKey = key;
    anim.patterns[key].currentTime = 0;
    this.attackBody.frame = anim.frame;
    this.attackTime = ATTACK_RIGHT.duration;
    this.body.visible = false;
    this.attackBody.visible = true;
    this.attackHitSent = false;   
    this.lastHitBox = null;
  }

  workOnAttack(delta) {
  this.attackTime -= delta;
  const elapsed = ATTACK_RIGHT.duration - this.attackTime;   
  if (!this.attackHitSent && elapsed >= HIT_START) {
    this.attackHitSent = true;                    
    this.lastHitBox = this.getAttackBox();
    events.emit("HERO_ATTACK", this.lastHitBox);
    console.log("HERO_ATTACK", this.lastHitBox);  
  }

  if (this.attackTime <= 0) {
    this.attackTime = 0;
    this.lastHitBox = null;
    this.attackBody.visible = false;
    this.body.visible = true;
    this.body.animations.play(ATTACKS[this.facingDirection].stand);
  }
}

 getAttackBox() {
  const d = FACING[this.facingDirection];
  return {
    x: this.position.x + d.x * 16 - 4,   
    y: this.position.y + d.y * 16 - 4,
    w: 24,
    h: 24,
    damage: 1,
  };
}

}