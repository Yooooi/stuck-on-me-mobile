// Original 72-unit paper miniatures. The portraits use faction colours and
// historical costume motifs, with a sun disk for the four legendary variants.
window.ThreeKingdomsArt = (() => {
  const ink='#382623', hair='#433336', gold='#ffc855', green='#419a71', red='#d65239',
    blue='#528cbb', purple='#9365ac', ivory='#fff3d7', silver='#d7e6e4', steel='#7697a3',
    wood='#af6339', grey='#eee3cf', peach='#ffd4a2', tan='#de9568', rose='#f1808c';

  // Robe, headwear, facial hair, distinguishing features.
  const portraits={
    caocao:[blue,'crown','fork','stern'], simayi:[blue,'veil','chin','silver'],
    xiahoudun:[blue,'helm','stubble','patch'], zhangliao:[blue,'wing','chin','stern'],
    xuchu:[blue,'knot','bush','shout'], guojia:[blue,'scarf','','sleepy'],
    zhenji:[blue,'flower','','pearl'], liubei:[green,'crown','chin','smile'],
    guanyu:[green,'wrap','long','red'], zhangfei:[green,'band','bush','shout'],
    zhugeliang:[green,'sage','fork','fan'], zhaoyun:[green,'helm','','plume'],
    machao:[green,'wing','','snow'], huangyueying:[green,'twins','','brass'],
    sunquan:[red,'crown','fork','auburn'], ganning:[red,'band','','bells'],
    lvmeng:[red,'scarf','chin','stern'], huanggai:[red,'band','bush','old'],
    zhouyu:[red,'knot','','ribbon'], daqiao:[red,'flower','','parasol'],
    luxun:[red,'sage','','smile'], sunshangxiang:[red,'twins','','stern'],
    huatuo:[purple,'knot','long','doctor'], lvbu:[purple,'antlers','','stern'],
    diaochan:[purple,'flower','','moon'], xiahouyuan:[blue,'band','chin','plume'],
    caoren:[blue,'helm','bush','stern'], huangzhong:[green,'helm','fork','old'],
    weiyan:[green,'wing','bush','red'], xiaoqiao:[red,'twins','','flower'],
    zhoutai:[red,'band','stubble','scar'], zhangjiao:[purple,'wrap','fork','thunder'],
    yuji:[purple,'veil','long','old'], sguanyu:[gold,'wrap','long','red'],
    slvmeng:[gold,'scarf','chin','stern'], dianwei:[blue,'band','bush','scar'],
    xunyu:[blue,'sage','','smile'], pangtong:[green,'scarf','stubble','sleepy'],
    wolong:[green,'veil','','fan'], taishici:[red,'helm','stubble','plume'],
    yuanshao:[purple,'crown','chin','stern'], pangde:[purple,'wing','bush','stern'],
    szhouyu:[gold,'knot','','ribbon'], szhugeliang:[gold,'sage','fork','fan']
  };
  const horses={
    red:['#e56941','#8f322c',gold],
    bay:['#c5804d',ink,blue], white:[ivory,'#8da6ba',red],
    shadow:['#575568','#303344',gold], flash:['#edba59',ivory,red]
  };
  function paint(c,key) {
    const line=(d,fill,stroke=ink,w=1.85)=>{
      const p=new Path2D(d);
      if(fill){c.fillStyle=fill;c.fill(p);}
      if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p);}
    };
    const oval=(x,y,rx,ry,fill,stroke=ink,w=1.8)=>{
      c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
      c.fillStyle=fill;c.fill();
      if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}
    };
    const both=fn=>{
      for(const side of [-1,1]){
        c.save(); if(side<0){c.translate(72,0);c.scale(-1,1);} fn(); c.restore();
      }
    };
    function head([robe,hat,beard,detail]){
      const holy=robe===gold, old=['doctor','old'].includes(detail);
      const mane=old?grey:detail==='auburn'?'#9f4e34':hair;
      const skin=detail==='red'?'#e87954':(beard==='bush'||detail==='scar')?tan:peach;
      const cap=detail==='thunder'?gold:detail==='snow'?ivory:robe;
      const lady=hat==='flower'||hat==='twins';
      if(holy){
        oval(36,34,30,30,'#ffde7b','#db842a',2);
        oval(36,34,26,26,'#ffeaa8',ivory,2);
        both(()=>line('M6 24L3 12L15 18 M8 46L3 57L17 52',gold,'#c6712d',1.5));
      }
      if(lady||hat==='veil')line('M16 30Q6 42 12 59L26 58H56Q65 40 54 27Z',mane);
      line('M12 63Q15 49 36 49Q57 49 60 63Q36 69 12 63Z',robe);
      line('M23 53L35 65L50 53L44 50L35 58L28 50Z',ivory);
      if(hat==='band'||detail==='ribbon'||hat==='wrap')
        line('M19 31Q6 29 3 38L12 37L6 49Q17 47 20 33Z',detail==='ribbon'?red:cap);
      both(()=>oval(15,41,5,6,skin));
      oval(36,37,22,19,skin);
      if(hat==='knot'||hat==='twins'||hat==='flower'||hat==='band'){
        if(hat==='twins') both(()=>oval(19,19,9,10,mane));
        else if(hat!=='band')oval(36,14,10,8,mane);
        line('M14 40Q8 14 36 14Q63 13 58 40Q52 34 49 25Q33 33 20 28L15 40Z',mane);
        if(hat==='knot')line('M26 15H46V20H26Z M21 15H51',gold);
        if(hat==='band')line('M13 24Q36 20 59 24L58 31Q36 27 14 31Z',cap);
        if(lady){
          both(()=>{line('M15 42V51',null,gold,2);oval(15,52,2,3,gold);});
          if(hat==='twins')both(()=>line('M12 25L23 19L25 23L15 29Z',cap));
          if(detail==='moon'){oval(36,23,6,6,gold);oval(38,21,5,5,mane,null);}
          else if(detail==='pearl'){
            both(()=>line('M15 18Q25 20 36 27Q25 30 15 18Z','#7cced7'));
            oval(36,26,4,4,ivory);
            oval(36,17,4,5,blue);
          } else if(detail!=='stern') {
            for(let i=0;i<5;i++) oval(51+Math.cos(i*1.257)*5,23+Math.sin(i*1.257)*5,3.8,3.8,detail==='brass'?gold:rose,ink,1);
            oval(51,23,3,3,ivory);
          }
        }
      } else if(['helm','wing','antlers'].includes(hat)){
        const metal=hat==='antlers'||holy?gold:silver;
        both(()=>line('M11 28L10 48L17 50L20 28Z',cap));
        line('M11 33Q13 11 36 12Q59 11 61 33L36 28Z',metal);
        line('M13 28L28 23L36 26L44 23L59 28L61 33L36 30L11 33Z',cap);
        if(hat==='wing')both(()=>line('M21 24L5 13L9 27L18 33Z',gold));
        if(hat==='antlers')both(()=>line('M29 21Q15 -5 3 12Q14 6 24 27Z',red));
        else if(detail==='plume'||hat==='helm')line('M34 17Q40 -1 55 8Q44 9 42 18Z',detail==='old'?ivory:red);
        line('M36 12L43 23L36 32L29 23Z',gold);
        oval(36,23,2.7,3.5,cap);
      } else {
        if(hat==='crown'){
          line('M15 34Q9 11 36 14Q63 11 57 34Z',mane);
          line('M26 20L23 6H49L46 20Z',gold);
          line('M30 9L36 15L42 9 M36 6V16');
        } else if(hat==='wrap'){
          line('M13 30L16 14Q32 6 55 17L59 30Z',cap);
          line('M17 15Q30 24 54 19',null,ivory,1.7);
        } else if(hat==='sage'||hat==='veil'){
          line('M14 39L12 19L19 9L35 13L52 8L60 19L58 39L51 28H21Z',hat==='sage'?ivory:cap);
          line('M24 13L26 24M35 15V25M47 12L45 24');
        } else {
          line('M13 36Q6 16 30 14L49 10L57 19L58 37L51 27H21Z',cap);
          line('M14 21L54 15 M15 24L53 19',null,ivory,1.5);
        }
        line('M13 24Q35 20 59 24L58 31Q35 27 14 31Z',cap);
        line('M36 21L41 26L36 31L31 26Z',gold);
      }
      if(detail==='plume'&&hat==='band')line('M42 24L57 7L56 18Z',ivory);
      if(detail==='silver')both(()=>line('M16 31L21 32L17 44Z',grey));
      const fierce=['shout','stern','red','scar','patch'].includes(detail);
      both(()=>{
        if(detail==='sleepy'||detail==='smile')line('M22 41Q26 36 30 41',null,ink,2.6);
        else {
          oval(26,40,2.6,3.4,ink,null);
          oval(26.6,39,1,1,ivory,null);
        }
        if(fierce)line('M20 32L31 36',null,ink,3.1);
        else line('M22 34Q26 32 30 34',null,ink,1.5);
        if(!beard) oval(21,46,4,2.1,'#f19174',null);
      });
      if(detail==='patch'){line('M14 31L36 44L54 30');oval(26,40,7,6,ink);}
      if(detail==='scar')line('M42 31L50 47M44 43L49 40',null,'#9e3627',1.7);
      if(beard==='long'||beard==='fork')
        line(beard==='long'?'M17 44Q34 59 55 44Q52 64 36 68Q21 64 17 44Z':'M19 46Q36 56 53 46L45 59L39 64L36 59L32 65L25 59Z',mane);
      if(beard==='chin')line('M27 52L36 62L45 52Z',mane);
      if(beard==='bush')line('M16 42L24 49L36 47L48 49L56 42L55 54L50 53L49 61L43 59L36 65L28 59L23 61L21 54L16 55Z',mane);
      if(beard==='stubble')line('M23 48L25 51M29 51L30 54M36 52V55M42 51L41 54M48 48L46 51');
      else if(beard)both(()=>line('M36 46Q30 42 23 50Q28 52 36 48Z',mane,ink,1.4));
      else line('M32 48Q36 51 40 48');
      if(detail==='shout')oval(36,51,5,4,red);
      if(detail==='bells')both(()=>oval(15,49,4,5,gold));
      if(detail==='parasol'){
        line('M10 14L23 60',null,wood,2.5);
        line('M2 29Q6 6 30 18L18 23L12 23Z',red);
        line('M13 16L11 23M13 16L20 21',null,ivory,1.4);
      }
      if(detail==='doctor')line('M14 50V61M9 55H19',null,red,4);
      if(detail==='thunder')line('M58 29L48 47H55L51 59L66 40H59L63 29Z',gold);
      if(detail==='fan'){
        line('M51 65L51 44Q55 30 59 42Q69 31 66 46Q73 46 64 53Z',ivory);
        line('M50 66L63 43M55 58L55 46M56 55L64 50',null,ink,1.35);
      }
    }
    if(portraits[key]) return head(portraits[key]);
    if(key==='duo'){
      c.save();c.translate(-2,7);c.scale(.68,.68);head([purple,'helm','chin','stern']);c.restore();
      c.save();c.translate(25,23);c.scale(.68,.68);head([purple,'band','bush','shout']);c.restore();
      return;
    }

    if(horses[key]){
      const [coat,mane,bridle]=horses[key];
      line('M28 20Q57 6 64 32L58 30L66 44L59 41L64 56L46 51Z',mane);
      line('M29 23L24 8L35 15L45 5L44 19Q56 30 57 61Q39 68 24 59L35 43L18 51Q8 54 7 41L20 29Z',coat);
      line('M24 26Q12 27 13 35L25 30L36 20L30 15Z',mane);
      if(key==='flash')line('M35 20L28 29H32L26 38L39 26H34L41 20Z',ivory);
      if(key==='white')line('M25 23L17 37L20 39L31 21Z',ivory,null);
      line('M15 35L25 47L43 37L40 33L26 42L18 32Z',bridle);
      line('M40 19L45 40L40 42L36 21Z',bridle);
      oval(42,38,4.5,4.5,gold);oval(29,31,2.6,3.3,ink);oval(30,30,1,1,ivory,null);
      oval(12,42,1.6,1.1,ink);line('M17 46L21 45');
      line('M31 51Q55 63 60 44',null,ink,2.3);
      return;
    }
    function blade(colour,edge){
      line('M32 46L30 13L36 3L42 13L40 46Z',colour);
      line('M36 5L36 44L40 44L41 14Z',edge,null);
      line('M33 44H39V63H33Z',wood);
      line('M33 51L39 54M33 57L39 60');
      line('M21 41L36 44L51 41L48 48H24Z',gold);
      oval(36,45,4,4,edge);oval(36,64,4.5,3.5,gold);
    }
    function rotate(a){ c.translate(36,36);c.rotate(a);c.translate(-36,-36); }
    switch(key){
      case 'twins':
        c.save();rotate(-.68);blade(silver,red);c.restore();
        rotate(.68);blade(silver,blue); break;
      case 'frost':case 'qinggang':
        rotate(.68);blade(key==='frost'?'#d7ffff':'#abe3ca',key==='frost'?'#68bae0':'#438981');
        if(key==='frost')both(()=>line('M14 21V37M7 29H21M9 24L19 34M9 34L19 24',null,blue,2.2));
        else line('M45 58Q56 64 49 69L46 64L40 66Z',red);
        break;
      case 'sabre':
        rotate(.58);
        line('M33 47L27 64L34 66L39 48Z',wood);
        line('M32 47Q44 22 33 4Q58 16 42 48Z',steel);
        line('M39 44Q48 24 41 16',null,ivory,2.5);
        line('M25 42L48 47L46 52L24 47Z',gold);
        oval(30,65,4,3,gold);break;
      case 'axe': case 'glaive': case 'snake': case 'halberd':
        rotate(.69);
        line('M33 21H39V69H33Z',key==='glaive'?green:wood);
        line('M33 58L39 55M33 63L39 60M33 68L39 65');
        if(key==='axe'){
          line('M31 11H41L54 9V20L42 23L22 38Q11 27 13 8Z',steel);
          line('M14 8L21 10Q18 21 28 33L21 38Q10 25 14 8Z',silver);
          line('M31 6V27H41V6Z',gold);
        }else if(key==='glaive'){
          line('M30 33Q34 26 27 24Q42 16 25 1Q57 10 44 33Z',green);
          line('M26 2Q52 14 39 32H45Q56 10 26 2Z',silver);
          line('M39 18L30 28L38 26',null,gold,2.5);
        }else if(key==='snake'){
          line('M34 34C17 24 46 19 31 2C55 16 29 24 42 32Z',silver);
          line('M33 36Q26 42 31 51L21 46L23 36Z',red);
        }else{
          line('M36 1L42 18L39 26H33L30 18Z',silver);
          both(()=>line('M36 20L25 17L20 8Q14 32 36 30Z',steel));
          both(()=>line('M20 15Q20 25 29 26',null,silver,2));
        }
        line('M29 30H43V35H29Z',gold);
        if(key==='glaive'||key==='halberd')line('M32 36Q25 38 19 46L26 44L27 51Z',red);
        break;
      case 'crossbow':
        rotate(.68);
        line('M6 27L36 48L66 27M31 50L42 50L38 60H30Z',gold);
        line('M33 13L40 13L41 66H31Z',wood);
        line('M5 28Q35 0 67 28L62 30Q36 14 10 30Z',red);
        line('M28 18H44V39H28Z',wood);
        line('M30 23H42M30 29H42M30 35H42',null,gold,2);
        line('M36 39V9M31 12L36 3L41 12Z',silver);
        break;
      case 'bow':
        line('M12 7L12 65',null,ink,1.5);
        line('M10 5Q13 14 25 12Q47 12 49 36Q47 60 25 60Q13 58 10 67L14 55Q39 54 40 36Q39 18 14 17Z',wood);
        line('M40 29H49V44H40Z',gold);
        line('M8 36H62M54 29L68 36L54 43Z',steel);
        line('M17 36L8 30V42Z',red);break;
      case 'fan':
        rotate(.52);
        line('M33 41H39V66H33Z',wood);
        for(let i=-2;i<=2;i++){
          c.save();c.translate(36,48);c.rotate(i*.33);
          line('M0 0Q-17 -26 0 -44Q17 -26 0 0Z',i%2?gold:red);
          line('M0 0V-33M0 -15L6 -22M0 -21L-6 -27',null,ivory,1.4);c.restore();
        }
        line('M26 42H46L40 51H32Z',gold);oval(36,48,3,3,red);break;
      case 'bagua':
        line('M24 5H48L67 24V48L48 67H24L5 48V24Z',gold);
        for(let n=0;n<8;n++){
          c.save();rotate(n*Math.PI/4);
          for(let i=0;i<3;i++){
            c.translate(0,3.5);
            line((n>>i)&1?'M29 7H43':'M29 7H34M38 7H43',null,ink,2.2);
          }
          c.restore();
        }
        oval(36,36,16,16,ivory);
        line('M36 20A16 16 0 0 1 36 52A8 8 0 0 1 36 36A8 8 0 0 0 36 20',ink);
        oval(36,28,2.5,2.5,ink);oval(36,44,2.5,2.5,ivory,null);break;
      case 'shield':
        line('M36 5L61 14Q66 53 36 66Q6 53 11 14Z',gold);
        line('M36 11L56 18Q58 49 36 60Q14 49 16 18Z',steel);
        line('M36 17L51 31L36 52L21 31Z',gold);
        line('M36 24L43 32L36 43L29 32Z',red);
        both(()=>{oval(16,18,2,2,ivory);oval(20,43,2,2,ivory);});break;
      case 'rattan':
        line('M26 7Q36 21 46 7L66 21L57 34L51 31L57 61Q35 67 15 61L21 31L15 34L6 21Z','#d2914e');
        line('M18 13L36 30L54 13M6 22L20 26L15 34M66 22L52 26L57 34',null,ink,2.6);
        for(let y=32;y<=56;y+=8){
          line('M21 '+y+'l7 5 8 -5 8 5 7 -5',null,'#78432c',3);
          line('M21 '+(y-1)+'l7 5 8 -5 8 5 7 -5',null,'#ffe09a',1.6);
        }
        line('M17 41H55V48H17Z',green);oval(36,44,5,5,gold);break;
      case 'lion':
        both(()=>oval(16,20,8,8,steel));
        line('M36 5L46 12L57 10L58 22L66 28L60 40L63 50L51 52L45 62L36 58L27 62L21 52L9 50L12 40L6 28L14 22L15 10L26 12Z',silver);
        line('M17 24L29 26L36 15L43 26L55 24L50 44L36 55L22 44Z',ivory);
        both(()=>{line('M18 27L31 33L24 36Z',ink);oval(29,43,7,6,silver);});
        line('M30 38H42L36 44Z',ink);oval(36,20,4,4,gold);break;
      default: throw new Error('Unknown Three Kingdoms illustration: '+key);
    }
  }
  return paint;
})();
