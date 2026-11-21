import { events } from './Event.js';

export const LEFT = "LEFT";
export const RIGHT = "RIGHT";
export const UP = "UP";
export const DOWN = "DOWN";

export class Input {
    constructor() {
        this.heldDirections = [];
        this.attackPressedAt = -Infinity;
        this.spaceAction =() => {console.log("space!")};
        this.zeroAction = () => { console.log("zero!") };

        document.addEventListener("keydown", (e) => {
            if (e.code === "ArrowUp" || e.code === "KeyW") {
                this.onArrowPressed(UP);
            }
            if (e.code === "ArrowDown" || e.code === "KeyS") {
                this.onArrowPressed(DOWN);
            }
            if (e.code === "ArrowLeft" || e.code === "KeyA") {
                this.onArrowPressed(LEFT);
            }
            if (e.code === "ArrowRight" || e.code === "KeyD") {
                this.onArrowPressed(RIGHT);
            }
          
            if (e.code === "KeyQ") {
             events.emit("CHANGE_LEVEL_REQUESTED",{name :"ground_1"});
             }
              if (e.code === "KeyE") {
             events.emit("CHANGE_LEVEL_REQUESTED",{name :"underground_1"});
             }
            
              if (e.code === "Space") {
              this.spaceAction();             
             }
             if (e.code === "KeyC") {
              events.emit("INTERACTION");
            }
           if (e.code === "Digit0" || e.code === "Numpad0") {
             this.zeroAction();
           }
           if (e.code === "Equal" || e.code === "NumpadAdd") {
            events.emit("CHANGE_LIFE", { amount: -1 });
            }
           if (e.code === "Minus" || e.code === "NumpadSubtract") {
            events.emit("CHANGE_LIFE", { amount: 1 });
             }
            if (e.code === "KeyX" && !e.repeat) {
             this.attackPressedAt = performance.now();
          }

        });

        document.addEventListener("keyup", (e) => {
            if (e.code === "ArrowUp" || e.code === "KeyW") {
                this.onArrowReleased(UP);
            }
            if (e.code === "ArrowDown" || e.code === "KeyS") {
                this.onArrowReleased(DOWN);
            }
            if (e.code === "ArrowLeft" || e.code === "KeyA") {
                this.onArrowReleased(LEFT);
            }
            if (e.code === "ArrowRight" || e.code === "KeyD") {
                this.onArrowReleased(RIGHT);
            }

        });
    }

    get direction() {
        return this.heldDirections[0];
    }

    onArrowPressed(direction) {
        if (this.heldDirections.indexOf(direction) === -1) {

            this.heldDirections.unshift(direction);
        }
    }

    onArrowReleased(direction) {
        const index = this.heldDirections.indexOf(direction);
        if (index === -1) {
            return;
        }
        this.heldDirections.splice(index, 1);
    }

    consumeAttack() {
      const ok = performance.now() - this.attackPressedAt < 250;
      this.attackPressedAt = -Infinity;
       return ok;
}

}
