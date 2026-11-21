
class Resources {
    constructor(){
        this.toload ={
          sky: "/sprites/sky.png",
          ground_1:"/sprites/ground_1.png",
          hero:"/sprites/hero-sheet1.png",
          heroAttack: "/sprites/hero_with_sword1.png",
          monster :"/sprites/slime-zombie.png",
          shadow: "/sprites/shadow.png",
          rod:"/sprites/rod.png",
          heart: "/sprites/heart.png",
          flower:"/sprites/flower.png",
          life : "/sprites/life.png",
          bird:"/sprites/corrupted_marsh_bird.png",
          underground_1:"/sprites/underground_1.png",
          underground_2:"/sprites/underground_2.png"
        };
        this.images = {};
        Object.keys(this.toload).forEach(key =>{

          const img = new Image();
          
         const font = new FontFace(
          "Press Start 2P",
          "url(/sprites/font/Press_Start_2P/PressStart2P-Regular.ttf)"
        );
        this.fontPromise = font.load().then(loadedFont => {
          document.fonts.add(loadedFont);
        });

          img.src = this.toload[key];
          this.images[key] = {
            image: img,
            isLoaded: false
          }
          img.onload = () => {
            this.images[key].isLoaded = true;
          }

        })

    } 
}
export const resources = new Resources();
