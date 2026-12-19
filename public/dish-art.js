// Small recipe illustrations in the same 72-unit coordinate system as the other icons.
(function(){
  const ink='#492922',cream='#fff4d2',red='#e84a25',gold='#ffbb46',green='#72aa42',
        brown='#a94c2c',white='#fffdf3',blue='#3689ad',dark='#672f27';
  // Sauce, principal ingredients, garnish
  const stirFry={
    tofu:[red,cream,'#ffda9c',green], chicken:[brown,'#e69245','#fac379',red],
    pork:['#e8b562','#c16437','#f4ad7e',green], strips:['#ba4c28','#f39853',dark,green],
    chiliFish:[red,cream,'#fad995',dark], sourFish:[gold,white,'#c6b943',green],
    ribs:[dark,brown,'#dc6c44',cream], braise:['#7f3020','#c34c24','#e57941',green],
    fried:['#e47024',gold,'#ffdd80','#da5724'], veggies:['#a84c25','#6e4066',gold,green],
    stew:['#ab582d','#ef9a42',dark,cream],bigpan:['#cc5026','#ffd864','#e6995e',green],
    poached:['#ebbe6c',cream,'#ffe6a2',green], stinky:['#c96633','#46312e','#654336',red]
  };
  const noodles={
    sesame:['#a3582b','#f5b14b'], beef:['#f4c772',cream], sauce:['#ae6031','#ffdc87'],
    dan:['#e45323','#ffcb61'], shaved:['#bc5429',cream], snail:['#db4926',white],
    riceNoodles:['#edbb76',white], yunnan:['#ffdc7a','#fffbe3']
  };
  window.DishArt=function(c,key){
    function paint(p,fill,stroke,w){
      if(fill){c.fillStyle=fill;c.fill(p);}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p);}
    }
    function path(d,fill,stroke=ink,w=1.7){paint(new Path2D(d),fill,stroke,w);}
    function oval(x,y,rx,ry,fill,stroke=ink,w=1.7,angle=0){
      const p=new Path2D();p.ellipse(x,y,rx,ry,angle,0,2*Math.PI);paint(p,fill,stroke,w);
    }
    function at(x,y,angle,draw){
      c.save();c.translate(x,y);c.rotate(angle);draw();c.restore();
    }
    function sprinkle(color,y=31){
      for(const [x,dy] of [[21,3],[29,-6],[38,7],[45,-4],[50,3],[32,0]])
        oval(x,y+dy,2.45,1.1,color,ink,.6,x%3-1);
    }
    function steam(){
      path('M25 16Q20 13 25 8 M36 13C40 9 32 9 36 4 M47 16Q43 12 47 8',null,'#fff9e7',2.7);
    }
    function plate(sauce=cream){
      oval(36,41,30,16,white);
      oval(36,40,26,12,sauce,blue,1.2);
    }
    function bowl(soup,pot=false){
      const body=pot?'#a34c31':white;
      path('M25 55V61Q36 65 47 61V55Z',body);
      if(pot)path('M12 32C0 25 0 41 13 40M60 32C72 25 72 41 59 40',null,ink,4);
      path('M7 31Q11 59 36 59Q61 59 65 31Z',body);
      path('M12 43Q36 55 60 43',null,pot?gold:blue,2.4);
      oval(36,30,29,14,pot?'#773926':white);
      oval(36,31,25,10,soup,ink,1.2);
    }
    if(key==='hotpot'){
      bowl('#c93218',true);
      path('M28 21V41M44 21V41M13 27H59M13 35H59',null,dark,3.5);
      path('M28 21V41M44 21V41M13 27H59M13 35H59',null,gold,1.8);
      oval(36,31,3,2.6,cream);oval(52,31,3,2,red);
      sprinkle(green);steam();
    }else if(key==='duck'){
      plate();
      path('M12 39Q14 14 36 15C55 16 63 35 52 41Q28 52 12 39Z','#bb4822');
      path('M20 29Q23 21 34 21',null,gold,3);
      path('M45 33L54 23C51 15 58 14 59 19C66 19 64 26 57 25L49 37Z',cream);
      path('M53 29C44 24 29 32 36 41C41 47 52 40 53 29Z','#dc6728');
      path('M17 43L29 47M16 46L25 49',null,green,2.7);
    }else if(key==='skewer'||key==='haw'){
      const haw=key==='haw';
      for(const dx of haw?[0]:[-10,10]) at(36+dx,33,haw?.57:.34,()=>{
        path('M0 -29V34',null,ink,3.4);path('M0 -29V34',null,gold,1.4);
        if(haw){
          for(let y=-21;y<=22;y+=14){
            oval(0,y,8,8,red);
            path('M-4 '+(y-1)+'q0 -3 3 -3',null,cream,2.3);
          }
        }else for(let i=0;i<5;i++)at(0,-21+i*10,i%2?.15:-.17,()=>{
          path('M-7 -4L4 -6L7 3L-4 6Z',[brown,'#ec8e48',green,'#ce642d',brown][i]);
          path('M-3 -1L0 -2',null,gold,1.7);
        });
      });
    }else if(key==='vinegar'||key==='fishhead'){
      plate(brown);
      path('M44 32L62 23L58 34L63 43L44 38Z',gold);
      oval(31,34,22,12,key==='vinegar'?'#cf6a2d':'#f9d9aa');
      path('M25 24Q34 34 25 45M34 28L39 35M41 28L46 35',null,dark,1.5);
      oval(18,32,3.4,3.4,white);oval(18,32,1.5,1.5,ink,null);
      if(key==='fishhead')for(let i=0;i<12;i++)oval(22+i*2.8,23+i%3*2,3.6,3,red,dark,.9);
      sprinkle(green,31);
    }else if(key==='crawfish'){
      plate();
      path('M28 29Q30 12 44 9M34 29Q43 12 57 17',null,dark,1.5);
      path('M30 35L14 29M39 34L52 29M28 37L18 40M29 41L22 46M38 37L51 39M38 41L48 45',null,ink,2.6);
      for(const x of [15,54])at(x,23,x===15?-.6:.6,()=>{
        path('M-6 -9Q-12 8 0 10Q10 10 7 -9L0 -2Z',red);
      });
      path('M25 30C25 19 40 19 42 29Q43 41 36 45L46 49Q37 56 29 50L32 45Z',red);
      path('M28 35Q35 38 41 35M30 40Q35 42 39 40',null,ink,1.3);
      for(const x of [29,38])oval(x,27,2,2,ink);
    }else if(stirFry[key]){
      const [sauce,a,b,accent]=stirFry[key];
      plate(sauce);
      for(let i=0;i<11;i++){
        const x=[24,36,48,17,29,42,54,21,32,44,52][i],y=[22,19,22,31,30,29,31,40,39,40,40][i];
        at(x,y,(i*7%5-2)*.19,()=>{
          const fill=i%3?a:b;
          if(key==='strips'||key==='pork'||key==='fried'||key.endsWith('Fish')||key==='poached'){
            path('M-9 -4Q-5 -7 9 -4L6 4Q-6 6 -9 3Z',fill,ink,1.2);
            path('M-6 -2H4',null,key==='pork'?cream:gold,1.6);
          }else if(key==='chicken'||key==='stew'||key==='veggies'||key==='bigpan'){
            oval(0,0,7,5.9,fill,ink,1.2);oval(-2,-2,2.5,1,cream,null);
          }else{
            path('M-6 -5L3 -6L6 -3V5L-4 6L-6 3Z',fill,ink,1.2);
            path('M-6 -5L-3 -2L6 -3M-3 -2V5',null,key==='ribs'?cream:dark,1);
          }
        });
      }
      sprinkle(accent);
      if(key==='chicken'||key==='stinky'||key==='bigpan')sprinkle(green,36);
    }else if(key==='dongpo'){
      plate(brown);
      path('M16 23L36 14L56 22V42L36 49L16 42Z','#f68d42');
      path('M17 33L36 40L55 33',null,cream,5);
      path('M16 23L36 14L56 22L36 30Z','#b8411e');
      path('M36 30V48M26 19L46 26V44M46 18L26 26V45',null,dark,1.5);
      path('M28 21L34 18',null,gold,2.5);
    }else if(noodles[key]){
      const [broth,noodle]=noodles[key];
      bowl(broth);
      const thick=key==='shaved';
      for(const x of [19,26,33,40,47]){
        at(x,31,0,()=>{
          const d='M-2 5C-8 -2 10 2 4 -6';
          path(d,null,dark,thick?6:3.6);path(d,null,noodle,thick?4.5:2.3);
        });
      }
      if(key==='sesame'||key==='dan'||key==='shaved'){
        path('M30 31V14Q37 7 43 14V30M36 29V14',null,dark,4);
        path('M30 31V14Q37 7 43 14V30M36 29V14',null,noodle,2.5);
        path('M27 14L59 4M27 17L62 10',null,ink,2.7);
      }else steam();
      if(key==='sauce'||key==='dan'){
        for(let i=0;i<7;i++)oval(16+i*3,28-i%3*3,4,3,brown,dark,1);
        path('M44 27L51 21M47 30L55 24',null,green,2.5);
      }else if(key==='beef'||key==='riceNoodles'){
        for(const x of [23,32,41]){
          oval(x,25,7,5,key==='beef'?brown:gold,ink,1.2,-.55);
          oval(x,25,4,2.5,'#e8844d',cream,1,-.55);
        }
      }else if(key==='snail'||key==='yunnan'){
        oval(46,25,9,7,white,ink,1.2,-.4);oval(46,25,4.5,4,gold,null);
        path('M16 24L26 19L32 26L21 31Z',key==='snail'?gold:'#ff9876');
      }
      sprinkle(key==='dan'||key==='snail'?red:green,33);
    }else if(key==='sweet'){
      bowl('#a6d5db');steam();
      for(const [x,y] of [[22,28],[34,23],[48,27],[30,34],[42,35]])oval(x,y,7,6,white,ink,1.3);
      path('M34 31Q40 27 47 34L44 38Q37 39 34 31Z',ink);
      sprinkle(gold,30);
    }else if(key==='rice'||key==='clay'){
      const clay=key==='clay';
      if(clay)bowl(cream,true);else plate();
      const y=clay?32:42;
      at(36,y,0,()=>{
        path('M-20 -2Q-19 -24 0 -24Q19 -24 20 -2Q0 8 -20 -2Z',clay?cream:gold);
        for(let i=0;i<25;i++) oval((i*7%29)-14,-i%17,1.8,1.1,[white,green,red,gold][i%4],null,0,i);
        if(clay){
          for(let i=0;i<4;i++)oval(-12+i*5,-14,4,7,brown,ink,1,-.4);
          oval(9,-7,9,7,white);oval(9,-7,4,4,gold,null);
        }else path('M-6 -11C-8 -23 9 -23 8 -11Q7 -6 1 -9Q7 -17 -6 -11Z','#ff9366');
      });
    }else if(key==='basket'||key==='panbun'||key==='shrimp'){
      const basket=key==='basket',shrimp=key==='shrimp';
      if(basket){
        path('M9 32V48C11 64 61 64 63 48V32Z','#d28c40');
        path('M10 45Q36 61 62 45',null,dark,1.4);
        oval(36,33,27,15,gold);oval(36,33,24,12,'#a55f29');
      }else plate();
      for(const [x,y] of [[36,23],[23,35],[48,35]])at(x,y,0,()=>{
        if(shrimp){
          path('M-12 5Q-7 -17 6 -6L12 5Q1 11 -12 5Z','#fff8ef');
          oval(0,2,7,4,'#ffa887',null);
          path('M-7 -3L-5 3M-2 -7L0 1M3 -6L6 2',null,'#cc9176',1.5);
        }else{
          if(!basket)oval(0,5,11,5,'#e28829');
          path('M-11 3Q-13 -4 -4 -9L-3 -12L1 -10L5 -12L5 -8C22 6 4 11 -8 6Z',cream);
          path('M-1 -9L-5 -3M2 -9L3 -4M4 -9L8 -4',null,'#b9723a',1.25);
          if(!basket)for(const i of [-4,1,5])oval(i,i%3,1.5,.95,i===1?ink:green,null);
        }
      });
    }else if(key==='roll'){
      plate(brown);
      for(const [x,y] of [[14,37],[26,43],[20,31]])at(x,y,-.43,()=>{
        path('M0 -6H30Q36 0 30 6H0Z',white);oval(0,0,5,6,cream);
        oval(0,0,3,3,'#ff996f',dark,1);
        path('M10 -5V5M16 -5V5',null,brown,2.2);
      });
      sprinkle(green);
    }else if(key==='pancake'){
      plate();
      for(const y of [40,35,30]){
        oval(36,y,22,11,gold);
        path('M18 '+y+'q19 14 35 0q-1 -11 -26 -3q12 8 18 2',null,'#ae5520',1.45);
      }
      sprinkle(green);
    }else if(key==='bun'){
      path('M11 36V46C13 60 59 60 61 46V36Z',cream);
      oval(36,37,25,12,brown);
      for(let i=0;i<8;i++)oval(15+i*6,41+i%3*2,4,3,i%3===0?green:'#c57436',ink,1);
      path('M11 32C11 11 61 11 61 32C61 44 11 44 11 32Z','#ffdc90');
      oval(36,28,18,7,gold,'#c77d36',1.3);sprinkle(cream,27);
    }else if(key==='crepe'){
      path('M14 22L32 25L54 15L60 25L38 55L21 52Z','#ce6e22');
      path('M12 27L9 17L19 20L23 11L29 16L38 9L41 17L51 15L52 29Z',green);
      path('M16 26L27 13L46 21L53 16L59 29L42 59L24 54Z',gold);
      path('M16 26L53 36L41 58L23 52Z','#ffdb85');
      path('M24 53L53 36M27 13L32 29',null,'#954128',1.5);sprinkle(ink);
    }else throw new Error('Unknown dish: '+key);
  };
})();
