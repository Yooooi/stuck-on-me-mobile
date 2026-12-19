// Original 72-unit pictograms.
(function(){
  const ink='#292333',ivory='#fffbea';
  const colors={
    ruby:['#7f0328','#ff133c','#ff9194'],blue:['#314466','#799eb5','#aac4ce'],
    graffiti:['#48338e','#9075d4','#dad4f0'],violet:['#242337','#49435d','#776299'],
    auto:['#881e22','#db3134','#fbe5ce'],urban:['#656975','#abb3b9','#f1eee4'],
    forest:['#394f26','#799454','#cbd990'],aqua:['#004060','#0787b2','#63efe4'],
    black:['#171922','#343444','#777885'],rust:['#804329','#c16f33','#d3b798'],
    night:['#161d30','#304056','#516485'],mesh:['#686a43','#b0ad78','#e2d4b0'],
    warning:['#ef9011','#ffce23','#fff49b'],cobalt:['#132872','#2152db','#66b9fd'],
    stripe:['#ad641b','#ffc537','#fae3a3'],
    fade:['#ffcd49','#ff6368','#a036e9'],case:['#e1a03a','#40a6ec','#7346b7'],
    marble:['#216aff','#f9d249','#ef2438'],tiger:['#e7740b','#ffb51b','#fff28a'],
    web:['#810f2c','#e22128','#ff7362'],slaughter:['#cc173e','#ff6979','#ffc1ba'],
    lore:['#b88019','#fcd250','#fff5a4'],steel:['#68758a','#dfe5ec','#8997a9'],
    hedge:['#116644','#49cc43','#cbf780'],box:['#321c56','#8752da','#c590ff'],
    vice:['#10c9dd','#ff4fa7','#fd98e4'],super:['#334362','#5bdeff','#effdfc'],
    sling:['#fff7e6','#e62039','#9f1635'],amphib:['#1c449c','#148ee9','#e5f0ff'],
    snake:['#b9ad97','#fffbe8','#dad9cd'],leopard:['#a69da4','#fffaf0','#cbc8cb'],
    weave:['#490f1f','#aa2637','#f36559'],tux:['#181923','#393844','#fffbee'],
    plaid:['#272765','#6961c2','#ab91ff'],kimono:['#343340','#ba2039','#fe4941'],
    mogul:['#123173','#297bdd','#80bff3'],mint:['#137789','#47dfd8','#d7ffed'],
    poly:['#1c2e72','#4679fe','#9dd7ff'],blood:['#391630','#a81732','#f64541'],
    finish:['#16734d','#82d43c','#f5ffca']
  };
  const blades={
    skull:'M27 29H48L72 36L48 44H27Z',
    slim:'M27 32H57L73 36L57 40H27Z',
    classic:'M31 28Q54 32 71 26Q69 46 30 43Z',
    kukri:'M28 30Q42 36 54 25Q65 22 72 34Q61 49 44 42L28 40Z',
    falchion:'M26 30Q53 32 70 22Q71 45 47 45L28 41Z',
    ursus:'M27 28H71L58 44H27Z',
    bowie:'M26 25H52Q59 32 73 28Q64 48 26 46Z',
    survival:'M28 28L37 28L39 31H48L52 26L71 35L52 44H28Z',
    cord:'M30 28H51L71 36L56 45H30Z',
    gut:'M29 28H43Q47 36 50 28L47 24Q59 23 72 36Q61 48 29 44Z',
    flip:'M31 28L51 29L72 25L56 42H31Z',
    navaja:'M37 30Q59 21 70 36Q62 44 37 42Z',
    nomad:'M28 29H57L70 39L53 44L28 42Z',
    hunt:'M28 26H61L72 38L55 46H28Z'
  };
  window.SkinArt=function(c,model,key){
    const [dark,mid,light]=colors[key];
    function p(d,fill,stroke=ink,w=1.8){
      const shape=new Path2D(d);
      if(fill){c.fillStyle=fill;c.fill(shape);}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(shape);}
    }
    function dot(x,y,r,fill,stroke=ink,w=1.2){
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);
      c.fillStyle=fill;c.fill();
      if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}
    }
    function paint(d,x,y,u,v){
      const g=c.createLinearGradient(x,y,u,v);
      [dark,mid,light].forEach((color,i)=>g.addColorStop(i/2,color));
      p(d,g,null);c.save();c.clip(new Path2D(d));
      if(key==='web'){
        for(let a=0;a<6;a++)p('M42 34l'+Math.cos(a)*45+' '+Math.sin(a)*45,null,ink,1);
        for(const r of [6,12,18])dot(42,34,r,'transparent',ink,.9);
      }else if(key==='steel'){
        for(let y=28;y<48;y+=4)p('M29 '+y+'q5 -4 10 0t10 0t10 0t10 0t10 0',null,dark,1.4);
      }else if(key==='slaughter'){
        p('M30 30L39 24L46 33L55 23L68 36L55 30L50 40L40 31Z',dark,null);
      }else if(key==='lore'){
        for(let x=33;x<69;x+=8)p('M'+x+' 39l4 -5 4 5 -4 4Z',null,'#674916',1.3);
      }else if(key==='graffiti'){
        p('M32 36l6 -4 4 7 6 -5 4 4 9 -9M47 40l11 -2',null,ivory,2);
      }else if(key==='forest'||key==='urban'){
        for(let x=30;x<72;x+=13)p('M'+x+' 25l5 8 -4 4 5 8 6 -6 -4 -6 4 -6Z',dark,null);
      }else if(key==='mesh'){
        for(let x=12;x<90;x+=6)p('M'+x+' 26l24 24m-24 -24l-24 24',null,dark,1);
      }else if(key==='rust'||key==='case'){
        for(let i=0;i<20;i++)dot(30+i*17%39,24+i*7%19,i%4+1,[dark,light,mid][i%3],null);
      }else if(key==='auto'){
        p('M37 19L47 49M45 19L55 49',null,ivory,4);
      }else if(key==='aqua'){
        p('M31 39q6 -8 12 0t12 0t12 0',null,light,2.3);
      }else if(key==='warning'||key==='stripe'){
        for(let x=0;x<60;x+=11)p('M'+x+' 14l11 17 -4 4 10 20',null,ink,4);
      }else if(key==='tiger'){
        for(let x=32;x<75;x+=8)p('M'+x+' 26l4 13 1 -13Z M'+x+' 45l6 -9 -2 10Z',ink,null);
      }else if(key==='leopard'){
        for(let i=0;i<19;i++)dot(18+i*13%34,9+i*17%42,1.9,ink,null);
      }else if(key==='plaid'){
        for(let i=12;i<56;i+=10)p('M'+i+' 5v49M15 '+i+'h42',null,ink,2.7);
      }else if(key==='weave'){
        for(let i=16;i<52;i+=8)p('M16 '+i+'l10 5 10 -5 10 5 10 -5',null,ink,2.2);
      }else if(['snake','finish'].includes(key)){
        for(let i=-50;i<66;i+=7)p('M'+i+' 0l66 66 M'+i+' 66l66 -66',null,key==='snake'?'#9f9584':ink,1.2);
      }else{
        for(let i=0;i<7;i++)p('M'+(10+i*9)+' 17l8 15 -13 18 7 -19Z',i%2?'#170c3544':'#ffffff65',null);
      }
      c.restore();p(d,null);
    }
    c.save();
    if(blades[model]||['fly','m9','bay','claw','talon','twin'].includes(model)){
      c.translate(36,['claw','talon'].includes(model)?29:33);
      c.scale(.9,.9);c.rotate(-.73);c.translate(-36,-36);
      if(model==='twin'){
        for(const y of [22,49]){
          c.save();c.translate(0,y-36);
          paint('M22 32L34 26L64 36L34 46L22 40Z',26,36,60,36);
          p('M14 23H22V49H14Z','#555269');
          dot(18,36,4,mid);c.restore();
        }
      }else if(model==='claw'||model==='talon'){
        const talon=model==='talon';
        paint(talon?'M28 27L34 22L37 25L41 21L44 24L48 21Q67 27 67 54Q56 34 31 41Z':'M28 27Q64 15 69 52Q51 33 31 41Z',30,27,66,47);
        p('M34 36Q51 29 64 44',null,'#fff9deaa',1.6);
        p('M-1 40Q10 28 30 26L36 40Q23 36 9 49Z',talon?'#efd8ac':'#4d4f60');
        dot(4,45,8,'#777487');dot(4,45,4.7,ivory);
        p('M13 38L27 32',null,mid,3);
      }else{
        const blade=model==='fly'?'M29 28Q50 34 72 25Q64 44 31 42Z':
          model==='m9'?'M30 27H51L70 32Q65 42 51 44H30Z':'M30 29H59L72 35L56 42H30Z';
        paint(blades[model]||blade,31,37,69,31);
        p('M35 39Q54 42 65 34',null,'#ffffffad',1.5);
        if(model==='fly'){
          for(const sign of [-1,1]){
            c.save();c.translate(31,36);c.scale(1,sign);
            p('M1 0Q-14 -1 -31 -3L-33 -9L-2 -7Q4 -7 1 0Z','#494456');
            p('M-28 -6L-7 -4',null,mid,2);
            dot(-1,-3,2.6,light);c.restore();
          }
        }else if(blades[model]){
          const grip={ursus:'#8251b4',gut:'#b77041',navaja:'#c68a62',cord:'#75834c',bowie:'#aa302b',slim:'#ac6436',skull:'#524e5a'};
          const handle=model==='navaja'?'M0 31Q20 25 39 30V42Q19 39 2 46Z':
            model==='falchion'||model==='gut'?'M-2 35Q8 25 30 29L31 42Q17 38 1 47Z':
            model==='slim'?'M0 32H28V40H0Z':'M-1 31L4 28H28L32 36L28 43H5L-1 40Z';
          p(handle,grip[model]||'#474452');
          if(model==='cord'||model==='skull'){
            for(let x=3;x<22;x+=4)p('M'+x+' 31l-3 10',null,'#c4bc8b',2);
          }else{
            dot(5,36,1.8,ivory);dot(24,36,2,ivory);
          }
          if(model==='skull'){dot(29,36,8,ink);dot(29,36,5,ivory);}
          if(model==='bowie'||model==='slim')p('M27 23V49',null,ink,4);
          if(model==='hunt')p('M31 26l3 4 3 -4 3 4 3 -4 3 4 3 -4',null,ink,2);
          if(model==='survival'||model==='cord')for(let x=37;x<51;x+=6)dot(x,35,2,ivory);
          if(model==='flip')p('M3 33L22 35L13 39Z','#abaaba');
          if(model==='nomad')p('M10 30L7 40M16 30L13 40M22 30L19 40',null,'#8295b1',2);
        }else{
          p('M-1 30H31V42H-1Q-5 36 -1 30Z',key==='lore'?'#516533':'#484759');
          for(let i=3;i<27;i+=5)p('M'+i+' 32v8',null,'#958e99',2);
          p('M27 24H32V47H27Z','#928b8d');
          if(model==='m9'){
            p('M34 27l2 3 2 -3 2 3 2 -3 2 3 2 -3',null,ink,1.6);
            p('M50 32h6v3h-6Z',ivory,ink,1.2);
            dot(29,24,4,ivory,ink,2);
          }
        }
      }
    }else{
      c.translate(36,36);c.rotate(-.22);c.translate(-36,-36);
      const glove='M22 55L10 36Q7 30 12 29Q15 28 21 35V14C21 7 29 7 29 14V26V9C29 3 38 3 38 9V25V12C38 6 47 6 47 12V28V18C47 12 55 12 55 18V38L50 55Z';
      paint(glove,17,50,54,12);
      p('M22 53H50V63H22Z',ink);
      p('M26 57H46',null,mid,3.5);
      for(const [x,y] of [[25,17],[33.5,12],[42.5,15],[51,20]]){
        p('M'+(x-2)+' '+y+'h4',null,ink,2);
      }
      if(model==='wrap'||model==='fang'){
        for(const [x,y] of [[25,15],[33.5,10],[42.5,13],[51,19]]){
          p('M'+(x-3.5)+' '+y+'v-1a3.5 4 0 0 1 7 0v6h-7Z','#f2bf90',ink,1.3);
        }
        if(model==='wrap'){
          p('M22 26L54 37M23 34L52 45M27 44L49 51',null,light,2.3);
          if(key==='cobalt'){
            dot(38,35,9,ivory);p('M34 40V46H42V40',ivory);
            dot(34,35,2,ink);dot(42,35,2,ink);
          }
        }else{
          dot(38,37,11,'#af773d');
          p('M30 33L35 42L38 34L41 42L46 33',null,ivory,2.6);
        }
      }else if(model==='sport'){
        if(key==='hedge')p('M24 29H49V44H30V35H43V40H36M24 35V49H47',null,ivory,2.8);
        if(key==='box')for(const x of [28,37,46])p('M'+x+' 26l4 10 -4 10 -4 -10Z',ink,light,1);
        if(key==='vice')p('M22 33H51M27 40H48M31 47H44',null,dark,4);
        if(key==='super')p('M40 24L28 39H36L33 50L48 33H40Z',ivory);
        if(key==='sling')p('M24 29L37 39L51 28M37 39V50',null,ivory,5);
        if(key==='amphib')for(let y=29;y<=45;y+=8)p('M25 '+y+'q5 -5 10 0t10 0l5 -3',null,ivory,2.6);
      }else if(model==='drive'){
        for(let i=0;i<4;i++)dot(26+7.8*i,30,2.35,ink,ivory,.75);
        p('M28 43Q36 35 46 43L44 48H31Z',ink,light,1.3);
      }else if(model==='spec'){
        p('M21 30L52 27V36L23 39Z',ink);
        for(let i=0;i<4;i++)p('M'+(25+i*7)+' '+(33-i*.7)+'l2 -1',null,light,3);
        if(key==='kimono')p('M26 40L49 48M49 40L26 48',null,ivory,2.2);
        else p('M30 45H46',null,ink,3);
      }else{
        p('M22 30Q39 22 54 30L50 41L31 44Z',ink);
        if(key==='blood')p('M26 35H32L35 30L40 39L43 34H49',null,light,2);
        else if(key==='poly')p('M26 32L34 38L39 30L45 37L50 31Z',light,mid,2);
        else p('M27 32L48 31L45 37L33 39Z',mid,light,1.6);
        dot(46,47,3,ink);
      }
    }
    c.restore();
  };
})();
