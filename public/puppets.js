// Room IDs stay stable so existing profiles and reconnects keep their seats.
window.RoundCast = (() => {
  'use strict';

  const specs = {
    gumdrop:  { name: '软糖',   color: 0x8c5add },
    button:   { name: '纽扣',   color: 0x008a85 },
    pretzel:  { name: '椒盐',   color: 0x385cd6 },
    pine:     { name: '小松',   color: 0x65a138 },
    tomato:   { name: '小番茄', color: 0xe53435 },
    chestnut: { name: '板栗',   color: 0x764334 },
    hazel:    { name: '榛子',   color: 0xf2609c },
    caramel:  { name: '焦糖',   color: 0xf39413 }
  };
  const white = 0xededf3;

  function build(id, body, seated = true) {
    const spec = specs[id] || specs.gumdrop;
    const matte = new THREE.MeshStandardMaterial({ color: white, roughness: .81 });
    const accent = new THREE.MeshStandardMaterial({ color: spec.color, roughness: .87 });
    const sphere = new THREE.SphereGeometry(1, 24, 16);
    const joint = (parent, x, y, z) => {
      const group = new THREE.Group();
      group.position.set(x,y,z);
      parent.add(group);
      return group;
    };
    const shape = (parent, geometry, material, x, y, z) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x,y,z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };
    const oval = (parent,x,y,z,a,b,c,material=matte) => {
      const mesh = shape(parent,sphere,material,x,y,z);
      mesh.scale.set(a,b,c);
      return mesh;
    };
    // Smooth lathed profiles give the torso and limbs continuous rounded ends.
    const profile = points => {
      const curve = new THREE.SplineCurve(points.map(p => new THREE.Vector2(...p)));
      return new THREE.LatheGeometry(curve.getPoints(24),24);
    };
    const trunk = joint(body,0,1.12,0);
    const torso = shape(trunk, profile([
      [0,-.13],[.2,-.107],[.31,-.024],[.36,.14],[.348,.36],
      [.304,.55],[.245,.68],[.148,.741],[0,.764]
    ]), matte,0,0,0);
    torso.scale.z=.88;
    const headGroup = joint(trunk,0,.754,.016);
    oval(headGroup,0,.348,0,.38,.406,.37);
    const scarf = shape(trunk,new THREE.TorusGeometry(.207,.081,12,36),accent,0,.733,0);
    scarf.rotation.set(Math.PI/2,.055,0);
    scarf.scale.z=1.18;
    const tail = joint(trunk,-.153,.735,.198);
    oval(tail,0,-.118,.048,.085,.193,.048,accent).rotation.x=-.36;

    const arms = [];
    const armShape = profile([[0,-.798],[.074,-.777],[.118,-.714],[.123,-.659],[.102,-.531],
      [.108,-.32],[.116,-.122],[.115,.009],[.078,.086],[0,.11]]);
    const pos = armShape.attributes.position;
    for (let i=0;i<pos.count;i++) {
      const u = THREE.MathUtils.clamp(-pos.getY(i)/.78,0,1);
      pos.setZ(i,pos.getZ(i)-.048*Math.sin(Math.PI*u));
    }
    armShape.computeVertexNormals();
    const legShape = profile([[0,-.97],[.093,-.952],[.135,-.886],[.138,-.665],
      [.144,-.395],[.162,-.098],[.141,.05],[0,.135]]);
    for (const side of [-1,1]) {
      const shoulder = joint(trunk,side*.278,.51,0);
      shape(shoulder,armShape,matte,0,0,0);
      arms.push(shoulder);
      const hip = joint(body,side*.157,1.10,0);
      if (seated) {
        oval(hip,0,.04,.231,.151,.134,.351);
        oval(hip,0,-.17,.474,.135,.328,.135);
        oval(hip,0,-.46,.532,.137,.11,.185);
      } else {
        hip.rotation.z=side*.077;
        shape(hip,legShape,matte,0,0,0);
        oval(hip,0,-.976,.054,.146,.123,.206);
      }
    }
    if (!seated) {
      // A soft contact shadow at the soles, even when the main light is behind the player.
      const g=new THREE.PlaneGeometry(1.36,.99,32,24);
      const vertices=g.attributes.position;
      const rgba=[];
      for(let i=0;i<vertices.count;i++){
        const x=vertices.getX(i), y=vertices.getY(i);
        const underFoot=((Math.abs(x)-.23)/.158)**2+(y/.21)**2;
        const underBody=(x/.39)**2+(y/.27)**2;
        rgba.push(.024,.014,.023,.62*Math.exp(-underFoot)+.28*Math.exp(-underBody));
      }
      g.setAttribute('color',new THREE.Float32BufferAttribute(rgba,4));
      const contact=new THREE.Mesh(g,new THREE.MeshBasicMaterial({
        vertexColors:true, transparent:true, depthWrite:false
      }));
      contact.rotation.x=-Math.PI/2;
      contact.position.z=.056;
      body.add(contact);
    }
    return {
      trunk, headGroup, tail, arms, matte, accent, seated, color:spec.color,
      cardY:.798, tilt:0, velocity:0
    };
  }

  function setOut(model, out) {
    model.matte.color.setHex(out ? 0x74717b : white);
    model.accent.color.setHex(out ? 0x4d4655 : model.color);
  }

  // Gestures share a spring at the waist. Limit each integration step on slower phones.
  function pose(model, time, dt, action='', age=0, active=false) {
    const {trunk,headGroup,tail,arms,seated}=model;
    const out = action === 'out';
    const k = Math.max(0, Math.min(1,age*5,(1.6-age)*3));
    const wave = action === 'wave' ? k : 0;
    const nod = action === 'yes' ? k*Math.sin(age*13) : 0;
    const shake = action === 'nope' ? k*Math.sin(age*14) : 0;
    const cheer = action === 'haha' || action === 'bravo' ? k : 0;
    const shrug = ['what','sortof','noidea','ugh'].includes(action) ? k : 0;
    const sway = Math.sin(time*1.86);
    const target = out ? -.27 : .043*sway + .17*wave - .16*shrug + .082*shake;
    for (let left=Math.min(.08,dt); left>0; left-=1/90) {
      const step=Math.min(left,1/90);
      model.velocity += ((target-model.tilt)*84-model.velocity*11)*step;
      model.tilt += model.velocity*step;
    }
    const lift = Math.abs(Math.sin(age*10))*cheer;
    trunk.rotation.set(out ? .34 : .025*Math.sin(time*2.1)+.115*nod, -.06*sway, model.tilt);
    trunk.position.y=1.12 + (out ? -.085 : .012*Math.sin(time*2.7)+lift*.09);
    headGroup.rotation.set(out ? .38 : .035*Math.cos(time*2)+.32*nod+(active ? .085*Math.sin(time*6) : 0),
      .1*sway + .58*shake, .05*sway + .03*model.velocity - .21*shrug);
    tail.rotation.z=-.42+model.tilt*.63+.055*Math.sin(time*3.2);
    arms.forEach((arm,i)=>{
      const side=i===0 ? -1 : 1;
      const raised=i===1 ? wave : 0;
      const swing=side*Math.sin(time*2.4);
      // With a seated figure the resting forearm extends over the table.
      const reach=seated ? 1.593 + .008*swing : .1+.12*swing;
      const gesture=Math.max(raised,cheer);
      const angle=reach+(seated && active ? .27*(.6+.5*swing) : 0);
      arm.rotation.order='ZYX';
      arm.rotation.x=-(angle*(1-gesture)+.28*gesture+.41*shrug);
      arm.rotation.z=side*(.253+gesture*(1.94+.32*Math.sin(age*12))+.79*shrug);
      arm.rotation.y=seated ? side*.108*(1-gesture) : 0;
    });
  }
  return {specs, build, pose, setOut};
})();
