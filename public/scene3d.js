// Mobile party scene
window.StuckOnMe3D = (() => {
  'use strict';
  THREE.ColorManagement.legacyMode = false;

  const AVATAR_SPECS = window.RoundCast.specs;

  // ==================== PROCEDURAL TEXTURES ====================
  function createWoodTexture(baseHex = '#52301b', grainHex = '#331a0c', planks = true) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 180; i++) {
      ctx.strokeStyle = grainHex;
      ctx.globalAlpha = 0.1 + Math.random() * 0.16;
      ctx.lineWidth = 1 + Math.random() * 2.5;
      const y = Math.random() * 512;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(170, y + (Math.random() - 0.5) * 14, 340, y + (Math.random() - 0.5) * 14, 512, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    if (planks) {
      ctx.strokeStyle = 'rgba(24, 10, 4, 0.42)';
      ctx.lineWidth = 3;
      for (let y = 64; y < 512; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(512, y);
        ctx.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createOliveWallpaperTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#305451';
    ctx.fillRect(0, 0, 256, 256);

    // Subtle dark-olive vertical stripes
    ctx.fillStyle = 'rgba(25, 58, 55, 0.35)';
    for (let x = 0; x < 256; x += 32) {
      ctx.fillRect(x, 0, 12, 256);
    }
    // Delicate cottage floral diamonds
    ctx.fillStyle = 'rgba(182, 194, 140, 0.2)';
    for (let y = 16; y < 256; y += 48) {
      for (let x = 22; x < 256; x += 32) {
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(12, 3);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createHearthTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 384;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#a38980';
    ctx.fillRect(0,0,384,384);
    for (let y=0; y<8; y++) {
      for (let x=-1; x<4; x++) {
        drawRoundedRect(ctx,x*96+(y%2)*48+2,y*48+2,92,44,5);
        ctx.fillStyle = ['#f1b094','#dda297','#e9c0a5','#ffcda6'][(x+1+y*3)%4];
        ctx.fill();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2,1.5);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createFeltBumpTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4500; i++) {
      const v = 88 + Math.floor(Math.random() * 88);
      ctx.strokeStyle = `rgb(${v},${v},${v})`;
      ctx.lineWidth = 0.9;
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const a = Math.random() * Math.PI * 2;
      const len = 3 + Math.random() * 6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2.2, 1.2);
    return tex;
  }

  function createDaylightWindowTexture() {
    // sunlit rolling green hills & warm golden sky!
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    const sky = ctx.createLinearGradient(0, 0, 0, 340);
    sky.addColorStop(0, '#7cc0eb');
    sky.addColorStop(0.65, '#bfe2f2');
    sky.addColorStop(1, '#ffebba');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 512);

    // Soft puffy clouds
    ctx.fillStyle = 'rgba(255, 252, 240, 0.88)';
    [[110, 120, 46], [150, 112, 38], [360, 155, 50], [405, 162, 36]].forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Distant sunlit hills
    ctx.fillStyle = '#89b36b';
    ctx.beginPath();
    ctx.moveTo(0, 512);
    ctx.lineTo(0, 340);
    ctx.quadraticCurveTo(140, 265, 290, 330);
    ctx.quadraticCurveTo(420, 280, 512, 325);
    ctx.lineTo(512, 512);
    ctx.closePath();
    ctx.fill();

    // Closer lush green hill + cozy stylized trees
    ctx.fillStyle = '#5e8e48';
    ctx.beginPath();
    ctx.moveTo(0, 512);
    ctx.lineTo(0, 395);
    ctx.quadraticCurveTo(220, 340, 512, 405);
    ctx.lineTo(512, 512);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#426b32';
    [[90, 365, 34], [130, 375, 26], [390, 372, 38]].forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createClockTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f8f0dc';
    ctx.beginPath();
    ctx.arc(128, 128, 120, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3b2416';
    ctx.lineWidth = 14;
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.strokeStyle = '#2d1c12';
      ctx.lineWidth = i % 3 === 0 ? 6 : 3;
      ctx.beginPath();
      ctx.moveTo(128 + Math.cos(a) * 86, 128 + Math.sin(a) * 86);
      ctx.lineTo(128 + Math.cos(a) * 102, 128 + Math.sin(a) * 102);
      ctx.stroke();
    }
    // Clock hands
    ctx.strokeStyle = '#1f140d';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(128, 64);
    ctx.moveTo(128, 128);
    ctx.lineTo(178, 148);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createDoilyTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 512, 512);
    ctx.fillStyle = '#e8be8f';
    ctx.beginPath();
    ctx.arc(256, 256, 224, 0, Math.PI * 2);
    ctx.fill();

    // Scalloped lace edge
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(256 + Math.cos(a) * 226, 256 + Math.sin(a) * 226, 22, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(180, 150, 110, 0.45)';
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.arc(256, 256, 195, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalCompositeOperation='destination-out';
    for(let n=0;n<28;n++){
      ctx.beginPath();
      ctx.ellipse(256,36,6,12,0,0,Math.PI*2);
      ctx.ellipse(256,90,5,9,0,0,Math.PI*2);
      ctx.fill();
      ctx.translate(256,256);
      ctx.rotate(Math.PI/14);
      ctx.translate(-256,-256);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createPopcornBowlTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');
    for (let x = 0; x < 256; x += 32) {
      ctx.fillStyle = (x / 32) % 2 === 0 ? '#cf3f2e' : '#faf2df';
      ctx.fillRect(x, 0, 32, 128);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  const RACK_THICKNESS = .096;
  const CARD_LEAN = -.17;
  const PAPER_COLOR = new THREE.Color(0xfff9ef);

  // One indexed solid with a printed face, a folded back and a bevel on both sides.
  // The rounded corners share the same footprint on the rack and on the forehead.
  function createCardGeometry(width, height, depth) {
    const geometry = new THREE.BufferGeometry();
    const radius = width * .057, bevel = depth * .22, half = depth / 2;
    const contour = [];
    const positions = [], normals = [], colors = [], uvs = [], indices = [];
    for (let corner = 0; corner < 4; corner++) {
      const cx = (corner === 0 || corner === 3 ? 1 : -1) * (width / 2 - radius);
      const cy = (corner < 2 ? 1 : -1) * (height / 2 - radius);
      for (let step = 0; step <= 3; step++) {
        const angle = (corner + step / 3) * Math.PI / 2;
        contour.push([cx, cy, Math.cos(angle), Math.sin(angle)]);
      }
    }
    const count = contour.length;
    function ring(z, inset, slope, tint) {
      const first = positions.length / 3;
      const color = new THREE.Color(tint);
      const nz = Math.sin(slope), side = Math.cos(slope);
      for (const [cx, cy, nx, ny] of contour) {
        const x = cx + (radius - inset) * nx, y = cy + (radius - inset) * ny;
        positions.push(x, y, z);
        normals.push(nx * side, ny * side, nz);
        colors.push(color.r, color.g, color.b);
        // After a forward flip the top of the back is at the hinge.
        uvs.push(.5 + x / (width - 2 * inset), .5 + (z < 0 ? -y : y) / (height - 2 * inset));
      }
      return first;
    }
    function band(a, b) {
      for (let i = 0; i < count; ++i) {
        const j = (i + 1) % count;
        indices.push(a+i, a+j, b+i, a+j, b+j, b+i);
      }
    }
    const rear = ring(-half, bevel, -.93, 0xd5a56f);
    const lower = ring(-half + bevel, 0, 0, 0xbc8754);
    const upper = ring(half - bevel, 0, 0, 0xe1bc84);
    const rim = ring(half, bevel, .93, 0xffebc3);
    band(rear, lower);
    band(lower, upper);
    band(upper, rim);
    geometry.addGroup(0, indices.length, 0);
    for (const sign of [1, -1]) {
      const start = indices.length;
      const base = ring(sign * half, bevel, sign * Math.PI / 2, 0xffffff);
      for (let i = 1; i < count - 1; i++) {
        const a = base + i, b = a + 1;
        if (sign > 0) indices.push(base, a, b);
        else indices.push(base, b, a);
      }
      geometry.addGroup(start, indices.length - start, sign > 0 ? 1 : 2);
    }
    geometry.setIndex(indices);
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    return geometry;
  }

  function cardEdgeMaterial() {
    return new THREE.MeshStandardMaterial({vertexColors:true, roughness:.59, emissive:0x3a2315});
  }


  function createCardFaceTexture(card, opts = {}) {
    const { isMystery = false, isBack = false, isGold = false, isForehead = false } = opts;
    const c = document.createElement('canvas');
    c.width = 320;
    c.height = 400;
    const ctx = c.getContext('2d');

    if (isBack) {
      // Card back visible when the hinge is folded
      ctx.fillStyle = '#9c7853';
      ctx.fillRect(0, 0, 320, 400);
      drawRoundedRect(ctx, 12, 12, 296, 376, 22);
      ctx.fillStyle = '#b88b67';
      ctx.fill();
      drawRoundedRect(ctx, 22, 22, 276, 356, 16);
      ctx.strokeStyle = 'rgba(72, 44, 22, 0.45)';
      ctx.lineWidth = 6;
      ctx.setLineDash([12, 8]);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(54, 32, 15, 0.72)';
      ctx.font = '900 156px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', 160, 195);

      if (card) {
        ctx.fillStyle = '#341e18';
        ctx.font = '900 65px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.fillText(card.name, 160, 297, 270);
      }
    } else if (isMystery) {
      ctx.fillStyle = '#d4a66a';
      ctx.fillRect(0, 0, 320, 400);
      drawRoundedRect(ctx, 10, 10, 300, 380, 22);
      ctx.fillStyle = '#faf3e3';
      ctx.fill();
      drawRoundedRect(ctx, 22, 22, 276, 356, 16);
      ctx.strokeStyle = '#d65d35';
      ctx.lineWidth = 9;
      ctx.setLineDash([16, 10]);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#d64c24';
      ctx.font = '900 184px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', 160, 178);

      ctx.fillStyle = '#3b2110';
      ctx.font = '900 36px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText('猜猜我是谁', 160, 330);
    } else {
      window.CardArt.face(ctx,card,isGold,isForehead);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  // ==================== 3D SCENE ENGINE ====================
  class Scene3D {
    constructor(canvas, overlayContainer, callbacks = {}) {
      this.canvas = canvas;
      this.overlayContainer = overlayContainer;
      this.callbacks = callbacks;

      this.clock = new THREE.Clock();
      this.elapsed = 0;

      // Shared textures
      this.walnutTex = createWoodTexture('#4e2e1a', '#2c160a', false);
      this.woodPlankTex = createWoodTexture('#5e3921', '#381e0e', true);
      this.wallpaperTex = createOliveWallpaperTexture();
      this.feltBump = createFeltBumpTexture();
      this.cardTexCache = new Map();

      // Scene & Renderer
      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x2e2318);
      this.scene.fog = new THREE.FogExp2(0x522f37, 0.04);

      this.camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 60);
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        powerPreference: 'high-performance'
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(window.innerWidth, window.innerHeight, false);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.outputEncoding = THREE.sRGBEncoding;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 0.91;

      // Camera control state
      this.lens = new THREE.Vector3(0,0,1);
      this.lensTarget = this.lens.clone();
      this.cameraMode = 'home';
      this.cameraPosTarget = new THREE.Vector3(0, 3.2, 3.4);
      this.cameraLookTarget = new THREE.Vector3(0, 2.1, -2.0);
      this.currentLook = new THREE.Vector3(0, 2.1, -2.0);
      this.panYawOffset = 0;
      this.panPitchOffset = 0;
      this.zoomOffset = 0;
      this.shakeTime = 0;
      this.shakeIntensity = 0;
      this.redMoodTimer = 0; // Dramatic red lighting shift on wrong guess!
      this.lampOn = true;

      // Pointer / Drag / Swipe-Knock detection
      this.raycaster = new THREE.Raycaster();
      this.pointers = new Map();
      this.gesture = null;
      this.lastTap = null;

      // Registries
      this.puppetsGroup = new THREE.Group();
      this.scene.add(this.puppetsGroup);
      this.puppetEntries = new Map();
      this.homePuppetEntry = null;
      this.rackScene = new THREE.Scene();
      const shade=document.createElement('canvas');
      shade.width=shade.height=128;
      const ctx=shade.getContext('2d');
      const falloff=ctx.createRadialGradient(64,64,0,64,64,64);
      falloff.addColorStop(0,'#140405e0');
      falloff.addColorStop(.64,'#190605a3');
      falloff.addColorStop(1,'#18040300');
      ctx.fillStyle=falloff;
      ctx.fillRect(0,0,128,128);
      this.contactTexture=new THREE.CanvasTexture(shade);
      this.rackCamera = new THREE.PerspectiveCamera(40,1,.1,65);
      this.rackGroup = new THREE.Group();
      const key = new THREE.DirectionalLight(0xffdaa4,1.62);
      key.position.set(-2,6,3);
      this.rackScene.add(this.rackGroup,key,new THREE.HemisphereLight(0xffe7c9,0xc78d73,.68));

      this.cardTiles = [];
      this.currentBoardCardsKey = '';
      this.lastBoardCards = [];
      this.lastEliminatedIds = [];
      this.guessMode = false;

      // Particles & Party Props
      this.fxParticles = [];
      this.fxGroup = new THREE.Group();
      this.scene.add(this.fxGroup);
      this.partyLevel = 0;

      // Turn arrow & Spotlight
      this.turnArrowTargetAngle = Math.PI;
      this.turnSpotlightTarget = new THREE.Object3D();
      this.scene.add(this.turnSpotlightTarget);

      this.lastPhase = 'home';
      this.activeTurnId = null;
      this.myPlayerId = null;

      this.buildLights();
      this.buildCottage();
      this.buildPartyDecorations();
      this.buildHomePreviewPuppet('gumdrop');
      this.bindInput();
      this.frameObserver = new ResizeObserver(() => this.updateCameraTargets());
      document.querySelectorAll('.stage-spacer-home,.lobby-3d-viewport,.game-3d-spacer').forEach(
        stage => this.frameObserver.observe(stage)
      );
      this.handleResize();
      this.lens.copy(this.lensTarget);
      this.camera.position.copy(this.cameraPosTarget);
      this.currentLook.copy(this.cameraLookTarget);

      window.addEventListener('resize', () => this.handleResize());
      this.animate();
    }

    // ==================== LIGHTING RIG (GOLDEN DAYLIGHT + DRAMATIC RED BURST) ====================
    buildLights() {
      // Warm cozy golden-hour ambient
      this.hemiLight = new THREE.HemisphereLight(0xfff4ed, 0xb18590, 0.72);
      this.scene.add(this.hemiLight);

      // Warm pendant lamp above table
      this.lampLight = new THREE.PointLight(0xffcf87, 1.45, 22, 1.3);
      this.lampLight.position.set(0, 4.4, 0);
      // A single directional shadow pass instead of six point-light faces.
      this.scene.add(this.lampLight);

      // Golden-hour sunlight streaming in from the left cottage window!
      this.sunLight = new THREE.DirectionalLight(0xffe4b3, 0.78);
      this.sunLight.position.set(-4.2, 7.5, 3.6);
      this.sunLight.castShadow = true;
      this.sunLight.shadow.mapSize.set(1024, 1024);
      Object.assign(this.sunLight.shadow.camera, { left:-4, right:4, top:4, bottom:-4, near:0.5, far:17 });
      this.sunLight.shadow.normalBias = 0.015;
      this.sunLight.shadow.bias = -0.0003;
      this.sunLight.target.position.set(0,1.4,0);
      this.scene.add(this.sunLight.target);
      this.scene.add(this.sunLight);

      // Soft front fill so your walnut card rack is always super legible
      const frontFill = new THREE.DirectionalLight(0xdfeaff, 0.36);
      frontFill.position.set(0.6, 4.2, 4.8);
      this.frontFill=frontFill;
      this.scene.add(frontFill);

      // Dynamic spotlight tracking active speaker (turns crimson red on wrong guess!)
      this.turnSpotlight = new THREE.SpotLight(0xffd778, 0, 13, Math.PI / 5.2, 0.55, 1.1);
      this.turnSpotlight.position.set(0, 5.2, 0.2);
      this.turnSpotlight.target = this.turnSpotlightTarget;
      this.scene.add(this.turnSpotlight);

      // Dramatic Red Burst Ambient Light (off by default, flares on wrong guess!)
      this.redBurstLight = new THREE.PointLight(0xff2e24, 0, 18, 1.2);
      this.redBurstLight.position.set(0, 3.8, 0);
      this.scene.add(this.redBurstLight);
    }

    // ==================== COUNTRY COTTAGE ENVIRONMENT ====================
    buildCottage() {
      const env = new THREE.Group();
      this.scene.add(env);

      // 1. Warm Dark-Walnut Floorboards
      const floorTex = this.woodPlankTex.clone();
      floorTex.needsUpdate = true;
      floorTex.repeat.set(6, 6);
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(11.5, 32),
        new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.72 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      env.add(floor);

      // 2. Olive-Green Cottage Walls + Dark Walnut Wainscoting & Beams
      const wallR = 8.2;
      const upperWall = new THREE.Mesh(
        new THREE.CylinderGeometry(wallR, wallR, 7.2, 8, 1, true),
        new THREE.MeshStandardMaterial({ map: this.wallpaperTex, roughness: 0.92, side: THREE.BackSide })
      );
      upperWall.position.y = 3.6;
      env.add(upperWall);

      const wainscotTex = this.woodPlankTex.clone();
      wainscotTex.needsUpdate = true;
      wainscotTex.repeat.set(10, 1);
      const wainscot = new THREE.Mesh(
        new THREE.CylinderGeometry(wallR - 0.05, wallR - 0.05, 2.05, 8, 1, true),
        new THREE.MeshStandardMaterial({ map: wainscotTex, roughness: 0.68, side: THREE.BackSide })
      );
      wainscot.position.y = 1.02;
      env.add(wainscot);

      const beamMat = new THREE.MeshStandardMaterial({ map: this.walnutTex, roughness: 0.68 });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 7.2, 0.32), beamMat);
        post.position.set(Math.sin(a) * (wallR - 0.16), 3.6, Math.cos(a) * (wallR - 0.16));
        post.rotation.y = a;
        env.add(post);
      }

      // Exposed Ceiling Rafters
      [-2.2, 0, 2.2].forEach((z) => {
        const rafter = new THREE.Mesh(new THREE.BoxGeometry(15, 0.26, 0.28), beamMat);
        rafter.position.set(0, 6.2, z);
        env.add(rafter);
      });

      // 3. CENTER-BACK STONE/PLASTER FIREPLACE CHIMNEY (-Z wall)
      const fpGroup = new THREE.Group();
      fpGroup.position.set(0, 0, -7.25);
      const plasterMat = new THREE.MeshStandardMaterial({ color: 0x78483b, map: createHearthTexture(), roughness: 0.94 });
      const chimneyLower = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 0.85), plasterMat);
      chimneyLower.position.y = 1.2;
      const chimneyUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.32, 4.2, 4), plasterMat);
      chimneyUpper.rotation.y = Math.PI / 4;
      chimneyUpper.position.y = 4.4;
      const hearthHole = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 1.2, 0.2),
        new THREE.MeshStandardMaterial({ color: 0x241610, roughness: 0.95 })
      );
      hearthHole.position.set(0, 0.65, 0.38);
      // Warm glowing embers in fireplace
      const ember = new THREE.Mesh(
        new THREE.SphereGeometry(0.35, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0xff7b29 })
      );
      ember.scale.set(1.5, 0.6, 0.6);
      ember.position.set(0, 0.28, 0.42);
      const mantel = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.18, 1.05), beamMat);
      mantel.position.set(0, 2.42, 0.08);
      // Framed picture & ceramic vase on mantel
      const picFrame = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.72, 0.08), beamMat);
      picFrame.position.set(0, 3.08, 1.00);
      const picArt = new THREE.Mesh(
        new THREE.PlaneGeometry(0.76, 0.58),
        new THREE.MeshBasicMaterial({map:createDaylightWindowTexture()})
      );
      picArt.position.set(0, 3.08, 1.05);
      const vase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.14, 0.36, 12),
        new THREE.MeshStandardMaterial({ color: 0xc9553d, roughness: 0.4 })
      );
      vase.position.set(-0.92, 2.68, 0.35);
      fpGroup.add(chimneyLower, chimneyUpper, hearthHole, ember, mantel, picFrame, picArt, vase);
      env.add(fpGroup);

      // 4. ROUND CREAM WALL CLOCK (right of fireplace)
      const clockMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.46, 0.08, 24),
        new THREE.MeshStandardMaterial({ map: createClockTexture(), roughness: 0.5 })
      );
      clockMesh.rotation.x = Math.PI / 2;
      clockMesh.position.set(2.45, 3.85, -7.2);
      env.add(clockMesh);

      // 5. DARK PANELED WOODEN DOOR (left of fireplace)
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.55, 3.4, 0.12), beamMat);
      door.position.set(-2.55, 1.7, -7.15);
      const knob = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xe6b44c, metalness: 0.8, roughness: 0.25 })
      );
      knob.position.set(-2.0, 1.55, -7.04);
      env.add(door, knob);

      // 6. SUNLIT LEFT WINDOW OVERLOOKING GREEN HILLS + MUSTARD SOFA + RECORD PLAYER!
      const sunWin = new THREE.Group();
      sunWin.position.set(-7.1, 3.55, -1.6);
      sunWin.rotation.y = Math.PI / 2;
      const pane = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 2.2),
        new THREE.MeshBasicMaterial({ map: createDaylightWindowTexture() })
      );
      sunWin.add(pane);
      const fTop = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.18, 0.2), beamMat); fTop.position.y = 1.15;
      const fBot = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.22, 0.26), beamMat); fBot.position.y = -1.15;
      const fL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.3, 0.2), beamMat); fL.position.x = -1.62;
      const fR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.3, 0.2), beamMat); fR.position.x = 1.62;
      const fV = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.2, 0.12), beamMat);
      const fH = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.09, 0.12), beamMat);
      sunWin.add(fTop, fBot, fL, fR, fV, fH);
      env.add(sunWin);

      // Mustard-Yellow Plush Sofa below window
      const sofaMat = new THREE.MeshStandardMaterial({ color: 0xdca537, bumpMap: this.feltBump, bumpScale: 0.02, roughness: 0.9 });
      const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 2.6), sofaMat);
      sofaBase.position.set(-6.1, 0.42, -1.6);
      const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.95, 2.6), sofaMat);
      sofaBack.position.set(-6.5, 0.98, -1.6);
      env.add(sofaBase, sofaBack);

      // Interactive Record Player on right sideboard (tap to toggle cozy cabin BGM!)
      const sideboard = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.4, 2.2), beamMat);
      sideboard.position.set(5.9, 0.7, -2.5);
      env.add(sideboard);

      this.recordPlayerGroup = new THREE.Group();
      this.recordPlayerGroup.position.set(5.85, 1.48, -2.5);
      const rpBox = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.16, 0.75), new THREE.MeshStandardMaterial({ color: 0xb8523b, roughness: 0.5 }));
      const vinyl = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.02, 20), new THREE.MeshStandardMaterial({ color: 0x181818, roughness: 0.3 }));
      vinyl.position.y = 0.09;
      const label = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.025, 14), new THREE.MeshStandardMaterial({ color: 0xe8a82e }));
      label.position.y = 0.095;
      this.recordPlayerGroup.add(rpBox, vinyl, label);
      this.recordPlayerGroup.traverse((o) => { o.userData.toy = 'record_player'; });
      this.vinylMesh = vinyl;
      env.add(this.recordPlayerGroup);

      // 7. MOCHI THE SLEEPING CAT ON BURGUNDY ARMCHAIR (Right-back behind table — CLICKABLE TO PET!)
      this.mochiGroup = new THREE.Group();
      this.mochiGroup.position.set(3.55, 0, -4.45);
      this.mochiGroup.rotation.y = -0.58;

      const chairMat = new THREE.MeshStandardMaterial({ color: 0x7d2932, bumpMap: this.feltBump, bumpScale: 0.025, roughness: 0.92 });
      const armSeat = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.55, 1.15), chairMat);
      armSeat.position.y = 0.45;
      const armBack = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.15, 0.28), chairMat);
      armBack.position.set(0, 1.05, -0.45);
      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.48, 1.1), chairMat); armL.position.set(-0.56, 0.78, 0);
      const armR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.48, 1.1), chairMat); armR.position.set(0.56, 0.78, 0);
      this.mochiGroup.add(armSeat, armBack, armL, armR);

      // Mochi curled-up dark-grey cat body
      this.mochiCat = new THREE.Group();
      this.mochiCat.position.set(0, 0.86, 0.05);
      const catMat = new THREE.MeshStandardMaterial({ color: 0x454952, bumpMap: this.feltBump, bumpScale: 0.02, roughness: 0.9 });
      const catBody = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), catMat);
      catBody.scale.set(1.25, 0.72, 1.0);
      const catHead = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), catMat);
      catHead.position.set(0.24, 0.08, 0.16);
      [-1, 1].forEach((s) => {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.14, 4), catMat);
        ear.position.set(0.24 + s * 0.11, 0.27, 0.16);
        this.mochiCat.add(ear);
      });
      const catTail = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 8, 16, Math.PI * 1.1), catMat);
      catTail.rotation.x = Math.PI / 2;
      catTail.position.set(-0.08, -0.05, 0.16);

      // Tiny Golden Crown on Mochi (only shown if nobody solved a round!)
      this.mochiCrown = this.createCrownMesh(0.55);
      this.mochiCrown.position.set(0.24, 0.36, 0.16);
      this.mochiCrown.visible = false;

      this.mochiCat.add(catBody, catHead, catTail, this.mochiCrown);
      this.mochiGroup.add(this.mochiCat);
      this.mochiGroup.traverse((o) => { o.userData.toy = 'mochi'; });
      env.add(this.mochiGroup);

      // Floating Zzz badge for Mochi
      this.mochiLabelEl = document.createElement('div');
      this.mochiLabelEl.className = 'p3d-mochi-tag';
      this.mochiLabelEl.innerHTML = '🐱 Mochi <span class="zzz">Zzz</span>';
      this.overlayContainer.appendChild(this.mochiLabelEl);

      // 8. HANGING METAL CONE PENDANT LAMP (clickable to toggle warm lamp!)
      this.lampGroup = new THREE.Group();
      this.lampGroup.position.set(0, 6.65, -0.2);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 2.0, 8), new THREE.MeshStandardMaterial({ color: 0x261710 }));
      cord.position.y = -1.0;
      const shade = new THREE.Mesh(
        new THREE.ConeGeometry(0.76, 0.48, 22, 1, true),
        new THREE.MeshStandardMaterial({ color: 0x3b4a3c, roughness: 0.45, metalness: 0.35, side: THREE.DoubleSide })
      );
      shade.position.y = -2.14;
      this.lampBulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.17, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xfff0c2 })
      );
      this.lampBulb.position.y = -2.28;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.755,0.021,8,48),
        new THREE.MeshStandardMaterial({color:0xeab15e,metalness:0.48,roughness:0.36}));
      rim.position.y = -2.38;
      rim.rotation.x = Math.PI/2;
      this.lampGroup.add(cord, shade, rim, this.lampBulb);
      // Two festoons with a single instanced mesh for the bulbs.
      const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.066,10,8),
        new THREE.MeshBasicMaterial({toneMapped:false}),26);
      const transform = new THREE.Matrix4();
      for(let side=0; side<2; side++) {
        const line = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(-5+side*5,4.7,-4.8),
          new THREE.Vector3(-2.5+side*5,2.75,-5.6),
          new THREE.Vector3(side*5,4.7,-4.8));
        env.add(new THREE.Mesh(new THREE.TubeGeometry(line,24,0.015,4,false),cord.material));
        for(let i=0; i<13; i++) {
          const point = line.getPoint((i+0.5)/13);
          const idx = side*13+i;
          bulbs.setMatrixAt(idx, transform.makeTranslation(point.x,point.y-0.06,point.z));
          bulbs.setColorAt(idx, new THREE.Color([0xffdb83,0xff947c,0xffefbd,0x83e1ca][idx%4]));
        }
      }
      env.add(bulbs);
      this.lampGroup.traverse((o) => { o.userData.toy = 'lamp'; });
      env.add(this.lampGroup);

      // 9. THE OCTAGONAL-RIMMED DARK WALNUT ROUND TABLE
      const tableGroup = new THREE.Group();
      this.tableRadius = 2.5;
      this.tableTopY = 1.52;

      const walnutMat = new THREE.MeshStandardMaterial({ color:0xc6978a, map: this.walnutTex, roughness: 0.48, metalness: 0.06 });
      // Octagonal walnut table
      const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(this.tableRadius, this.tableRadius - 0.07, 0.16, 8), walnutMat);
      tableTop.rotation.y = Math.PI / 8;
      tableTop.position.y = this.tableTopY - 0.08;
      tableTop.castShadow = true;
      tableTop.receiveShadow = true;
      tableGroup.add(tableTop);

      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 1.4, 16), beamMat);
      leg.position.y = 0.72;
      tableGroup.add(leg);
      for (let i = 0; i < 4; i++) {
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 1.2), beamMat);
        foot.position.y = 0.08;
        foot.rotation.y = (i * Math.PI) / 2;
        tableGroup.add(foot);
      }

      // CENTERPIECE: Cream Lace Paper Doily
      const doily = new THREE.Mesh(
        new THREE.PlaneGeometry(1.38, 1.38),
        new THREE.MeshStandardMaterial({ map: createDoilyTexture(), transparent: true, roughness: 0.9 })
      );
      doily.rotation.x = -Math.PI / 2;
      doily.position.set(0, this.tableTopY + 0.008, -0.68);
      doily.receiveShadow = true;
      tableGroup.add(doily);

      // 3D RED-AND-WHITE ROTATING TURN ARROW on the doily!
      this.turnArrowGroup = new THREE.Group();
      this.turnArrowGroup.position.set(0, this.tableTopY + 0.045, -0.68);
      const arrowRed = new THREE.MeshStandardMaterial({ color: 0xd94132, roughness: 0.45 });
      const arrowCream = new THREE.MeshStandardMaterial({ color: 0xfbf3e0, roughness: 0.55 });
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.05, 0.48), arrowRed);
      shaft.position.z = -0.05;
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.32, 3), arrowRed);
      head.rotation.x = Math.PI / 2;
      head.position.z = 0.32;
      const arrowStripe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.055, 0.12), arrowCream);
      arrowStripe.position.z = -0.08;
      this.turnArrowGroup.add(shaft, head, arrowStripe);
      tableGroup.add(this.turnArrowGroup);

      // RED-AND-WHITE STRIPED POPCORN BOWL filled with fluffy popcorn!
      const popGroup = new THREE.Group();
      popGroup.position.set(0.68, this.tableTopY, -0.83);
      const bowl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.17, 0.24, 18),
        new THREE.MeshStandardMaterial({ map: createPopcornBowlTexture(), roughness: 0.55 })
      );
      bowl.position.y = 0.12;
      bowl.castShadow = true;
      popGroup.add(bowl);
      const popMat = new THREE.MeshStandardMaterial({ color: 0xfff1be, roughness: 0.85 });
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const r = (i % 3) * 0.065;
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.058 + (i % 2) * 0.014, 8, 8), popMat);
        puff.position.set(Math.cos(a) * r, 0.24 + (i % 3) * 0.025, Math.sin(a) * r);
        popGroup.add(puff);
      }
      tableGroup.add(popGroup);

      // Ceramic Mug on left side of centerpiece
      const mug = new THREE.Mesh(
        new THREE.CylinderGeometry(0.095, 0.085, 0.17, 14),
        new THREE.MeshStandardMaterial({ color: 0x355070, roughness: 0.35 })
      );
      mug.position.set(-0.72, this.tableTopY + 0.085, -0.94);
      mug.castShadow = true;
      tableGroup.add(mug);

      env.add(tableGroup);

      // Golden drifting dust motes in the sunlight
      const motePos = new Float32Array(50 * 3);
      for (let i = 0; i < 50; i++) {
        motePos[i * 3] = (Math.random() - 0.5) * 8;
        motePos[i * 3 + 1] = 1.5 + Math.random() * 4;
        motePos[i * 3 + 2] = (Math.random() - 0.5) * 8;
      }
      const moteGeo = new THREE.BufferGeometry();
      moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
      this.dustMotes = new THREE.Points(
        moteGeo,
        new THREE.PointsMaterial({ color: 0xffe4a8, size: 0.025, transparent: true, opacity: 0.45 })
      );
      env.add(this.dustMotes);
    }

    // ==================== PARTY METER 3D ROOM UPGRADES (0/3 → 3/3) ====================
    buildPartyDecorations() {
      // Level 1: Colorful Pennant Streamers strung across the ceiling!
      this.partyStreamers = new THREE.Group();
      this.partyStreamers.visible = false;
      const flagColors = [0xe85d3f, 0xffca3a, 0x4ba373, 0x5d8fd9, 0xe27d96];
      for (let s = 0; s < 2; s++) {
        const zBase = s === 0 ? -2.8 : -0.6;
        for (let i = 0; i < 11; i++) {
          const t = i / 10 - 0.5;
          const x = t * 7.6;
          const sag = Math.cos(t * Math.PI) * -0.65;
          const flag = new THREE.Mesh(
            new THREE.ConeGeometry(0.18, 0.36, 3),
            new THREE.MeshStandardMaterial({ color: flagColors[(i + s * 2) % flagColors.length], roughness: 0.85 })
          );
          flag.rotation.x = Math.PI;
          flag.position.set(x, 5.25 + sag, zBase);
          this.partyStreamers.add(flag);
        }
      }
      this.scene.add(this.partyStreamers);

      // Level 2: Spinning 3D Disco Ball!
      this.partyDiscoBall = new THREE.Group();
      this.partyDiscoBall.visible = false;
      this.partyDiscoBall.position.set(-1.35, 4.45, -1.2);
      const discoSphere = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.32, 1),
        new THREE.MeshStandardMaterial({ color: 0xeef3ff, metalness: 0.92, roughness: 0.14, flatShading: true })
      );
      const discoCord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.8, 6), new THREE.MeshBasicMaterial({ color: 0x888888 }));
      discoCord.position.y = 0.9;
      this.discoLight = new THREE.PointLight(0xd2e4ff, 0.9, 10);
      this.partyDiscoBall.add(discoSphere, discoCord, this.discoLight);
      this.discoSphere = discoSphere;
      this.scene.add(this.partyDiscoBall);

      // Level 3: Party Cake with Candle on the Table!
      this.partyCake = new THREE.Group();
      this.partyCake.visible = false;
      this.partyCake.position.set(-0.46, this.tableTopY, 0.22);
      const cakeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.25, 0.18, 18), new THREE.MeshStandardMaterial({ color: 0xf7b7c2, roughness: 0.8 }));
      cakeBase.position.y = 0.09;
      const cakeTop = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.05, 18), new THREE.MeshStandardMaterial({ color: 0xfff8eb, roughness: 0.7 }));
      cakeTop.position.y = 0.19;
      const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.16, 8), new THREE.MeshStandardMaterial({ color: 0x5ca4e6 }));
      candle.position.y = 0.28;
      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffc83b }));
      flame.scale.set(0.8, 1.5, 0.8);
      flame.position.y = 0.39;
      this.partyCake.add(cakeBase, cakeTop, candle, flame);
      this.scene.add(this.partyCake);
    }

    setPartyLevel(level) {
      this.partyLevel = level || 0;
      this.partyStreamers.visible = this.partyLevel >= 1;
      this.partyDiscoBall.visible = this.partyLevel >= 2;
      this.partyCake.visible = this.partyLevel >= 3;
    }

    createCrownMesh(scale = 1) {
      const crown = new THREE.Group();
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xffca3a, roughness: 0.22, metalness: 0.82 });
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.19, 0.15, 12), goldMat);
      crown.add(band);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 4), goldMat);
        tip.position.set(Math.sin(a) * 0.19, 0.13, Math.cos(a) * 0.19);
        crown.add(tip);
      }
      crown.scale.setScalar(scale);
      return crown;
    }

    // ==================== SEATED FIGURES ====================
    createSpindleChairMesh() {
      const chair = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({ map: this.walnutTex, roughness: 0.6 });
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.09, 0.78), mat);
      seat.position.y = 0.96;
      seat.castShadow = true;
      chair.add(seat);

      [-0.36, 0.36].forEach((x) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 1.32, 8), mat);
        post.position.set(x, 1.6, -0.35);
        chair.add(post);
      });
      // Classic spindle backrest bars
      for (let i = -2; i <= 2; i++) {
        const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 6), mat);
        sp.position.set(i * 0.13, 1.54, -0.35);
        chair.add(sp);
      }
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.13, 0.06), mat);
      topRail.position.set(0, 2.22, -0.35);
      chair.add(topRail);
      return chair;
    }

    createPuppetEntry(avatarId, opts = {}) {
      const root = new THREE.Group();
      const puppetBodyRoot = new THREE.Group();
      root.add(puppetBodyRoot);

      if (opts.withChair !== false) {
        const chair = this.createSpindleChairMesh();
        chair.position.z = -0.18;
        root.add(chair);
      }

      const model = window.RoundCast.build(avatarId,puppetBodyRoot,opts.withChair !== false);
      const {headGroup}=model;
      const fhTex = this.getCardTex('__mystery__', null, { isMystery: true });
      const foreheadMat = new THREE.MeshStandardMaterial({
        color: 0x909090, map: fhTex,
        emissiveMap: fhTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.64,
        roughness: 0.6
      });
      const foreheadCardGroup = new THREE.Group();
      foreheadCardGroup.position.set(0, model.cardY-.082, 0.395);
      foreheadCardGroup.scale.setScalar(.915);
      foreheadCardGroup.rotation.x = -0.07;
      foreheadCardGroup.rotation.z = (Math.random() - 0.5) * 0.07;

      const thickness = .043;
      const cardMesh = new THREE.Mesh(createCardGeometry(.52, .64, thickness), [
        cardEdgeMaterial(),
        foreheadMat,
        new THREE.MeshStandardMaterial({ color: 0xc49d71 })
      ]);
      cardMesh.castShadow = true;

      // Iconic tilted cream masking tape strip holding the card onto the forehead!
      const tapeStrip = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.075, 0.012),
        new THREE.MeshStandardMaterial({ color: 0xf4e3be, roughness: 0.85, transparent: true, opacity: 0.92 })
      );
      tapeStrip.position.set(0, -.317, thickness/2 + .004);
      tapeStrip.rotation.z = 0.09;
      foreheadCardGroup.add(cardMesh, tapeStrip);
      foreheadCardGroup.visible = Boolean(opts.showMysteryCard);
      headGroup.add(foreheadCardGroup);

      // Golden Victory Crown
      const crown = this.createCrownMesh(0.95);
      crown.position.set(0, 0.737, -0.043);
      crown.visible = false;
      headGroup.add(crown);

      // 3-Balloon Lives Bundle floating beside the chair!
      const balloonsGroup = new THREE.Group();
      balloonsGroup.position.set(0.62, 2.55, -0.2);
      const balloonColors = [0xe85042, 0xffca3a, 0x4ba3e3];
      const balloonMeshes = [];
      for (let i = 0; i < 3; i++) {
        const bUnit = new THREE.Group();
        const bx = (i - 1) * 0.16;
        const by = (i === 1 ? 0.12 : 0);
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.13, 12, 12),
          new THREE.MeshStandardMaterial({ color: balloonColors[i], roughness: 0.25, metalness: 0.1 })
        );
        bulb.scale.set(0.9, 1.15, 0.9);
        bulb.position.set(bx, by, 0);
        const str = new THREE.Mesh(
          new THREE.CylinderGeometry(0.006, 0.006, 0.65, 4),
          new THREE.MeshBasicMaterial({ color: 0xe6d5bc })
        );
        str.position.set(bx * 0.5, by - 0.38, 0);
        bUnit.add(bulb, str);
        balloonsGroup.add(bUnit);
        balloonMeshes.push(bUnit);
      }
      balloonsGroup.visible = false;
      root.add(balloonsGroup);

      return {
        root,
        puppetBodyRoot,
        ...model,
        foreheadCard: foreheadCardGroup,
        foreheadMat,

        crown,
        balloonsGroup,
        balloonMeshes,
        avatarId,
        exploded: false,
        burstSwell: 0,
        phaseOffset: Math.random() * Math.PI * 2,
        reactAnim: null,
        cardKey: '__mystery__'
      };
    }

    getCardTex(key, card, opts) {
      if (this.cardTexCache.has(key)) return this.cardTexCache.get(key);
      const tex = createCardFaceTexture(card, opts);
      this.cardTexCache.set(key, tex);
      return tex;
    }

    setPuppetExplodedVisual(entry, exploded) {
      if (entry.exploded === exploded) return;
      entry.exploded = exploded;
      window.RoundCast.setOut(entry,exploded);
    }

    // ==================== HOME PREVIEW ====================
    buildHomePreviewPuppet(avatarId) {
      if (this.homePuppetEntry) this.releaseMeshes(this.homePuppetEntry.root);
      const entry = this.createPuppetEntry(avatarId, { withChair:false });
      entry.root.position.set(0, this.tableTopY+.008, -1.39);
      entry.root.scale.setScalar(.62);
      entry.turn=0;
      this.scene.add(entry.root);
      this.homePuppetEntry = entry;
      entry.arrived = this.elapsed;
    }

    setHomeAvatar(avatarId) {
      if (!this.homePuppetEntry || this.homePuppetEntry.avatarId !== avatarId) {
        this.buildHomePreviewPuppet(avatarId);
      }
    }

    // ==================== TABLE PUPPETS SYNC ====================
    syncRoom(room, myPlayerId) {
      this.myPlayerId = myPlayerId;
      this.lastPhase = room ? room.phase : 'home';
      this.activeTurnId = room ? room.currentTurnId : null;

      if (!room) {
        this.clearTablePuppets();
        this.clearCardRack();
        this.setPartyLevel(0);
        if (this.mochiCrown) this.mochiCrown.visible = false;
        if (this.homePuppetEntry) this.homePuppetEntry.root.visible = true;
        this.setCameraMode('home');
        return;
      }

      if (this.homePuppetEntry) this.homePuppetEntry.root.visible = false;
      this.setPartyLevel(room.partyLevel || 0);
      if (this.mochiCrown) this.mochiCrown.visible = room.crownHolderId === 'mochi';

      let seatedPlayers = room.phase === 'lobby'
        ? room.players.filter((p) => !p.isBot)
        : room.players.filter((p) => p.id !== myPlayerId);

      const validIds = new Set(seatedPlayers.map((p) => p.id));
      for (const [pid, entry] of this.puppetEntries.entries()) {
        if (!validIds.has(pid)) {
          this.releaseMeshes(entry.root);
          if (entry.labelEl) entry.labelEl.remove();
          this.puppetEntries.delete(pid);
        }
      }

      const count = seatedPlayers.length;
      this.overlayContainer.classList.toggle('full-table',count > 3);
      this.overlayContainer.classList.toggle('in-game',room.phase !== 'lobby');
      this.updateCameraTargets();
      const seatRadius = this.tableRadius + 0.42;

      // Default turn arrow points at YOU if it's your turn!
      if (room.currentTurnId === myPlayerId) {
        this.turnArrowTargetAngle = 0; // +Z (toward your seat)
      }

      seatedPlayers.forEach((p, idx) => {
        let entry = this.puppetEntries.get(p.id);
        if (!entry || entry.avatarId !== p.avatar) {
          if (entry) {
            this.releaseMeshes(entry.root);
            if (entry.labelEl) entry.labelEl.remove();
          }
          entry = this.createPuppetEntry(p.avatar, { withChair: true, showMysteryCard: false });
          entry.playerId = p.id;
          entry.root.traverse((obj) => { obj.userData.playerId = p.id; });
          this.puppetsGroup.add(entry.root);

          const labelEl = document.createElement('div');
          labelEl.className = 'p3d-label';
          labelEl.dataset.pid = p.id;
          this.overlayContainer.appendChild(labelEl);
          entry.labelEl = labelEl;
          this.puppetEntries.set(p.id, entry);
        }

        let angle;
        if (count === 1) {
          angle = Math.PI;
        } else {
          const spacing = room.phase==='lobby' ? .475 : count<=3 ? .69 : .58;
          const maxSpread = Math.min(3.18, spacing * (count - 1));
          const t = idx / (count - 1) - 0.5;
          angle = Math.PI + t * maxSpread;
        }

        const x = Math.sin(angle) * seatRadius;
        const z = Math.cos(angle) * seatRadius;
        entry.root.position.set(x, 0, z);
        entry.root.lookAt(0, 0, 0.25);
        if (!entry.tray && room.phase !== 'lobby') this.addSeatTray(entry);
        if (entry.tray) entry.tray.visible=room.phase!=='lobby';

        if (room.currentTurnId === p.id) {
          this.turnArrowTargetAngle = Math.atan2(x, z-this.turnArrowGroup.position.z);
        }

        // Update Forehead Card
        if (room.phase === 'playing' || room.phase === 'finished') {
          entry.foreheadCard.visible = true;
          if (p.card) {
            const key = `fh_${p.card.id}`;
            if (entry.cardKey !== key) {
              entry.cardKey = key;
              const t = this.getCardTex(key, p.card, { isForehead: true });
              entry.foreheadMat.map = t;
              entry.foreheadMat.emissiveMap = t;
              entry.foreheadMat.needsUpdate = true;
            }
          } else if (entry.cardKey !== '__mystery__') {
            entry.cardKey = '__mystery__';
            const t = this.getCardTex('__mystery__', null, { isMystery: true });
            entry.foreheadMat.map = t;
            entry.foreheadMat.emissiveMap = t;
            entry.foreheadMat.needsUpdate = true;
          }
        } else {
          entry.foreheadCard.visible = false;
        }

        this.setPuppetExplodedVisual(entry, Boolean(p.exploded));
        entry.crown.visible = room.crownHolderId === p.id;

        // 3-Balloon Lives next to seat
        const showBalloons = room.phase === 'playing' && room.livesMode === 3 && !p.exploded && !p.solved && !room.finalPlayerId;
        entry.balloonsGroup.visible = showBalloons;
        entry.balloonMeshes.forEach((b, i) => { b.visible = i < p.lives; });

        // Overhead Name + Forehead Card Name Label
        const isTurn = room.phase === 'playing' && room.currentTurnId === p.id;
        const isMe = p.id === myPlayerId;
        const balloonsStr = showBalloons ? ' 🎈' + p.lives : '';
        const cardSub = room.phase === 'lobby'
          ? (p.isHost ? '👑 房主' : '已入座')
          : p.solved ? `第${p.guessRank}名 · ${p.roundPoints}分`
          : p.exploded
          ? (p.failure==='timeout' ? '超时' : p.failure==='passed' ? '放弃' : '已出局')
          : p.card
          ? this.escapeHtml(p.card.name)
          : `剩 ${24 - (p.eliminatedCount || 0)} 张`;

        entry.labelEl.classList.toggle('is-turn', isTurn);
        entry.labelEl.classList.toggle('is-exploded', Boolean(p.exploded));
        entry.labelEl.innerHTML = `
          <div class="p3d-name">${this.escapeHtml(p.name)}${isMe ? ' (你)' : ''}${balloonsStr}</div>
          <div class="p3d-sub">${cardSub}</div>
        `;
      });

      if (room.phase === 'playing' || room.phase === 'finished') {
        this.syncCardRack(room.boardCards || [], room.myEliminatedIds || []);
      } else {
        this.clearCardRack();
      }
    }

    // Remote trays only show the backs. They never encode another player's exclusions.
    addSeatTray(entry) {
      const tray=new THREE.Group();
      const wood=new THREE.MeshStandardMaterial({map:this.walnutTex,color:0xa56852});
      const base=new THREE.Mesh(new THREE.BoxGeometry(1.22,.16,.47),wood);
      base.position.y=.08;
      const brass=new THREE.Mesh(new THREE.BoxGeometry(1.24,.018,.025),
        new THREE.MeshStandardMaterial({color:0xffc468}));
      brass.position.set(0,.153,.236);
      const decks=new THREE.InstancedMesh(new THREE.BoxGeometry(.122,.161,.015),
        new THREE.MeshStandardMaterial({map:this.getCardTex('__back__',null,{isBack:true})}),24);
      for(let i=0;i<24;i++){
        const r=Math.floor(i/8);
        const matrix=new THREE.Matrix4().makeRotationX(.12);
        matrix.setPosition((i%8-3.5)*.147,.225+r*.014,r*.137-.137);
        decks.setMatrixAt(i,matrix);
      }
      tray.add(base,brass,decks);
      tray.scale.set(.845,.82,1);
      tray.position.set(0,this.tableTopY,.94);
      entry.root.add(tray);
      entry.tray=tray;
    }

    clearTablePuppets() {
      for (const entry of this.puppetEntries.values()) {
        this.releaseMeshes(entry.root);
        if (entry.labelEl) entry.labelEl.remove();
      }
      this.puppetEntries.clear();
    }

    // ==================== WALNUT STEPPED 24-CARD BOARD + GOLD BRASS RODS ====================
    releaseMeshes(root, detach = true) {
      // Maps belong to the shared texture cache, meshes own only geometry and materials.
      const resources = new Set();
      root.traverse(obj => {
        if (obj.isInstancedMesh) resources.add(obj);
        if (obj.geometry) resources.add(obj.geometry);
        if (obj.material) [obj.material].flat().forEach(m => resources.add(m));
      });
      resources.forEach(r => r.dispose());
      if (detach) root.removeFromParent();
    }

    clearCardRack() {
      this.releaseMeshes(this.rackGroup, false);
      this.rackGroup.clear();
      this.cardTiles = [];
      this.lastBoardCards = [];
      this.currentBoardCardsKey = '';
    }

    rackColumns() {
      const ratio = innerWidth / innerHeight;
      return ratio < .7 ? 4 : ratio < 1.21 ? 6 : 8;
    }

    syncCardRack(boardCards, eliminatedIds) {
      const key = boardCards.map(c => c.id).join(',') + '|' + this.rackColumns();
      const rebuilt = key !== this.currentBoardCardsKey;
      if (rebuilt) {
        this.buildCardRack(boardCards);
        this.currentBoardCardsKey = key;
        this.fitRack();
      }
      this.updateCardRackStates(eliminatedIds);
      if (rebuilt) {
        // Rotation and reconnect must start directly in the saved pose.
        for (const tile of this.cardTiles) tile.fold = tile.eliminated ? 1 : 0;
        this.animateRack(0);
      }
    }

    // The wide table leaves space for two glazed cups just outside the card slots.
    addTableDetails(width) {
      const shade=new THREE.MeshBasicMaterial({
        map:this.contactTexture,transparent:true,depthWrite:false,toneMapped:false
      });
      const shadow=new THREE.Mesh(new THREE.PlaneGeometry(width*1.42,6),shade);
      shadow.rotation.x=-Math.PI/2;
      shadow.position.set(0,-1.36,.63);
      this.rackGroup.add(shadow);
      const coaster=new THREE.MeshStandardMaterial({color:0x995221,roughness:.9});
      const coffee=new THREE.MeshStandardMaterial({color:0x271310,roughness:.25});
      const cupShape=[[0,0],[.59,0],[.67,.09],[.72,1.32],[.69,1.36],[.64,1.32],[.58,.14],[0,.14]];
      const cupGeo=new THREE.LatheGeometry(cupShape.map(([x,y])=>new THREE.Vector2(x,y)),28);
      for (const side of [-1,1]) {
        const set=new THREE.Group();
        const glaze=new THREE.MeshStandardMaterial({color:side<0 ? 0x343457 : 0xbe7744,roughness:.27});
        const cup=new THREE.Mesh(cupGeo,glaze);
        const handle=new THREE.Mesh(new THREE.TorusGeometry(.36,.095,8,20),glaze);
        handle.position.set(side*.72,.69,0);
        const drink=new THREE.Mesh(new THREE.CircleGeometry(.66,28),coffee);
        drink.rotation.x=-Math.PI/2;
        drink.position.y=1.09;
        const base=new THREE.Mesh(new THREE.CylinderGeometry(.99,1,.065,28),coaster);
        const contact=new THREE.Mesh(new THREE.PlaneGeometry(3.65,3.65),shade);
        contact.rotation.x=-Math.PI/2;
        contact.position.set(.13,-.04,.19);
        set.add(contact,base,drink,cup,handle);
        set.position.set(side*(width/2+1.43),-1.24,side<0 ? 1.06 : .65);
        set.rotation.y=-side*.25;
        this.rackGroup.add(set);
      }
    }

    buildCardRack(cards) {
      this.clearCardRack();
      this.lastBoardCards = cards;
      if (!cards.length) return;
      const allowed = new Set(cards.map(c => c.id));
      for (const [key,tex] of this.cardTexCache) {
        if (!key.startsWith('__') && !allowed.has(key.slice(key.indexOf('_')+1))) {
          tex.dispose();
          this.cardTexCache.delete(key);
        }
      }

      const cols = this.rackColumns(), rows = Math.ceil(cards.length / cols);
      const cardWidth = 1.12;
      const pitch = cols === 8 ? 1.43 : 1.305;
      this.slotHalfWidth = pitch * .49;
      const width = cols*pitch+.18;
      if(cols===8) this.addTableDetails(width);
      const wood = new THREE.MeshStandardMaterial({ map:this.walnutTex, color:0xcf9177, emissive:0x321712, roughness:.74 });
      const brass = new THREE.MeshStandardMaterial({ color:0xffc25f, roughness:.38, metalness:.28 });
      const edge = cardEdgeMaterial();
      const cardGeo = createCardGeometry(cardWidth, 1.13, RACK_THICKNESS);
      // One batch of soft contact shadows where the cards meet the wooden steps.
      const contacts = new THREE.InstancedMesh(
        new THREE.PlaneGeometry(1.44, .54).rotateX(-Math.PI/2),
        new THREE.MeshBasicMaterial({
          map:this.contactTexture, transparent:true, depthWrite:false, opacity:.76, toneMapped:false
        }), cards.length
      );
      const contactMatrix = new THREE.Matrix4();
      this.rackGroup.add(contacts);
      const rise=1.085, run=1.47;
      const stepGeo = new THREE.BoxGeometry(width,rise,run);
      const lipGeo = new THREE.BoxGeometry(width,.33,run);
      const rodGeo = new THREE.CylinderGeometry(.043,.043,width+.05,12);
      this.rackGroup.rotation.x=.51;
      this.rackCamera.position.z = cols===8 ? 17 : cols===6 ? 26 : 43;
      const back = new THREE.MeshBasicMaterial({
        map:this.getCardTex('__back__',null,{isBack:true}),color:0xd1a47e,toneMapped:false
      });
      for (let row=0;row<rows;row++) {
        const r=row-(rows-1)/2;
        // Leave a full card length on the player's side of each hinge.
        const y=-r*rise, z=r*run-.58;
        const step=new THREE.Mesh(row===rows-1 ? lipGeo : stepGeo,wood);
        step.position.set(0,y-RACK_THICKNESS/2-.001-step.geometry.parameters.height/2,z+.46);
        const hinge=new THREE.Mesh(rodGeo,brass);
        hinge.rotation.z=Math.PI/2;
        hinge.position.set(0,y,z-RACK_THICKNESS/2);
        this.rackGroup.add(step,hinge);
        for (let col=0;col<cols;col++) {
          const card=cards[row*cols+col];
          if (!card) continue;
          const front = this.getCardTex('front_'+card.id,card,{});
          const face = new THREE.MeshBasicMaterial({map:front,color:PAPER_COLOR,toneMapped:false});
          const mesh=new THREE.Mesh(cardGeo,[edge,face,back]);
          mesh.position.y=.579;
          mesh.userData.cardId=card.id;
          const pivot=new THREE.Group();
          pivot.rotation.x=CARD_LEAN;
          pivot.position.set((col-(cols-1)/2)*pitch,y,z);
          contactMatrix.setPosition(pivot.position.x+.03, y-RACK_THICKNESS/2+.003, z+.075);
          contacts.setMatrixAt(row*cols+col, contactMatrix);
          pivot.add(mesh);
          this.rackGroup.add(pivot);
          this.cardTiles.push({card,mesh,pivot,front,face,baseY:y,fold:0,velocity:0});
        }
      }
    }

    // A foreground pass keeps the physical hinges and their tap targets in place
    // while the player turns to look at another seat. The room still fills the screen.
    fitRack() {
      if (!this.cardTiles.length || this.cameraMode!=='table') return;
      const frame = document.querySelector('.game-3d-spacer').getBoundingClientRect();
      if (!frame.height) return;
      const cols=this.rackColumns(), camera=this.rackCamera;
      const w=innerWidth, h=innerHeight;
      camera.updateMatrixWorld();
      this.rackGroup.updateMatrixWorld(true);
      const point = new THREE.Vector3();
      let top=-Infinity, bottom=Infinity, right=0;
      for (const tile of this.cardTiles) {
        // Project both the standing card and the folded one, including hit slop.
        for(const [dx,dy,dz] of [[this.slotHalfWidth,1.22,-.27],[this.slotHalfWidth,-RACK_THICKNESS/2-.025,1.21],[this.slotHalfWidth,.6,.98]]) {
          point.copy(tile.pivot.position);
          point.x=Math.abs(point.x)+dx;
          point.y=tile.baseY+dy;
          point.z+=dz;
          point.applyMatrix4(this.rackGroup.matrixWorld);
          const depth=camera.position.z-point.z;
          top=Math.max(top,point.y/depth);
          bottom=Math.min(bottom,point.y/depth);
          right=Math.max(right,point.x/depth);
        }
      }
      const fraction=cols===8 ? (h<510 ? .45 : .41) : cols===6 ? .515 : .61;
      const scale=Math.min(frame.width/(right*2),frame.height*fraction/(top-bottom));
      const y0=frame.bottom-6+scale*bottom;
      this.rackTop=y0-scale*top;
      const x0=frame.left+frame.width/2;
      camera.fov=THREE.MathUtils.radToDeg(2*Math.atan(h/(2*scale)));
      camera.setViewOffset(w,h,w/2-x0,h/2-y0,w,h);
      // Keep the whole slot tappable even when the card itself is edge-on.
      for(const tile of this.cardTiles){
        const anchor=tile.pivot.position;
        point.set(anchor.x,tile.baseY,anchor.z).applyMatrix4(this.rackGroup.matrixWorld);
        const base=y0-point.y*scale/(camera.position.z-point.z);
        point.set(anchor.x,tile.baseY+.579*Math.cos(CARD_LEAN),anchor.z+.579*Math.sin(CARD_LEAN)).applyMatrix4(this.rackGroup.matrixWorld);
        const unit=scale/(camera.position.z-point.z);
        const cx=x0+point.x*unit;
        tile.slot={x:cx,y:y0-point.y*unit,halfWidth:unit*this.slotHalfWidth,base,unit};
        // The folded card extends down toward the player, beyond the upright hit area.
        point.set(anchor.x,tile.baseY+RACK_THICKNESS/2,anchor.z+.579).applyMatrix4(this.rackGroup.matrixWorld);
        const flatUnit=scale/(camera.position.z-point.z);
        const x=x0+point.x*flatUnit, y=y0-point.y*flatUnit;
        point.set(anchor.x,tile.baseY+RACK_THICKNESS/2,anchor.z+1.144).applyMatrix4(this.rackGroup.matrixWorld);
        const end=y0-point.y*scale/(camera.position.z-point.z);
        tile.flatSlot={x,y,unit:flatUnit,halfWidth:flatUnit*this.slotHalfWidth,end};
      }
    }

    updateCardRackStates(eliminatedIds) {
      this.lastEliminatedIds=eliminatedIds || [];
      const removed=new Set(this.lastEliminatedIds);
      const drag=this.gesture;
      if (drag?.moved && drag.ids) {
        drag.ids.forEach(id=>removed.add(id));
      }
      for(const tile of this.cardTiles){
        tile.eliminated=removed.has(tile.card.id);
        tile.gold=this.guessMode && !tile.eliminated;
        tile.face.map=tile.gold ? this.getCardTex('gold_'+tile.card.id,tile.card,{isGold:true}) : tile.front;
      }
    }

    setGuessMode(enabled,eliminatedIds) {
      if(this.guessMode!==enabled) this.cancelGesture();
      this.guessMode=enabled;
      this.updateCardRackStates(eliminatedIds);
    }

    animateRack(dt) {
      for (const tile of this.cardTiles) {
        const goal=tile.eliminated ? 1 : 0;
        // Critically damped hinge. Reversing mid-flip retains its velocity.
        const delta=tile.fold-goal;
        const v=tile.velocity+18*delta, decay=Math.exp(-18*dt);
        tile.fold=goal+(delta+v*dt)*decay;
        tile.velocity=(tile.velocity-18*v*dt)*decay;
        // Positive X carries the top edge toward +Z (the player), picture face down.
        tile.pivot.rotation.x=CARD_LEAN+(Math.PI/2-CARD_LEAN)*tile.fold;
        // Keep the print easy to read upright and shade it as it turns away from the lamp.
        tile.face.color.copy(PAPER_COLOR).multiplyScalar(1 - .58 * tile.fold);
        tile.pivot.position.y=tile.baseY+(tile.gold ? .036 : 0);
      }
    }

    // ==================== HOME, LOBBY AND TABLE ====================

    setCameraMode(mode) {
      if (this.cameraMode === mode) return;
      this.cancelGesture();
      this.cameraMode = mode;
      this.panYawOffset = 0;
      this.panPitchOffset = 0;
      this.zoomOffset = 0;
      const playing=mode==='table';
      this.frontFill.intensity=playing ? .2 : .36;
      this.hemiLight.intensity=playing ? .32 : .72;
      this.sunLight.color.setHex(playing ? 0xffbe81 : 0xffe4b3);
      this.renderer.toneMappingExposure=playing ? .70 : .91;
      this.updateCameraTargets();
    }

    recenterCamera() {
      this.panYawOffset = 0;
      this.panPitchOffset = 0;
      this.zoomOffset = 0;
    }

    updateCameraTargets() {
      // Map the optical centre to the actual free space between the HUD panels.
      const mode = this.cameraMode;
      const stage = document.querySelector(mode === 'home' ? '.stage-spacer-home' :
        mode === 'lobby' ? '.lobby-3d-viewport' : '.game-3d-spacer');
      const box = stage.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const portrait = this.rackColumns()!==8;
      const w = innerWidth, h = innerHeight;
      let spanX, spanY;
      if (mode === 'home') {
        this.cameraPosTarget.set(0,2.904,1.66);
        this.cameraLookTarget.set(0,2.34,-1.39);
        spanX = 1.46;
        spanY = 1.975;
      } else if (mode === 'table') {
        this.fitRack();
        const top=box.top, limit=this.rackTop || h*.48;
        const height=limit-top;
        const centerY=top+height*(portrait ? .545 : .538);
        const focal=Math.min(height*(portrait ? 2.34 : 2.39),box.width*1.15);
        this.cameraPosTarget.set(0,2.43,3.72);
        this.cameraLookTarget.set(0,2.11,-2.68);
        const zoom=2*focal*Math.tan(THREE.MathUtils.degToRad(this.camera.fov/2))/h;
        this.lensTarget.set(w/2-box.left-box.width/2,h/2-centerY,zoom);
        this.overlayContainer.style.setProperty('--label-width',portrait ? '22vw' : '12vw');
        return;
      } else {
        this.cameraPosTarget.set(0,3.35,3.55);
        this.cameraLookTarget.set(0,2.16,-2.61);
        spanX = this.puppetEntries.size <= 1 ? 2.95 : 4.56;
        spanY = 3.25;
      }
      const distance = this.cameraPosTarget.distanceTo(this.cameraLookTarget);
      const baseHeight = 2*distance*Math.tan(THREE.MathUtils.degToRad(this.camera.fov/2));
      const zoom = baseHeight * Math.min(box.width/spanX, box.height/spanY) / h;
      this.lensTarget.set(w/2-box.left-box.width/2, h/2-box.top-box.height/2, zoom);
    }

    focusPlayer(playerId) {
      const entry = this.puppetEntries.get(playerId);
      if (!entry) return;
      if (this.cameraMode !== 'table' && this.cameraMode !== 'lobby') return;
      const seat = entry.root.position;
      this.panYawOffset = -Math.atan2(seat.x, this.cameraPosTarget.z-seat.z);
      this.panPitchOffset = 0;
    }

    stepSeat(direction) {
      if (this.cameraMode !== 'table') return;
      const angles = Array.from(this.puppetEntries.values(), entry => {
        const seat = entry.root.position;
        return { id:entry.playerId, yaw:-Math.atan2(seat.x,this.cameraPosTarget.z-seat.z) };
      }).sort((a,b) => b.yaw-a.yaw);
      if (!angles.length) return;
      const nearest = angles.reduce((best,seat,i) =>
        Math.abs(seat.yaw-this.panYawOffset) < Math.abs(angles[best].yaw-this.panYawOffset) ? i : best, 0);
      this.focusPlayer(angles[(nearest+direction+angles.length)%angles.length].id);
    }

    // ==================== 3D FX: REACTIONS, COTTON BURST, DRUMROLL, CONFETTI ====================
    triggerReaction(playerId, reaction, text) {
      const entry = this.puppetEntries.get(playerId);
      if (!entry) return;
      entry.reactAnim = { type: reaction, start: this.elapsed, duration: 1.5 };
      if (entry.labelEl) {
        const old = entry.labelEl.querySelector('.p3d-bubble');
        if (old) old.remove();
        const b = document.createElement('div');
        b.className = 'p3d-bubble';
        b.textContent = text;
        entry.labelEl.appendChild(b);
        setTimeout(() => b.remove(), 3200);
      }
    }

    triggerMochiPet() {
      this.mochiPetAnim = { start: this.elapsed, duration: 1.2 };
      if (this.mochiLabelEl) {
        this.mochiLabelEl.innerHTML = '🐱 Mochi <span class="zzz">💕 呼噜呼噜~</span>';
        setTimeout(() => {
          if (this.mochiLabelEl) this.mochiLabelEl.innerHTML = '🐱 Mochi <span class="zzz">Zzz</span>';
        }, 2600);
      }
    }

    toggleLamp() {
      this.lampOn = !this.lampOn;
      this.lampBulb.material.color.setHex(this.lampOn ? 0xfff0c2 : 0x554d40);
      return this.lampOn;
    }

    triggerExplosion(playerId, explodedFull = true) {
      this.shakeTime = 0.6;
      this.shakeIntensity = explodedFull ? 0.17 : 0.09;
      if (explodedFull) {
        this.redMoodTimer = 3.2;
      }

      let origin = new THREE.Vector3(0, 2.2, 1.2);
      const entry = this.puppetEntries.get(playerId);
      if (entry) {
        origin = entry.root.position.clone().add(new THREE.Vector3(0, 2.2, 0));
        if (explodedFull) {
          entry.burstSwell = 0.35;
          this.setPuppetExplodedVisual(entry, true);
        }
        this.focusPlayer(playerId);
      }

      // puffy WHITE COTTON STUFFING burst!
      const count = explodedFull ? 60 : 22;
      for (let i = 0; i < count; i++) {
        const isCotton = i < Math.floor(count * 0.72);
        const geo = isCotton
          ? new THREE.SphereGeometry(0.11 + Math.random() * 0.14, 10, 8)
          : new THREE.BoxGeometry(0.1 + Math.random() * 0.07, 0.1 + Math.random() * 0.07, 0.025);
        const mat = new THREE.MeshStandardMaterial({
          color: isCotton ? 0xfffaf0 : [0xe85d3f, 0xffca3a, 0xab8cd7, 0x3b8d8b][i % 4],
          roughness: 0.95,
          transparent: true,
          opacity: 1
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.copy(origin);
        this.fxGroup.add(mesh);

        const speed = isCotton ? 1.8 + Math.random() * 3.2 : 2.8 + Math.random() * 3.8;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 0.7;
        this.fxParticles.push({
          mesh,
          vel: new THREE.Vector3(
            Math.cos(theta) * Math.sin(phi) * speed,
            Math.cos(phi) * speed + 2.0,
            Math.sin(theta) * Math.sin(phi) * speed
          ),
          rotVel: new THREE.Vector3(Math.random() * 7, Math.random() * 7, Math.random() * 7),
          gravity: isCotton ? 4.8 : 9.2,
          life: 0,
          maxLife: 2.1 + Math.random() * 0.9,
          isCotton
        });
      }
    }

    triggerVictoryConfetti() {
      const colors = [0xffca3a, 0xee7647, 0x5da97d, 0xe57b99, 0x6ca6df, 0xfff5e4];
      for (let i = 0; i < 85; i++) {
        const mesh = new THREE.Mesh(
          new THREE.PlaneGeometry(0.11, 0.16),
          new THREE.MeshBasicMaterial({ color: colors[i % colors.length], side: THREE.DoubleSide, transparent: true })
        );
        mesh.position.set((Math.random() - 0.5) * 4.8, 4.7 + Math.random() * 1.6, (Math.random() - 0.5) * 3.8);
        this.fxGroup.add(mesh);
        this.fxParticles.push({
          mesh,
          vel: new THREE.Vector3((Math.random() - 0.5) * 0.9, -(1.1 + Math.random() * 1.2), (Math.random() - 0.5) * 0.9),
          rotVel: new THREE.Vector3(Math.random() * 6, Math.random() * 6, Math.random() * 6),
          gravity: 0.35,
          life: 0,
          maxLife: 3.4 + Math.random() * 1.2,
          isCotton: false
        });
      }
    }

    // ==================== INPUT: DRAG LOOK, SWIPE-KNOCK CARDS, ZOOM, DOUBLE-TAP RECENTER ====================
    raycastCardAt(clientX, clientY) {
      if (this.cameraMode!=='table') return null;
      let best=Infinity, id=null;
      for (const tile of this.cardTiles) {
        const slot=tile.slot;
        if (!slot) continue;
        const flat=tile.flatSlot;
        const target=clientY>slot.base ? flat : slot;
        if(target===flat && !tile.eliminated && tile.fold<.5 && clientY>slot.base+.1*slot.unit) continue;
        if(clientY<slot.y-slot.unit*.607 || clientY>flat.end+.045*flat.unit) continue;
        const dx=Math.abs(clientX-target.x);
        if (dx>target.halfWidth) continue;
        const dy=clientY-target.y;
        const distance=(dx*dx+dy*dy)/(target.unit*target.unit);
        if(distance<best){ best=distance; id=tile.card.id; }
      }
      return id;
    }

    cancelGesture() {
      const preview = this.gesture?.ids;
      this.gesture = null;
      this.pointers.clear();
      this.lastTap = null;
      if (preview) this.updateCardRackStates(this.lastEliminatedIds);
    }

    bindInput() {
      const points = this.pointers;
      const clamp = THREE.MathUtils.clamp;
      const gap = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
      const point = e => ({ x:e.clientX, y:e.clientY });
      const canLook = () => ['table','lobby'].includes(this.cameraMode);
      const pinchDistance = () => gap(...points.values());

      // Taps are handled on pointerup. Suppress the synthetic click that would
      // otherwise land on the modal (possibly its confirm button) just opened.
      this.canvas.addEventListener('touchend', e => {
        if (e.cancelable) e.preventDefault();
      }, { passive:false });
      this.canvas.addEventListener('pointerdown', e => {
        if (e.button !== 0) return;
        this.canvas.setPointerCapture(e.pointerId);
        const start = point(e);
        points.set(e.pointerId,start);
        if (points.size > 1) {
          // Cancel the first finger's preview, even when a pinch starts over a card.
          this.gesture = { pinch:Math.max(1,pinchDistance()), zoom:this.zoomOffset };
          this.lastTap = null;
          this.updateCardRackStates(this.lastEliminatedIds);
          return;
        }
        const drag = this.gesture = { start, last:start, moved:false };
        if (this.cameraMode === 'table' && !this.guessMode && this.lastPhase === 'playing') {
          const id = this.raycastCardAt(start.x,start.y);
          if (id) {
            drag.ids = new Set([id]);
          }
        }
      });

      const move = e => {
        const drag = this.gesture;
        if (!drag || !points.has(e.pointerId)) return;
        const next = point(e);
        points.set(e.pointerId,next);
        if (drag.pinch) {
          if (points.size === 2 && canLook()) {
            this.zoomOffset = clamp(drag.zoom - Math.log(Math.max(1,pinchDistance())/drag.pinch)*2.4,-1.6,0.8);
          }
          return;
        }
        if (!drag.moved && gap(next,drag.start) < 9) return;
        const prev = drag.last;
        drag.last = next;
        const dx = next.x-prev.x, dy = next.y-prev.y;
        if (drag.ids) {
          // Sample the whole stroke. A fast flick may cross several cards in one frame.
          const steps = Math.max(1,Math.ceil(gap(prev,next)/12));
          const oldSize = drag.ids.size;
          for (let i=1;i<=steps;i++) {
            const id = this.raycastCardAt(prev.x+dx*i/steps,prev.y+dy*i/steps);
            if (id) drag.ids.add(id);
          }
          const changed = !drag.moved || oldSize !== drag.ids.size;
          drag.moved = true;
          if (changed) this.updateCardRackStates(this.lastEliminatedIds);
        } else if (this.cameraMode === 'home') {
          this.homePuppetEntry.turn += dx * .013;
        } else if (canLook()) {
          this.panYawOffset = clamp(this.panYawOffset + dx*0.0032,-1.45,1.45);
          if (this.cameraMode==='lobby') this.panPitchOffset = clamp(this.panPitchOffset + dy*.0028,-.65,.65);
        }
        drag.moved = true;
      };
      this.canvas.addEventListener('pointermove',move);
      this.canvas.addEventListener('pointerup',e => {
        if (!points.has(e.pointerId)) return;
        move(e);
        points.delete(e.pointerId);
        if (points.size) return;
        const drag = this.gesture;
        this.gesture = null;
        if (!drag || drag.pinch) return;
        if (drag.moved) {
          this.lastTap = null;
          if (drag.ids) {
            this.callbacks.onSwipeCards?.([...drag.ids]);
            this.updateCardRackStates(this.lastEliminatedIds);
          }
          return;
        }
        if (this.cameraMode === 'home') {
          this.homePuppetEntry.arrived = this.elapsed;
          this.homePuppetEntry.turn = 0;
          return;
        }
        const now = performance.now();
        if (canLook() && !this.raycastCardAt(e.clientX,e.clientY) && this.lastTap && now-this.lastTap.time<290 && gap(this.lastTap,drag.start)<32) {
          this.recenterCamera();
          this.lastTap = null;
          return;
        }
        this.lastTap = { ...drag.start, time:now };
        this.handleTap(drag.start.x,drag.start.y);
      });
      const cancel = e => { if (points.has(e.pointerId)) this.cancelGesture(); };
      this.canvas.addEventListener('pointercancel',cancel);
      this.canvas.addEventListener('lostpointercapture',cancel);
      window.addEventListener('blur',()=>this.cancelGesture());
      this.canvas.addEventListener('wheel',e => {
        if (canLook()) this.zoomOffset = clamp(this.zoomOffset + e.deltaY*0.0015,-1.6,0.8);
      },{passive:true});
    }

    handleTap(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      this.raycaster.setFromCamera(ndc, this.camera);

      if (this.cameraMode==='table') {
        const id=this.raycastCardAt(clientX,clientY);
        if (id) {
          this.callbacks.onCardTap?.(id);
          return;
        }
        if (clientY>=this.rackTop) return;
      }
      // 2. Check 3D Puppets
      if (this.lastPhase === 'playing' || this.lastPhase === 'finished') {
        const puppetHits = this.raycaster.intersectObjects(this.puppetsGroup.children, true);
        if (puppetHits.length > 0) {
          const pid = puppetHits[0].object.userData.playerId;
          if (pid) {
            this.focusPlayer(pid);
            if (this.callbacks.onPuppetTap) this.callbacks.onPuppetTap(pid);
            return;
          }
        }
      }

      // 3. Check Interactive Room Toys (Mochi the Cat, Lamp, Record Player!)
      const toyTargets = [this.mochiGroup, this.lampGroup, this.recordPlayerGroup].filter(Boolean);
      const toyHits = this.raycaster.intersectObjects(toyTargets, true);
      if (toyHits.length > 0) {
        const toy = toyHits[0].object.userData.toy;
        if (toy && this.callbacks.onRoomToyTap) {
          this.callbacks.onRoomToyTap(toy);
        }
      }
    }

    handleResize() {
      this.cancelGesture();
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.fov = h > w * 1.1 ? 54 : 46;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h, false);
      if (this.lastBoardCards && this.lastBoardCards.length > 0) {
        this.syncCardRack(this.lastBoardCards, this.lastEliminatedIds || []);
      }
      this.updateCameraTargets();
    }

    escapeHtml(str) {
      return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    posePlayer(entry,dt,isTurn) {
      const t = this.elapsed + entry.phaseOffset;
      const age = entry.reactAnim ? this.elapsed - entry.reactAnim.start : 0;
      if (age >= 1.6) entry.reactAnim=null;
      const action = entry.exploded ? 'out' : entry.reactAnim?.type;
      window.RoundCast.pose(entry,t,dt,action,age,isTurn);
      entry.balloonsGroup.position.y = 2.55 + Math.sin(t*2.2)*.08;
      entry.foreheadCard.rotation.x = -.07 + .028*Math.sin(t*3.1);
    }

    // ==================== MAIN ANIMATION LOOP ====================
    animate() {
      requestAnimationFrame(() => this.animate());
      const dt = Math.min(this.clock.getDelta(), 0.08);
      this.elapsed += dt;

      // 1. Lighting & Dramatic Red Wrong-Guess Shift
      if (this.redMoodTimer > 0) {
        this.redMoodTimer = Math.max(0, this.redMoodTimer - dt);
        const k = Math.min(1, this.redMoodTimer);
        this.redBurstLight.intensity = 2.4 * k;
        this.lampLight.intensity = (this.lampOn ? 1.45 : 0.35) * (1 - 0.6 * k);
        this.turnSpotlight.color.setHex(0xff4238);
      } else {
        this.redBurstLight.intensity = 0;
        const baseLamp = this.lampOn ? (this.cameraMode==='table' ? 2.3 : 1.45) : 0.35;
        this.lampLight.intensity = baseLamp + Math.sin(this.elapsed * 3.1) * 0.04;
        this.turnSpotlight.color.setHex(0xffd778);
      }

      // Cozy room props animations
      if (this.lampGroup) {
        this.lampGroup.rotation.z = Math.sin(this.elapsed * 0.75) * 0.02;
      }
      if (this.dustMotes) this.dustMotes.rotation.y = this.elapsed * 0.022;
      if (this.vinylMesh && this.callbacks.isMusicPlaying && this.callbacks.isMusicPlaying()) {
        this.vinylMesh.rotation.y += dt * 2.2;
      }
      if (this.discoSphere && this.partyDiscoBall.visible) {
        this.discoSphere.rotation.y += dt * 1.1;
      }

      // Smoothly rotate 3D Red-and-White Turn Arrow toward active player!
      if (this.turnArrowGroup) {
        let diff = this.turnArrowTargetAngle - this.turnArrowGroup.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.turnArrowGroup.rotation.y += diff * Math.min(1, dt * 7);
      }

      // Mochi sleeping breathing & pet animation
      if (this.mochiCat) {
        let scaleY = 1 + Math.sin(this.elapsed * 1.6) * 0.04;
        if (this.mochiPetAnim) {
          const mt = this.elapsed - this.mochiPetAnim.start;
          if (mt > this.mochiPetAnim.duration) this.mochiPetAnim = null;
          else scaleY = 1 + Math.abs(Math.sin(mt * 12)) * 0.16;
        }
        this.mochiCat.scale.set(1, scaleY, 1);
      }

      // The picker shows the whole standing figure. The game uses its seated pose.
      const preview = this.homePuppetEntry;
      if (preview?.root.visible) {
        const age = this.elapsed-preview.arrived;
        window.RoundCast.pose(preview,age,dt,'wave',age);
        const yaw = preview.turn + .17 + .16*Math.sin(age*1.2);
        preview.root.rotation.y += (yaw-preview.root.rotation.y)*(1-Math.exp(-dt*12));
      }
      let spotlightActive = false;
      const projVec = new THREE.Vector3();
      const w = window.innerWidth;
      const h = window.innerHeight;

      for (const [pid, entry] of this.puppetEntries.entries()) {
        const isTurn = this.lastPhase === 'playing' && this.activeTurnId === pid;

        // Swell-before-burst bounce
        if (entry.burstSwell > 0) {
          entry.burstSwell = Math.max(0, entry.burstSwell - dt);
          const sw = 1 + Math.sin((entry.burstSwell / 0.35) * Math.PI) * 0.38;
          entry.puppetBodyRoot.scale.setScalar(sw);
        } else {
          entry.puppetBodyRoot.scale.setScalar(1);
        }

        this.posePlayer(entry,dt,isTurn);
        if (isTurn) {
          spotlightActive = true;
          this.turnSpotlightTarget.position.lerp(
            entry.root.position.clone().add(new THREE.Vector3(0, 2.2, 0)),
            dt * 6
          );
        }

        if (entry.labelEl) {
          const showLabels = this.cameraMode === 'table' || this.cameraMode === 'lobby';
          if (!showLabels) {
            entry.labelEl.style.opacity = '0';
          } else {
            projVec.copy(entry.root.position).add(new THREE.Vector3(0, entry.foreheadCard.visible ? 1.745 : 2.83, 0));
            projVec.project(this.camera);
            if (projVec.z < 1 && projVec.z > -1 && Math.abs(projVec.x)<.975 && Math.abs(projVec.y)<1) {
              const sx = (projVec.x * 0.5 + 0.5) * w;
              const sy = Math.min((-projVec.y * 0.5 + 0.5) * h, this.cameraMode==='table' ? this.rackTop-6 : h);
              entry.labelEl.style.opacity = '1';
              entry.labelEl.style.transform = `translate(-50%, -100%) translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
            } else {
              entry.labelEl.style.opacity = '0';
            }
          }
        }
      }

      if(this.mochiLabelEl) this.mochiLabelEl.style.opacity='0';

      if (this.turnSpotlight) {
        const targetInt = spotlightActive ? 1.7 : 0;
        this.turnSpotlight.intensity += (targetInt - this.turnSpotlight.intensity) * dt * 5;
      }

      if(this.cardTiles.length) this.animateRack(dt);

      // 5. Update 3D Cotton Burst & Confetti Particles
      for (let i = this.fxParticles.length - 1; i >= 0; i--) {
        const p = this.fxParticles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.fxGroup.remove(p.mesh);
          p.mesh.geometry.dispose();
          p.mesh.material.dispose();
          this.fxParticles.splice(i, 1);
          continue;
        }
        p.vel.y -= p.gravity * dt;
        p.mesh.position.addScaledVector(p.vel, dt);
        p.mesh.rotation.x += p.rotVel.x * dt;
        p.mesh.rotation.y += p.rotVel.y * dt;
        p.mesh.rotation.z += p.rotVel.z * dt;

        if (p.mesh.position.y < this.tableTopY + 0.04) {
          p.mesh.position.y = this.tableTopY + 0.04;
          p.vel.y *= -0.35;
          p.vel.x *= 0.72;
          p.vel.z *= 0.72;
        }
        const fade = 1 - p.life / p.maxLife;
        p.mesh.material.opacity = Math.min(1, fade * 1.4);
      }

      // 6. Camera Damping + Drag Look + Scroll Zoom + Shake
      const desiredPos = this.cameraPosTarget.clone();
      const desiredLook = this.cameraLookTarget.clone();

      if (this.cameraMode === 'home') {
        desiredPos.x = Math.sin(this.elapsed * 0.35) * 0.17;
        desiredPos.y += Math.sin(this.elapsed * 0.5) * 0.035;
      } else if (this.cameraMode === 'table' || this.cameraMode === 'lobby') {
        const forward = desiredLook.clone().sub(desiredPos);
        forward.applyAxisAngle(new THREE.Vector3(0,1,0),this.panYawOffset);
        forward.y += this.panPitchOffset * forward.length();
        desiredLook.copy(desiredPos).add(forward);
      }

      if (this.zoomOffset !== 0) {
        const dir = desiredLook.clone().sub(desiredPos).normalize();
        desiredPos.addScaledVector(dir, -this.zoomOffset);
      }

      this.camera.position.lerp(desiredPos, 1-Math.exp(-dt*9));
      this.currentLook.lerp(desiredLook, 1-Math.exp(-dt*11));

      if (this.shakeTime > 0) {
        this.shakeTime -= dt;
        const s = this.shakeIntensity * (this.shakeTime / 0.6);
        this.camera.position.x += (Math.random() - 0.5) * s;
        this.camera.position.y += (Math.random() - 0.5) * s;
      }

      this.lens.lerp(this.lensTarget, 1 - Math.exp(-dt*10));
      this.camera.zoom = this.lens.z;
      this.camera.setViewOffset(w,h,this.lens.x,this.lens.y,w,h);
      this.camera.lookAt(this.currentLook);
      this.renderer.render(this.scene, this.camera);
      if (this.cameraMode==='table' && this.cardTiles.length) {
        this.renderer.autoClear=false;
        this.renderer.clearDepth();
        this.renderer.render(this.rackScene,this.rackCamera);
        this.renderer.autoClear=true;
      }
    }
  }

  return { Scene3D, AVATAR_SPECS };
})();
