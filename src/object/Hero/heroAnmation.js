const makeWalkingFrames = (rootFrame = 0) =>{

return{
    duration : 400,
    frames :[

         {time : 0  , frame : rootFrame +1},
         {time : 100, frame : rootFrame},
         {time : 200, frame : rootFrame+1},
         {time : 300, frame : rootFrame+2}

    ]
}

} 

const makeStandingFrames = (rootFrame = 0) => {
    return{
        duration :400,
        frames:[
            {time : 0 , frame : rootFrame},
        ]
    }
}

const makeAttackFrames = (rootFrame = 0) => ({
  duration: 560,
  frames: [
    { time: 0,   frame: rootFrame },      
    { time: 140, frame: rootFrame + 1 },  
    { time: 230, frame: rootFrame + 2 },  
    { time: 320, frame: rootFrame + 3 },  
  ],
});

export const ATTACK_RIGHT = makeAttackFrames(0);
export const ATTACK_LEFT  = makeAttackFrames(4);
export const ATTACK_DOWN  = makeAttackFrames(8);
export const ATTACK_UP    = makeAttackFrames(12);


export const STAND_DOWN = makeStandingFrames(1);
export const STAND_RIGHT = makeStandingFrames(4);
export const STAND_UP = makeStandingFrames(7);
export const STAND_LEFT = makeStandingFrames(10);




export const WALK_DOWN = makeWalkingFrames(0);
export const WALK_UP = makeWalkingFrames(6);
export const WALK_RIGHT = makeWalkingFrames(3);
export const WALK_LEFT = makeWalkingFrames(9);

export const PICK_UP_DOWN = {
    duration :400,
    frames:[
        { time: 0 , frame :12}
    ]
}

