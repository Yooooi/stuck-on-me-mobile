// Illustrations are rendered entirely on-device. OpenMoji adaptations: vendor/OpenMoji.txt
window.CardArt = (() => {
  const ink='#302321', cream='#fff9eb', ochre='#edab41', red='#d9573d', green='#8fb953';
  const palette = {
    '#000':ink, '#000000':ink, '#fff':cream, '#ffffff':cream, '#3f3f3f':'#473c39',
    '#fcea2b':'#ffcf4a', '#92d3f5':'#91cbdf', '#61b2e4':'#4b9aba',
    '#ea5a47':'#e86342', '#d22f27':'#b43e30', '#d0cfce':'#d9cebd',
    '#b1cc33':'#a7bf50','#5c9e31':'#548949','#f4aa41':ochre
  };
  const paths = new Map();
  function layers(code) {
    if (paths.has(code)) return paths.get(code);
    const result=window.CardShapes[code].map(([d,fill,stroke,width,matrix])=>{
      const p = typeof d==='string' ? new Path2D(d) : new Path2D();
      if (Array.isArray(d)) {
        const [kind,x,y,w,h,r]=d;
        if(kind==='e') p.ellipse(x,y,w,h,0,0,Math.PI*2);
        else if(r && p.roundRect) p.roundRect(x,y,w,h,r);
        else p.rect(x,y,w,h);
      }
      return {p,fill:palette[fill]||fill,stroke:palette[stroke]||stroke,width,matrix};
    });
    paths.set(code,result);
    return result;
  }

  function bug(c,code){
    const line=(d,color=null)=>{
      const path=new Path2D(d);
      if(color){c.fillStyle=color;c.fill(path);}
      c.stroke(path);
    };
    const dot=(x,y,w,h,color,angle=0)=>{
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fill();c.stroke();
    };
    c.lineWidth=1.9;c.strokeStyle=ink;
    if(code==='net'){
      line('M30 38 L10 62 L14 65 L34 40Z',ochre);
      line('M24 34 Q58 81 64 50 L59 14Z','#b1d6d6');
      line('M42 48 L60 29 M47 55 L62 40 M53 57 L64 48 M40 24 L58 56 M33 33 L48 53');
      dot(41,24,21,11,cream,-.55);return;
    }
    if(code==='cocoon'||code==='chrysalis'){
      line('M8 17 Q31 11 64 14 M36 14 V24');
      line('M42 14 Q56 36 65 19 Q56 10 42 14',green);
      dot(35,40,12,20,code==='cocoon'?'#ead3a1':green,.16);
      line('M27 29 L46 36 M24 36 L45 43 M24 44 L42 51 M30 54 L47 36');return;
    }
    if(code==='centipede'||code==='roly'){
      for(let i=7;i>=0;i--){
        const x=36+(code==='roly'?0:8*Math.sin(i*.85)),y=13+i*6.4;
        line('M'+(x-5)+' '+y+'l-9 5m19 -5l9 6');
        dot(x,y,code==='roly'?16-i*i*.145:6,5,code==='roly'?'#91a5ae':red);
      }
      dot(33,13,1,1,ink);dot(39,13,1,1,ink);return;
    }
    const long=code==='stick'||code==='mantis', beetle=['stag','longhorn','rhino','scarab'].includes(code);
    const body=beetle?14:long?3:8;
    const color=({stick:'#b78a59',mantis:green,wasp:ochre,cicada:'#88ad65',skin:'#c79654',
      dragonfly:'#41acb0',rhino:'#915d47',longhorn:'#678290',scarab:'#5ca569',stag:'#90583e',flea:'#bd683c'})[code];
    for(const sign of [1,-1]){
      c.save();c.translate(36,0);c.scale(sign,1);
      line('M5 29 L16 22 L18 14 M4 36 L19 33 L24 38 M4 42 L15 47 L19 56');
      if(code==='longhorn') line('M5 22 Q35 -7 30 36');
      if(code==='stag') line('M3 24 Q15 19 8 6 L5 14 L1 11 L5 20Z',ink);
      if(code==='mantis') line('M2 27 L19 11 L14 30 L14 18Z',green);
      if(code==='flea') line('M4 47 Q24 12 25 58 L19 42Z',color);
      c.restore();
    }
    dot(36,42,code==='dragonfly'?3:body,20,color);
    if(beetle) line('M36 23 V61 M23 34 H49');
    if(code==='wasp') line('M29 35 H43 M29 43 H43 M31 51 H41');
    if(['dragonfly','cicada','wasp','skin'].includes(code)){
      for(const sign of [1,-1]){
        dot(36+sign*15,29,6,15,code==='skin'?'#cfaa73':'#bee0e5',sign*(code==='dragonfly'?1.33:.72));
        dot(36+sign*13,40,5,13,code==='skin'?'#deb780':'#a3ced8',-sign*.95);
      }
    }
    dot(36,21,9,7,color);
    dot(31,19,3,3,cream);dot(41,19,3,3,cream);
    if(code==='rhino')line('M33 17 Q26 9 40 4 L36 10 L39 17Z',ink);
    if(code==='scarab') {dot(29,41,2,3,ochre);dot(43,41,2,3,ochre);}
  }

  function clueIcon(c,code){
    const blue='#245aa4';
    const path=(d,fill,stroke=ink,w=2)=>{
      const p=new Path2D(d);
      if(fill){c.fillStyle=fill;c.fill(p);}
      c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p);
    };
    if(code==='clue:porcelain'){
      path('M24 7H48Q39 20 51 26Q65 33 52 56L50 64H22L20 56Q7 33 21 26Q33 20 24 7Z','#f3fcff');
      path('M28 12H44M26 22Q36 25 46 22M21 56Q36 60 51 56',null,blue,3);
      path('M18 44Q23 32 36 42T54 40M35 43Q39 31 50 33Q48 39 35 43M28 38Q24 46 32 51Q36 45 28 38Z',blue,blue);
    }else if(code==='clue:decade'){
      path('M10 13H62V52L52 62H10Z',cream);
      path('M10 13H62V26H10Z',red);
      path('M21 8V18M51 8V18M20 39L28 33V54M51 43Q51 32 44 32Q37 32 37 43T44 54T51 43Z',null,ink,3);
    }else if(code==='clue:windmill'){
      path('M24 28H48L54 65H18Z','#ffe1a9');
      path('M16 30L36 13L56 30Z',red);
      path('M31 65V54Q36 47 41 54V65Z','#93543c');
      for(let i=0;i<4;i++){
        c.save();c.translate(36,30);c.rotate(Math.PI*(i/2+.25));
        path('M0 0V-30H10V-10H0',cream);c.restore();
      }
      path('M32 30A4 4 0 1 0 40 30A4 4 0 1 0 32 30',ochre);
    }else if(code==='clue:palace'||code==='clue:hall'){
      const roof=code==='clue:palace'?ochre:'#568888';
      path('M9 60L12 44H60L63 60Z',red);
      path('M15 44V26H57V44ZM21 25V18H51V25Z',cream);
      path('M18 43V25M54 43V25M26 43V25M46 43V25',null,red,4);
      path('M28 9Q23 18 12 16L19 21H53L60 16Q49 18 44 9Z',roof);
      path('M19 23Q13 29 5 26L12 33H60L67 26Q59 29 53 23Z',roof);
      path('M31 60V55A5 5 0 0 1 41 55V60Z',ink);
    }else if(code==='clue:canton'){
      path('M40 4V19',null,ink,3);
      path('M24 14H49Q30 34 55 63H17Q36 32 24 14Z','#ed84a6');
      path('M24 14Q39 40 55 63H17Q34 43 49 14Z','#82cbda');
      path('M25 54H47M26 48H44M29 21H42',null,cream);
    }else if(code==='clue:pagoda'||code==='clue:twins'){
      const twins=code==='clue:twins';
      for(const x of twins?[21,51]:[36]){
        c.save();c.translate(x,0);c.scale(twins?.58:1,1);
        path('M0 4V14',null,ink,3);
        for(let i=2;i>=0;i--){
          c.save();c.translate(0,9+i*14);c.scale(.72+i*.14,1);
          path('M-19 11H19V23H-19Z',red);
          path('M-10 0Q-21 12 -29 6L-21 14H21L29 6Q21 12 10 0Z',twins?cream:ochre);
          path('M-10 16V21M0 16V21M10 16V21',null,cream,3);c.restore();
        }
        c.restore();
      }
    }else if(code==='clue:grotto'){
      path('M7 60L11 20L26 9L51 12L61 27L65 60Z','#c69e74');
      path('M18 55V34C18 11 54 11 54 34V55Z','#816559');
      path('M21 56Q21 43 31 40C20 19 52 19 41 40Q51 43 51 56Z','#ffe2ab');
      path('M30 44L41 56M42 44L36 50M30 33L33 34M39 34L42 33',null,ink,1.6);
    }else if(code==='clue:rock'){
      path('M5 56L11 28L24 10L48 15L62 35L66 59Z','#d29164');
      path('M20 49L26 35H43L47 24L54 27M26 35L31 48M41 36L39 49M41 36L47 48M47 24L43 18M47 24L51 20M27 35L20 31',null,ink,3);
    }else if(code==='clue:tower'){
      path('M22 25H50V63H22Z','#f5c695');
      path('M16 26L36 4L56 26Z',red);
      path('M30 43V36Q36 26 42 36V43Z',ink);
      path('M35 40Q24 51 43 57L47 66',null,ochre,5);
    }
  }
  function icon(c,code,x,y,size,tilt=0,tints=null){
    c.save();c.translate(x,y);c.rotate(tilt);c.scale(size/72,size/72);c.translate(-36,-36);
    if(code.startsWith('sg:')) window.ThreeKingdomsArt(c,code.slice(3));
    else if(code.startsWith('dish:')) window.DishArt(c,code.slice(5));
    else if(code.startsWith('pet:')) window.PetArt(c,code.slice(4));
    else if(code.startsWith('skin:')) window.SkinArt(c,...code.slice(5).split(':'));
    else if(code.startsWith('clue:')) clueIcon(c,code);
    else if(!window.CardShapes[code]) bug(c,code);
    else for(const {p,fill,stroke,width,matrix} of layers(code)){
      if(matrix){ c.save(); c.transform(...matrix); }
      if(fill){c.fillStyle=tints?.[fill] || fill;c.fill(p);}
      if(stroke){
        c.strokeStyle=stroke;c.lineWidth=width*.92;c.stroke(p);
      }
      if(matrix) c.restore();
    }
    c.restore();
  }
  // Frame each clue according to its theme.
  function illustratedClue(c,card,theme,seed,tilt){
    c.save();
    c.translate(160,139);
    c.rotate(tilt-.045);
    const color=['#69b7ad','#f29b65','#aeb5df','#e18189','#9ac979','#ffc354'][seed%6];
    function shape(path,fill,stroke=ink,width=6) {
      const p=new Path2D(path);
      if(fill){c.fillStyle=fill;c.fill(p);}
      if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p);}
    }
    function disc(x,y,r,fill,stroke=ink,width=5) {
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);
      c.fillStyle=fill;c.fill();
      c.lineWidth=width;c.strokeStyle=stroke;c.stroke();
    }
    if(theme==='literature'){
      shape('M-82 -74Q-82 -94 -61 -94H76V91H-63Q-82 91 -82 73Z',color);
      shape('M71 68H-63C-83 68 -83 88 -63 88H71Z',cream);
      shape('M-62 78H64',null,'#c09865',3);
      shape('M21 76H46V108L34 98L21 108Z',red,ink,4);
      shape('M-60 -92V66 M-80 -67H-61M-80 40H-61',null,ink,4);
      shape('M-49 -82H65V56H-49Z','#fff4d7',ink,3);
      shape('M-25 41H40',null,'#ac7846',4);
      icon(c,card.art[0],8,-23,133,0,card.art[0]==='1F98C'?{'#a57939':'#f5fbff'}:null);
    }else if(theme==='songs'){
      disc(39,2,77,'#3a343b');
      for(const r of [46,57,67])disc(39,2,r,'#3a343b','#73636a',2);
      disc(39,2,33,color);
      disc(39,2,7,cream);
      shape('M76 -46L87 -54M87 -31L102 -37',null,cream,4);
      shape('M-109 -72H33V79H-109Z',color);
      shape('M-98 -61H22V60H-98Z','#fff4d7',ink,3);
      icon(c,card.art[0],-38,-2,135,0,{'#ffa7c0':'#81c8ff','#e67a94':'#4178cf'});
      shape('M69 -54V-94Q82 -83 91 -84',null,ink,8);
      disc(59,-54,12,red);
    }else if(theme==='cities'){
      shape('M-110 -79H110V81H-110Z',cream);
      shape('M-98 -67H98V58H-98Z','#bae2ec',ink,3);
      shape('M-98 15Q-41 -16 17 20Q57 -16 98 8V58H-98Z',color,ink,3);
      shape('M-88 69H-33M-22 69H2',null,'#af794f',3);
      icon(c,card.art[0],-33,-8,145);
      icon(c,card.art[1],47,25,102,.1);
      shape('M71 -15C63 -29 43 -48 43 -65A28 28 0 0 1 99 -65C99 -48 79 -29 71 -15Z',red,ink,5);
      disc(71,-65,10,cream,ink,4);
    }else{
      shape('M-79 -43L-91 -83L-31 -65L-2 -98L21 -63L86 -85L73 -38L111 -15L81 14L103 81L39 62L14 95L-12 62L-85 81L-70 29L-114 5Z',color,ink,5);
      disc(-25,-8,69,cream,ink,4);
      icon(c,card.art[0],-25,-9,160,0,card.art[0]==='1F40E'?{'#a57939':'#f9feff','#6a462f':'#99b6c8'}:null);
      icon(c,card.art[1],52,35,117,.15);
    }
    c.restore();
  }
  // Same composition on the table, the forehead, the confirmation and the pack browser.
  function draw(c,card){
    const seed=Array.from(card.id).reduce((n,x)=>((n*31+x.charCodeAt(0))>>>0),0);
    const tilt=(seed%13-6)*.013;
    c.save();c.lineCap=c.lineJoin='round';
    c.strokeStyle='#a379536b';c.lineWidth=3;
    c.stroke(new Path2D('M64 248 Q161 239 253 246 M88 253 Q113 248 159 251'));
    const theme=card.id.split('-')[0];
    if(theme==='literature'||theme==='songs'||theme==='anime'||theme==='cities'){
      illustratedClue(c,card,theme,seed,tilt);
    }else if(card.number!=null){
      c.save();c.translate(160,143);c.rotate(tilt);
      c.font='900 155px Georgia,serif';c.textAlign='center';c.textBaseline='middle';
      c.lineWidth=9;c.strokeStyle=ink;c.fillStyle=['#69b4b5',ochre,'#d76a52'][seed%3];
      c.strokeText(String(card.number),0,0,236);c.fillText(String(card.number),0,0,236);
      c.restore();
    } else if(card.art.length===1) icon(c,card.art[0],160,142,251,tilt);
    else {
      icon(c,card.art[0],120,127,194,tilt-.065);
      icon(c,card.art[1],221,185,148,.075-tilt);
    }
    c.strokeStyle=seed%2?'#b3753d':'#4c8c8d';c.lineWidth=4;
    c.stroke(new Path2D(seed%2?'M49 105 l-15 -7 M61 86 l-10 -17 M269 203 l15 5':'M261 70 l9 -17 M272 84 l17 -9 M42 178 l-13 4'));
    c.restore();
  }
  let grain;
  function face(c,card,gold=false,forehead=false){
    c.save();
    c.fillStyle=gold?'#fff1bd':'#fff9e9';c.fillRect(0,0,320,400);
    c.strokeStyle=gold?'#f5b320':'#b98553';c.lineWidth=gold?20:6;c.strokeRect(3,3,314,394);
    draw(c,card);
    c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';
    const size=card.name.length<=3?(forehead?79:75):card.name.length===4?65:55;
    c.font='900 '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';
    if(card.kind==='knife' && card.model){
      c.font='900 59px "PingFang SC","Microsoft YaHei",sans-serif';
      c.fillText(card.name.slice(0,-card.model.length),160,291,284);
      c.fillStyle='#784124';
      c.fillText(card.model,160,356,284);
    }else c.fillText(card.name,160,329,284);
    if(!grain){
      grain=document.createElement('canvas');grain.width=grain.height=128;
      const g=grain.getContext('2d');g.fillStyle='#723610';
      for(let i=0;i<3900;i++){g.globalAlpha=Math.random()*.094;g.fillRect(Math.random()*128,Math.random()*128,2,1);}
    }
    c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(0,0,320,400);
    c.restore();
  }
  return {draw,face};
})();
