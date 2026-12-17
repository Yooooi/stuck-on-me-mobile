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

  function icon(c,code,x,y,size,tilt=0){
    c.save();c.translate(x,y);c.rotate(tilt);c.scale(size/72,size/72);c.translate(-36,-36);
    if(code.startsWith('sg:')) window.ThreeKingdomsArt(c,code.slice(3));
    else if(!window.CardShapes[code]) bug(c,code);
    else for(const {p,fill,stroke,width,matrix} of layers(code)){
      if(matrix){ c.save(); c.transform(...matrix); }
      if(fill){c.fillStyle=fill;c.fill(p);}
      if(stroke){
        c.strokeStyle=stroke;c.lineWidth=width*.92;c.stroke(p);
      }
      if(matrix) c.restore();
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
    if(card.number!=null){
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
    c.fillText(card.name,160,329,284);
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
