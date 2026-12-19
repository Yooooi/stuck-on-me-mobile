// Portraits for the pet deck. The swatches describe the pictured pet, not a breed standard.
(function(){
  const ink='#372522', white='#fffaf0', cream='#ffe6bb', orange='#dc8342',
    silver='#a2a8b4', slate='#626576', black='#41404a', cocoa='#714538',
    chocolate='#975536', rose='#ef9990', honey='#edb441', mint='#93cf8b', blue='#76c9ee';

  // Coat, ear, silhouette, ear shape, iris
  const cats={
    ragdoll:[white,cocoa,'ruff','point',blue],
    british:['#8896ae','#7a879e','round','short',honey],
    american:['#d9dce3',slate,'round','point',mint],
    siamese:[cream,cocoa,'wedge','large',blue],
    maine:['#be8661',cocoa,'ruff','tuft',honey],
    persian:[white,white,'puff','short',blue],
    exotic:[white,orange,'round','short',honey],
    fold:['#e8be87','#c98b5e','round','fold',mint],
    sphynx:['#f2b7ac','#eaa598','wedge','large',mint],
    bengal:['#eda94f','#a85f30','oval','point',mint],
    russian:['#8295a9',slate,'wedge','point',mint],
    forest:[white,'#806e66','ruff','tuft',mint],
    devon:['#c9b9b3','#ab9790','wedge','large',honey],
    munchkin:[cream,orange,'round','point',honey],
    birman:['#fff0d7',chocolate,'ruff','point',blue],
    burmese:['#9b6755',cocoa,'oval','short',honey],
    singapura:['#e1bd94','#b98a65','oval','large',mint],
    siberian:['#d6a273','#9e6845','puff','point',mint],
    lihua:['#ac805c',cocoa,'oval','point',honey],
    oriental:[black,black,'wedge','large',mint]
  };
  // Coat, ear, silhouette, ear shape, muzzle
  const dogs={
    shiba:[orange,orange,'oval','point',cream],
    husky:[slate,black,'ruff','point',white],
    golden:['#efbb65','#d79142','ruff','floppy',cream],
    lab:['#f6d89b','#e6b56b','oval','flop',cream],
    collie:[black,black,'ruff','tip',white],
    samoyed:[white,white,'ruff','point',white],
    corgi:['#eea247',orange,'oval','bat',white],
    pom:['#efa24d',orange,'puff','point',cream],
    bichon:[white,white,'puff','curl',white],
    poodle:['#c57f4f','#9f5635','round','curl','#eab480'],
    schnauzer:[slate,black,'oval','tip','#e8e2d8'],
    chihuahua:['#d6a067','#b07849','wedge','large',cream],
    shepherd:['#cc8b4e',cocoa,'wedge','tuft',black],
    beagle:['#cf793b',cocoa,'oval','floppy',white],
    dachshund:[chocolate,cocoa,'oval','floppy','#da8e57'],
    pug:['#e5bf8d',black,'tipface','tip',black],
    frenchie:[black,black,'tipface','bat',white],
    malamute:[slate,slate,'puff','short',white],
    akita:['#df9957','#ca783b','round','short',cream],
    dalmatian:[white,black,'oval','flop',white]
  };
  const outlines={
    round:'M-24 3C-24 -25 24 -25 24 3C24 30 -24 30 -24 3Z',
    oval:'M-23 3C-23 -26 23 -26 23 3C23 16 10 22 0 22S-23 16 -23 3Z',
    wedge:'M-21 0C-21 -25 21 -25 21 0Q21 8 8 18Q0 25 -8 18Q-21 8 -21 0Z',
    tipface:'M-22 3C-24 -24 24 -24 22 3Q26 22 0 22Q-26 22 -22 3Z',
    ruff:'M-24 1Q-22 -19 -4 -18L2 -22L1 -18Q22 -19 24 1L27 7L23 7L27 14L19 14L20 19L14 18L11 23L6 21L0 26L-6 21L-11 23L-14 18L-20 19L-19 14L-27 14L-23 7L-27 7Z',
    puff:'M-26 4Q-32 -2 -25 -8Q-27 -16 -18 -17Q-16 -24 -9 -21Q-3 -27 2 -22Q9 -26 14 -20Q23 -21 23 -13Q31 -9 26 -2Q32 3 26 9Q28 18 20 18Q17 26 10 22Q4 29 -2 24Q-11 29 -15 22Q-24 23 -23 16Q-32 12 -26 4Z'
  };
  const ears={
    point:['M7 -13Q14 -24 22 -26Q25 -17 22 0Z','M13 -14L20 -21L20 -7Z'],
    short:['M8 -12Q13 -24 20 -22Q25 -19 21 -3Z','M13 -14Q20 -23 19 -9Z'],
    large:['M4 -13Q17 -27 31 -27Q31 -6 18 2Z','M12 -13L27 -22Q26 -10 18 -4Z'],
    tuft:['M6 -13Q17 -25 22 -26L24 -31L25 -21L27 -24Q26 -8 21 0Z','M13 -14L21 -23L21 -7Z'],
    bat:['M8 -10C9 -36 30 -37 27 -15Q26 -5 19 1Z','M13 -11Q17 -30 23 -23Q27 -14 19 -5Z'],
    fold:['M9 -14Q16 -22 23 -13L20 -4Q16 -11 9 -14Z'],
    tip:['M10 -13Q22 -25 29 -8L23 0L18 -10Z'],
    flop:['M13 -13Q20 -17 29 -7L25 8Q20 10 18 5Z'],
    floppy:['M13 -13Q22 -16 27 -3Q37 19 23 18Q16 16 18 5Q19 -6 13 -13Z'],
    curl:['M12 -13Q24 -22 27 -10Q34 -6 29 2Q36 12 28 15Q25 22 17 15Q12 12 16 3Q11 -4 15 -7Z']
  };
  window.PetArt=function(c,key){
    const cat=key in cats;
    const [coat,ear,face,style,accent]=cat?cats[key]:dogs[key];
    const is=(...keys)=>keys.includes(key);
    function paint(p,fill,stroke,w){
      if(fill){c.fillStyle=fill;c.fill(p);}
      if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p);}
    }
    function path(d,fill,stroke=ink,w=1.8){paint(new Path2D(d),fill,stroke,w);}
    function oval(x,y,a,b,fill,stroke=null,w=1.3,angle=0){
      const p=new Path2D();p.ellipse(x,y,a,b,angle,0,Math.PI*2);paint(p,fill,stroke,w);
    }
    function both(draw){
      c.save();draw();c.scale(-1,1);draw();c.restore();
    }
    const shortLegs=is('corgi','munchkin','dachshund');
    c.save();c.translate(36,36);
    if(shortLegs){
      c.translate(key==='dachshund'?-11:0,-6);c.scale(.78,.78);
      if(key==='dachshund'){
        path('M-16 10L10 14Q53 10 52 24Q57 21 57 13Q63 25 52 29L51 41H42L41 32H17V37H7V32H-7V37H-17Z',coat);
      }else path('M-14 11Q-24 39 0 38Q24 39 14 11Z',coat);
      oval(0,27,10,10,cream);
    }
    const front=['tip','flop','floppy','fold','curl'].includes(style);
    function drawEars(){
      both(()=>{
        const [outer,inner]=ears[style];
        path(outer,ear);
        if(inner)path(inner,cat||is('frenchie','corgi','chihuahua')?rose:'#754636',ink,1);
      });
    }
    if(!front)drawEars();
    path(outlines[face],coat);
    c.save();c.clip(new Path2D(outlines[face]));
    if(is('ragdoll','forest','exotic','munchkin','collie','beagle','corgi','frenchie')){
      path('M-28 -24H28V6Q9 10 0 -12Q-9 10 -28 6Z',key==='beagle'?black:ear,null);
      if(!cat)path('M-3 -20Q-1 -5 -8 8H8Q1 -5 3 -20Z',white,null);
      if(key==='beagle')both(()=>oval(12,1,10,8,coat));
    }
    if(is('siamese','birman','burmese')){
      both(()=>oval(7,3,11,10,ear,null,1,-.45));
      oval(0,9,11,8,ear);
    }
    if(is('shiba','akita','pom','husky','malamute','shepherd')){
      both(()=>{
        path('M0 6Q17 11 27 -1V28H-1Z',key==='shepherd'?'#eab469':accent,null);
        if(is('husky','malamute'))path('M2 9Q3 -13 17 -9L22 9Z',white,null);
        else oval(10,-6,3.3,1.6,white);
      });
      if(is('husky','malamute'))path('M-5 7L0 -16L5 7Z',white,null);
    }
    if(is('american','lihua','maine','siberian','fold','munchkin','exotic')){
      const stripe=is('american','lihua')?ear:'#925234';
      both(()=>{
        path('M3 -22L2 -7L9 -19ZM16 6L26 1V6ZM15 10L25 9V14Z',stripe,null);
      });
    }
    if(is('dalmatian','bengal')){
      for(const [x,y,r] of [[-16,-9,5],[1,-13,3],[15,9,4],[-19,6,2.8],[12,-11,3],[-8,16,3]]){
        oval(x,y,r,r*.8,ink);
        if(cat)oval(x,y,r*.53,r*.38,chocolate);
      }
      if(!cat)oval(10,0,7,8,black);
    }
    if(is('sphynx','pug','devon')){
      const lines=key==='devon'?'M-12 -10q3 5 6 0t6 0t6 0t6 0M-6 -5q3 5 6 0t6 0':
        'M-9 -9Q0 -13 9 -9M-6 -6Q0 -9 6 -6';
      path(lines,null,key==='pug'?cocoa:'#a05d57',1.3);
    }
    c.restore();
    path(outlines[face],null);
    if(front)drawEars();
    if(is('poodle','bichon')){
      path('M-16 -11Q-19 -21 -9 -19Q-4 -27 2 -21Q12 -26 14 -17Q21 -11 14 -7Q7 -3 2 -8Q-4 -3 -9 -8Q-16 -5 -16 -11Z',coat,ink,1.5);
    }else if(is('persian','siberian','pom')){
      path('M-15 -14Q-14 -23 -7 -21Q0 -29 8 -21Q14 -23 16 -14',coat);
    }
    if(is('schnauzer','dachshund','shepherd')){
      both(()=>oval(10,-5,5,2,key==='schnauzer'?white:'#e4ac70',ink,1,-.14));
    }
    // Eyes and glints stay legible on the small 3D cards.
    const flat=is('pug','frenchie','persian','exotic');
    const large=is('singapura','devon','chihuahua','pug','persian','exotic');
    both(()=>{
      const x=10,y=flat?0:1;
      const size=large?5.7:cat||is('husky','malamute')?4.8:4.1;
      if(is('samoyed','akita'))path('M6 2Q10 -4 14 2',null,ink,2.6);
      else {
        const iris=cat?accent:key==='husky'?blue:'#b27447';
        oval(x,y,size,size,iris,ink,1.4);
        oval(x,y,size*.59,size*.73,ink);
        oval(x-1.3,y-1.55,1.35,1.35,white);
      }
      if(!is('dalmatian','siamese','birman','oriental','shepherd'))
        oval(15,7,2.9,1.55,'#ef907a');
    });
    c.save();c.translate(0,flat?-2:0);
    if(cat){
      if(!is('siamese','birman','burmese','oriental','sphynx','russian','british'))
        oval(0,10,9,5.7,white);
      if(!is('sphynx','devon'))both(()=>path('M14 8L26 6M14 11L25 13',null,ink,1.1));
      path('M-3 6Q0 5 3 6L0 9Z',rose,ink,1.2);
      path('M0 9Q-2 14 -5 10M0 9Q2 14 5 10',null,ink,1.45);
    }else{
      if(key==='schnauzer'){
        path('M0 5Q14 1 16 17L10 15L8 21L4 18L0 24L-4 18L-8 21L-10 15L-16 17Q-14 1 0 5Z',accent);
      }else oval(0,10,flat?11:10,flat?10:8,accent);
      const lip=accent===black?cream:ink;
      if(!is('akita','dalmatian','malamute','pug','shepherd','schnauzer')){
        path('M-4 12V16C-4 22 4 22 4 16V12Z',rose,ink,1.4);
        path('M0 13V16',null,'#a64445',1);
      }
      path('M-7 10Q-4 15 0 10Q4 15 7 10',null,lip,1.65);
      path('M-4 6Q0 4 4 6Q5 9 0 11Q-5 9 -4 6Z',ink,lip,1.15);
      oval(-1,7,1.5,.75,white);
    }
    c.restore();
    if(shortLegs||key==='birman'){
      const y=shortLegs?37:23;
      both(()=>{
        oval(12,y,7,5,key==='dachshund'?chocolate:white,ink,1.8);
        oval(10,y+2.6,.6,1.6,ink);oval(14,y+2.6,.6,1.6,ink);
      });
    }
    c.restore();
  };
})();
