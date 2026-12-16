/**
 * Stuck On Me 3D — Faithful Three.js Recreation
 * Olive-green country cottage, sunlit hills window, fireplace, Mochi the sleeping cat,
 * octagonal walnut round table, red-and-white rotating turn arrow & popcorn bowl,
 * 8 official Muppet-jaw felt puppets with taped forehead cards & 3-balloon lives,
 * walnut stepped 24-card board with brass hinge rods & drag-swipe knock-down,
 * Party Meter room upgrades (streamers, disco ball, cake) & red-lit cotton burst!
 */
window.StuckOnMe3D = (() => {
  'use strict';

  // Official 8 Stuck On Me puppet presets (exact palette from game)
  const AVATAR_SPECS = {
    gumdrop:  { name: '软糖 Gumdrop',  skin: 0xab8cd7, top: 0xdaab37, hair: 0x4b2e5e, style: 'bun' },
    button:   { name: '纽扣 Button',   skin: 0xf0e3cd, top: 0x3b8d8b, hair: 0x5c3a24, style: 'bob' },
    pretzel:  { name: '椒盐 Pretzel',  skin: 0xdab68b, top: 0x278d8b, hair: 0xc94d38, style: 'beanie' },
    pine:     { name: '小松 Pine',     skin: 0xf3c49d, top: 0xc63d2b, hair: 0x4d331f, style: 'curls' },
    tomato:   { name: '小番茄 Tomato', skin: 0xe23f22, top: 0x4e6b8b, hair: 0x459236, style: 'tomato' },
    chestnut: { name: '板栗 Chestnut', skin: 0x7b482f, top: 0xeae0cb, hair: 0x2a1810, style: 'glasses' },
    hazel:    { name: '榛子 Hazel',    skin: 0xe49c9c, top: 0xe3ab38, hair: 0x6e3b28, style: 'pigtails' },
    caramel:  { name: '焦糖 Caramel',  skin: 0xcb8b49, top: 0x7f9e6a, hair: 0x3f2414, style: 'tuft' }
  };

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
    ctx.fillStyle = '#5e6a47';
    ctx.fillRect(0, 0, 256, 256);

    // Subtle dark-olive vertical stripes
    ctx.fillStyle = 'rgba(46, 56, 32, 0.35)';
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
    tex.repeat.set(3, 3);
    return tex;
  }

  function createDaylightWindowTexture() {
    // Official Stuck On Me sunlit rolling green hills & warm golden sky!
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
    ctx.fillStyle = '#f7eed9';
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

  function createCardFaceTexture(card, opts = {}) {
    const { isMystery = false, isBack = false, isGold = false, isForehead = false } = opts;
    const c = document.createElement('canvas');
    c.width = 320;
    c.height = 400;
    const ctx = c.getContext('2d');

    if (isBack) {
      // Official Stuck On Me kraft-tan card back stamped with dark '?'
      ctx.fillStyle = '#9c7853';
      ctx.fillRect(0, 0, 320, 400);
      drawRoundedRect(ctx, 12, 12, 296, 376, 22);
      ctx.fillStyle = '#c49d71';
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
      ctx.fillText('?', 160, 178);

      if (card) {
        ctx.fillStyle = 'rgba(54, 32, 15, 0.78)';
        ctx.font = '800 32px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.fillText(card.name, 160, 328);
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
      // Official Stuck On Me storybook-illustration card style: crisp cream border, pale square art frame, bold dark label
      ctx.fillStyle = isGold ? '#f7b92c' : '#d2b48c';
      ctx.fillRect(0, 0, 320, 400);

      drawRoundedRect(ctx, 10, 10, 300, 380, 22);
      ctx.fillStyle = isGold ? '#fff8d9' : '#fbf6ea';
      ctx.fill();

      // Pale illustration square frame
      drawRoundedRect(ctx, 28, 28, 264, 240, 16);
      ctx.fillStyle = isGold ? '#ffefc0' : '#efe7d5';
      ctx.fill();
      ctx.strokeStyle = isGold ? '#e09112' : '#cbb99d';
      ctx.lineWidth = isGold ? 6 : 3;
      ctx.stroke();

      // Vibrant Emoji / Illustration centered in square
      ctx.font = '136px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(card.emoji || '🃏', 160, 152);

      // Bold dark storybook label beneath
      const name = card.name || '';
      const fontSize = name.length <= 3 ? (isForehead ? 62 : 58) : name.length === 4 ? 48 : 38;
      ctx.fillStyle = '#23160d';
      ctx.font = `900 ${fontSize}px "PingFang SC", "Microsoft YaHei", sans-serif`;
      ctx.fillText(name, 160, 332);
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
      this.scene.fog = new THREE.FogExp2(0x302418, 0.028);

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
      this.renderer.toneMappingExposure = 1.18;

      // Camera control state
      this.cameraMode = 'home'; // home | lobby | table | board | self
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
      this.pointerDown = false;
      this.pointerMoved = false;
      this.pointerStart = { x: 0, y: 0 };
      this.lastPointer = { x: 0, y: 0 };
      this.lastTapTime = 0;
      this.isSwipingBoard = false;
      this.swipeTargetElim = true;
      this.swipedCardIds = new Set();

      // Registries
      this.puppetsGroup = new THREE.Group();
      this.scene.add(this.puppetsGroup);
      this.puppetEntries = new Map();
      this.homePuppetEntry = null;
      this.selfPuppetEntry = null;

      this.rackGroup = new THREE.Group();
      this.scene.add(this.rackGroup);
      this.cardTiles = [];
      this.currentBoardCardsKey = '';
      this.lastBoardCards = [];
      this.lastEliminatedIds = [];
      this.guessMode = false;
      this.onlyShowAlive = false;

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
      this.handleResize();

      window.addEventListener('resize', () => this.handleResize());
      this.animate();
    }

    // ==================== LIGHTING RIG (GOLDEN DAYLIGHT + DRAMATIC RED BURST) ====================
    buildLights() {
      // Warm cozy golden-hour ambient
      this.hemiLight = new THREE.HemisphereLight(0xfff1d6, 0x5c3c24, 0.88);
      this.scene.add(this.hemiLight);

      // Warm pendant lamp above table
      this.lampLight = new THREE.PointLight(0xffcf87, 1.45, 22, 1.3);
      this.lampLight.position.set(0, 4.4, 0);
      this.lampLight.castShadow = true;
      this.lampLight.shadow.mapSize.set(1024, 1024);
      this.lampLight.shadow.bias = -0.0008;
      this.scene.add(this.lampLight);

      // Golden-hour sunlight streaming in from the left cottage window!
      this.sunLight = new THREE.DirectionalLight(0xffe4b3, 0.78);
      this.sunLight.position.set(-6.5, 4.6, 1.5);
      this.scene.add(this.sunLight);

      // Soft front fill so your walnut card rack is always super legible
      const frontFill = new THREE.DirectionalLight(0xfff2dc, 0.48);
      frontFill.position.set(0.6, 4.2, 4.8);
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

    // ==================== FAITHFUL COUNTRY COTTAGE ENVIRONMENT ====================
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

      // 3. CENTER-BACK STONE/PLASTER FIREPLACE CHIMNEY (-Z wall, exact Stuck On Me landmark!)
      const fpGroup = new THREE.Group();
      fpGroup.position.set(0, 0, -7.25);
      const plasterMat = new THREE.MeshStandardMaterial({ color: 0xe6dac2, roughness: 0.9 });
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
      picFrame.position.set(0, 2.95, 0.38);
      const picArt = new THREE.Mesh(
        new THREE.PlaneGeometry(0.76, 0.58),
        new THREE.MeshBasicMaterial({ color: 0x89b36b })
      );
      picArt.position.set(0, 2.95, 0.43);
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
      this.lampGroup.position.set(0, 6.1, -0.2);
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
      this.lampGroup.add(cord, shade, this.lampBulb);
      this.lampGroup.traverse((o) => { o.userData.toy = 'lamp'; });
      env.add(this.lampGroup);

      // 9. THE OCTAGONAL-RIMMED DARK WALNUT ROUND TABLE
      const tableGroup = new THREE.Group();
      this.tableRadius = 2.5;
      this.tableTopY = 1.52;

      const walnutMat = new THREE.MeshStandardMaterial({ map: this.walnutTex, roughness: 0.48, metalness: 0.06 });
      // 8-sided (octagonal) walnut dining table matching official Steam screenshots!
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
      doily.position.set(0, this.tableTopY + 0.008, -0.05);
      doily.receiveShadow = true;
      tableGroup.add(doily);

      // 3D RED-AND-WHITE ROTATING TURN ARROW on the doily!
      this.turnArrowGroup = new THREE.Group();
      this.turnArrowGroup.position.set(0, this.tableTopY + 0.045, -0.05);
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
      popGroup.position.set(0.56, this.tableTopY, -0.18);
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
      mug.position.set(-0.62, this.tableTopY + 0.085, -0.22);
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
        new THREE.PointsMaterial({ color: 0xffe4a8, size: 0.05, transparent: true, opacity: 0.45 })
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

    // ==================== 8 OFFICIAL FELT MUPPET PUPPETS ====================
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
      const spec = AVATAR_SPECS[avatarId] || AVATAR_SPECS.gumdrop;
      const root = new THREE.Group();
      const puppetBodyRoot = new THREE.Group();
      root.add(puppetBodyRoot);

      if (opts.withChair !== false) {
        const chair = this.createSpindleChairMesh();
        chair.position.z = -0.18;
        root.add(chair);
      }

      const skinMat = new THREE.MeshStandardMaterial({
        color: spec.skin,
        bumpMap: this.feltBump,
        bumpScale: 0.026,
        roughness: 0.94
      });
      const topMat = new THREE.MeshStandardMaterial({
        color: spec.top,
        bumpMap: this.feltBump,
        bumpScale: 0.024,
        roughness: 0.92
      });
      const hairMat = new THREE.MeshStandardMaterial({
        color: spec.hair,
        bumpMap: this.feltBump,
        bumpScale: 0.03,
        roughness: 0.95
      });
      const buttonMat = new THREE.MeshStandardMaterial({ color: 0x201510, roughness: 0.25, metalness: 0.12 });
      const blushMat = new THREE.MeshStandardMaterial({ color: 0xeb7874, roughness: 0.95, transparent: true, opacity: 0.65 });

      // Felt Jumper Torso with 3 signature vertical buttons!
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.4, 0.82, 16), topMat);
      torso.position.y = 1.44;
      torso.castShadow = true;
      puppetBodyRoot.add(torso);

      [1.64, 1.46, 1.28].forEach((by) => {
        const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.02, 10), buttonMat);
        btn.rotation.x = Math.PI / 2;
        btn.position.set(0, by, 0.34);
        puppetBodyRoot.add(btn);
      });

      // Plush Felt Arms & Hands resting on the walnut table
      const leftArm = new THREE.Group();
      leftArm.position.set(-0.35, 1.66, 0.06);
      const lSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.42, 10), topMat);
      lSleeve.rotation.x = Math.PI / 2.25; lSleeve.rotation.z = 0.22; lSleeve.position.set(-0.04, -0.06, 0.2);
      const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), skinMat);
      lHand.position.set(-0.08, -0.09, 0.41);
      leftArm.add(lSleeve, lHand);

      const rightArm = new THREE.Group();
      rightArm.position.set(0.35, 1.66, 0.06);
      const rSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.42, 10), topMat);
      rSleeve.rotation.x = Math.PI / 2.25; rSleeve.rotation.z = -0.22; rSleeve.position.set(0.04, -0.06, 0.2);
      const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), skinMat);
      rHand.position.set(0.08, -0.09, 0.41);
      rightArm.add(rSleeve, rHand);
      puppetBodyRoot.add(leftArm, rightArm);

      // MUPPET HEAD GROUP (Upper Cranium + Separate Hinged Lower Jaw!)
      const headGroup = new THREE.Group();
      headGroup.position.set(0, 2.24, 0.04);
      puppetBodyRoot.add(headGroup);

      // Upper head hemisphere + dark red inner mouth cavity
      const upperHead = new THREE.Mesh(
        new THREE.SphereGeometry(0.41, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56),
        skinMat
      );
      upperHead.castShadow = true;
      headGroup.add(upperHead);

      const mouthInside = new THREE.Mesh(
        new THREE.CircleGeometry(0.36, 18),
        new THREE.MeshBasicMaterial({ color: 0x5c181a, side: THREE.DoubleSide })
      );
      mouthInside.rotation.x = Math.PI / 2;
      mouthInside.position.y = -0.06;
      headGroup.add(mouthInside);

      // Hinged Lower Muppet Jaw (flaps open when talking/emoting!)
      const jawPivot = new THREE.Group();
      jawPivot.position.set(0, -0.06, -0.14);
      const lowerJaw = new THREE.Mesh(
        new THREE.SphereGeometry(0.405, 22, 14, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.48),
        skinMat
      );
      lowerJaw.position.set(0, 0.06, 0.14);
      lowerJaw.castShadow = true;
      jawPivot.add(lowerJaw);
      headGroup.add(jawPivot);

      // Soft Felt Ears (for humanoids)
      if (spec.style !== 'tomato') {
        [-1, 1].forEach((side) => {
          const ear = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), skinMat);
          ear.scale.set(0.55, 1.0, 0.8);
          ear.position.set(side * 0.41, 0.02, -0.02);
          headGroup.add(ear);
        });
      }

      // Distinctive Hairstyles / Hats / Tomato Leaf & Ping-Pong Eyes!
      const isTomato = spec.style === 'tomato';
      if (spec.style === 'bun') {
        const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), hairMat);
        hairCap.position.y = 0.03;
        const bun = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), hairMat);
        bun.position.set(0, 0.52, -0.14);
        headGroup.add(hairCap, bun);
      } else if (spec.style === 'bob') {
        const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.43, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.46), hairMat);
        hairCap.position.y = 0.02;
        [-0.36, 0.36].forEach((x) => {
          const sideBob = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.42, 10), hairMat);
          sideBob.position.set(x, -0.02, -0.06);
          headGroup.add(sideBob);
        });
        headGroup.add(hairCap);
      } else if (spec.style === 'beanie') {
        const beanie = new THREE.Mesh(new THREE.SphereGeometry(0.43, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.44), hairMat);
        beanie.position.y = 0.05;
        const brim = new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.06, 8, 22), new THREE.MeshStandardMaterial({ color: 0xf4e4c1, roughness: 0.95 }));
        brim.rotation.x = Math.PI / 2;
        brim.position.y = 0.16;
        const pom = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), new THREE.MeshStandardMaterial({ color: 0xf4e4c1, roughness: 0.95 }));
        pom.position.set(0, 0.52, -0.06);
        headGroup.add(beanie, brim, pom);
      } else if (spec.style === 'curls' || spec.style === 'glasses') {
        const curlCoords = [
          [-0.28, 0.34, -0.05], [0, 0.42, -0.08], [0.28, 0.34, -0.05],
          [-0.36, 0.18, -0.14], [0.36, 0.18, -0.14], [-0.16, 0.38, -0.22], [0.16, 0.38, -0.22]
        ];
        curlCoords.forEach(([x, y, z]) => {
          const c = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), hairMat);
          c.position.set(x, y, z);
          headGroup.add(c);
        });
        if (spec.style === 'glasses') {
          const glassMat = new THREE.MeshStandardMaterial({ color: 0xe6b44c, metalness: 0.75, roughness: 0.25 });
          [-0.15, 0.15].forEach((gx) => {
            const rim = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.016, 8, 18), glassMat);
            rim.position.set(gx, 0.08, 0.40);
            headGroup.add(rim);
          });
          const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.018, 0.018), glassMat);
          bridge.position.set(0, 0.08, 0.40);
          headGroup.add(bridge);
        }
      } else if (spec.style === 'tomato') {
        // Iconic Stuck On Me Tomato puppet: leafy green stem crown on top!
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 4), hairMat);
          leaf.rotation.z = Math.PI / 2.6;
          leaf.rotation.y = a;
          leaf.position.set(Math.cos(a) * 0.11, 0.42, Math.sin(a) * 0.11 - 0.08);
          headGroup.add(leaf);
        }
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.18, 6), hairMat);
        stem.position.set(0, 0.48, -0.08);
        headGroup.add(stem);
      } else if (spec.style === 'pigtails') {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), hairMat);
        cap.position.y = 0.03;
        [-1, 1].forEach((s) => {
          const tail = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), hairMat);
          tail.scale.set(0.85, 1.35, 0.85);
          tail.position.set(s * 0.44, 0.16, -0.08);
          headGroup.add(tail);
        });
        headGroup.add(cap);
      } else {
        // Swept felt tuft
        for (let i = -1; i <= 1; i++) {
          const t = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 6), hairMat);
          t.position.set(i * 0.12, 0.42, -0.06);
          t.rotation.z = -0.25 - i * 0.15;
          headGroup.add(t);
        }
      }

      // Round Plush Nose
      const nose = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 12, 10),
        new THREE.MeshStandardMaterial({ color: isTomato ? 0xb53a19 : spec.skin, roughness: 0.9 })
      );
      nose.position.set(0, 0.01, 0.42);
      headGroup.add(nose);

      // Eyes (Normal: glossy button eyes or bulging ping-pong eyes for Tomato!)
      const normalEyes = new THREE.Group();
      const eyeY = isTomato ? 0.14 : 0.09;
      const eyeX = isTomato ? 0.16 : 0.15;
      const eyeZ = isTomato ? 0.36 : 0.38;
      [-1, 1].forEach((side) => {
        if (isTomato) {
          const white = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 }));
          white.position.set(side * eyeX, eyeY, eyeZ);
          const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), buttonMat);
          pupil.position.set(side * eyeX, eyeY, eyeZ + 0.085);
          normalEyes.add(white, pupil);
        } else {
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), buttonMat);
          eye.position.set(side * eyeX, eyeY, eyeZ);
          const glint = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
          glint.position.set(side * eyeX - 0.02, eyeY + 0.02, eyeZ + 0.048);
          normalEyes.add(eye, glint);
        }
      });
      headGroup.add(normalEyes);

      // X_X Stitched Eyes (Exploded state)
      const explodedEyes = new THREE.Group();
      explodedEyes.visible = false;
      const xMat = new THREE.MeshBasicMaterial({ color: 0x1a0e09 });
      [-1, 1].forEach((side) => {
        const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.02), xMat);
        b1.position.set(side * eyeX, eyeY, eyeZ + 0.05); b1.rotation.z = Math.PI / 4;
        const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.02), xMat);
        b2.position.set(side * eyeX, eyeY, eyeZ + 0.05); b2.rotation.z = -Math.PI / 4;
        explodedEyes.add(b1, b2);
      });
      headGroup.add(explodedEyes);

      // Pink Felt Circle Cheeks
      [-1, 1].forEach((side) => {
        const blush = new THREE.Mesh(new THREE.CircleGeometry(0.072, 14), blushMat);
        blush.position.set(side * 0.27, -0.02, 0.34);
        blush.rotation.y = side * 0.55;
        headGroup.add(blush);
      });

      // FOREHEAD CARD TAPED DIRECTLY WITH CREAM MASKING TAPE! (Exact Stuck On Me look!)
      const fhTex = this.getCardTex('__mystery__', null, { isMystery: true });
      const foreheadMat = new THREE.MeshStandardMaterial({
        map: fhTex,
        emissiveMap: fhTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.24,
        roughness: 0.6
      });
      const foreheadCardGroup = new THREE.Group();
      foreheadCardGroup.position.set(0, isTomato ? 0.62 : 0.50, 0.45);
      foreheadCardGroup.rotation.x = -0.07;
      foreheadCardGroup.rotation.z = (Math.random() - 0.5) * 0.07;

      const cardMesh = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.64, 0.024), [
        new THREE.MeshStandardMaterial({ color: 0xd8bc92 }),
        new THREE.MeshStandardMaterial({ color: 0xd8bc92 }),
        new THREE.MeshStandardMaterial({ color: 0xd8bc92 }),
        new THREE.MeshStandardMaterial({ color: 0xd8bc92 }),
        foreheadMat,
        new THREE.MeshStandardMaterial({ color: 0xc49d71 })
      ]);
      cardMesh.castShadow = true;

      // Iconic tilted cream masking tape strip holding the card onto the forehead!
      const tapeStrip = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.075, 0.012),
        new THREE.MeshStandardMaterial({ color: 0xf4e3be, roughness: 0.85, transparent: true, opacity: 0.92 })
      );
      tapeStrip.position.set(0, 0.33, 0.016);
      tapeStrip.rotation.z = 0.09;
      foreheadCardGroup.add(cardMesh, tapeStrip);
      foreheadCardGroup.visible = Boolean(opts.showMysteryCard);
      headGroup.add(foreheadCardGroup);

      // Golden Victory Crown
      const crown = this.createCrownMesh(0.95);
      crown.position.set(0, 0.62, -0.06);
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
        headGroup,
        jawPivot,
        leftArm,
        rightArm,
        foreheadCard: foreheadCardGroup,
        foreheadMat,
        normalEyes,
        explodedEyes,
        crown,
        balloonsGroup,
        balloonMeshes,
        materials: { skinMat, topMat },
        originalColors: { skin: spec.skin, top: spec.top },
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
      entry.normalEyes.visible = !exploded;
      entry.explodedEyes.visible = exploded;
      if (exploded) {
        entry.materials.skinMat.color.setHex(0x4b4441);
        entry.materials.topMat.color.setHex(0x3a3533);
      } else {
        entry.materials.skinMat.color.setHex(entry.originalColors.skin);
        entry.materials.topMat.color.setHex(entry.originalColors.top);
      }
    }

    // ==================== HOME & SELF PREVIEW PUPPETS ====================
    buildHomePreviewPuppet(avatarId) {
      if (this.homePuppetEntry) this.scene.remove(this.homePuppetEntry.root);
      const entry = this.createPuppetEntry(avatarId, { withChair: true, showMysteryCard: true });
      entry.root.position.set(0, 0, -this.tableRadius - 0.35);
      this.scene.add(entry.root);
      this.homePuppetEntry = entry;
    }

    setHomeAvatar(avatarId) {
      if (!this.homePuppetEntry || this.homePuppetEntry.avatarId !== avatarId) {
        this.buildHomePreviewPuppet(avatarId);
      }
    }

    syncSelfPuppet(me, room) {
      if (!me || !room || room.phase === 'lobby') {
        if (this.selfPuppetEntry) this.selfPuppetEntry.root.visible = false;
        return;
      }
      if (!this.selfPuppetEntry || this.selfPuppetEntry.avatarId !== me.avatar) {
        if (this.selfPuppetEntry) this.scene.remove(this.selfPuppetEntry.root);
        this.selfPuppetEntry = this.createPuppetEntry(me.avatar, { withChair: true, showMysteryCard: true });
        this.selfPuppetEntry.root.position.set(0, 0, this.tableRadius + 0.42);
        this.selfPuppetEntry.root.rotation.y = Math.PI; // Faces the center of the table!
        this.scene.add(this.selfPuppetEntry.root);
      }
      this.selfPuppetEntry.root.visible = this.cameraMode === 'self';
      this.setPuppetExplodedVisual(this.selfPuppetEntry, Boolean(me.exploded));
      this.selfPuppetEntry.crown.visible = room.crownHolderId === me.id;

      // Update self forehead card (always '?' while alive; reveals when exploded or finished!)
      if (me.card) {
        const key = `fh_${me.card.id}`;
        if (this.selfPuppetEntry.cardKey !== key) {
          this.selfPuppetEntry.cardKey = key;
          const t = this.getCardTex(key, me.card, { isForehead: true });
          this.selfPuppetEntry.foreheadMat.map = t;
          this.selfPuppetEntry.foreheadMat.emissiveMap = t;
          this.selfPuppetEntry.foreheadMat.needsUpdate = true;
        }
      } else if (this.selfPuppetEntry.cardKey !== '__mystery__') {
        this.selfPuppetEntry.cardKey = '__mystery__';
        const t = this.getCardTex('__mystery__', null, { isMystery: true });
        this.selfPuppetEntry.foreheadMat.map = t;
        this.selfPuppetEntry.foreheadMat.emissiveMap = t;
        this.selfPuppetEntry.foreheadMat.needsUpdate = true;
      }

      // 3-Balloon lives visual on self puppet
      const showBalloons = room.livesMode === 3 && !me.exploded;
      this.selfPuppetEntry.balloonsGroup.visible = showBalloons;
      this.selfPuppetEntry.balloonMeshes.forEach((b, i) => { b.visible = i < me.lives; });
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
        if (this.selfPuppetEntry) this.selfPuppetEntry.root.visible = false;
        if (this.homePuppetEntry) this.homePuppetEntry.root.visible = true;
        this.setCameraMode('home');
        return;
      }

      if (this.homePuppetEntry) this.homePuppetEntry.root.visible = false;
      this.setPartyLevel(room.partyLevel || 0);
      if (this.mochiCrown) this.mochiCrown.visible = room.crownHolderId === 'mochi';

      const me = room.players.find((p) => p.id === myPlayerId);
      this.syncSelfPuppet(me, room);

      let seatedPlayers = room.phase === 'lobby'
        ? room.players.filter((p) => !p.isBot)
        : room.players.filter((p) => p.id !== myPlayerId);

      const validIds = new Set(seatedPlayers.map((p) => p.id));
      for (const [pid, entry] of this.puppetEntries.entries()) {
        if (!validIds.has(pid)) {
          this.puppetsGroup.remove(entry.root);
          if (entry.labelEl) entry.labelEl.remove();
          this.puppetEntries.delete(pid);
        }
      }

      const count = seatedPlayers.length;
      const seatRadius = this.tableRadius + 0.42;

      // Default turn arrow points at YOU if it's your turn!
      if (room.currentTurnId === myPlayerId) {
        this.turnArrowTargetAngle = 0; // +Z (toward your seat)
      }

      seatedPlayers.forEach((p, idx) => {
        let entry = this.puppetEntries.get(p.id);
        if (!entry || entry.avatarId !== p.avatar) {
          if (entry) {
            this.puppetsGroup.remove(entry.root);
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
          const maxSpread = Math.min(Math.PI * 1.18, 0.56 * (count - 1));
          const t = idx / (count - 1) - 0.5;
          angle = Math.PI + t * maxSpread;
        }

        const x = Math.sin(angle) * seatRadius;
        const z = Math.cos(angle) * seatRadius;
        entry.root.position.set(x, 0, z);
        entry.root.lookAt(0, 0, 0.25);

        if (room.currentTurnId === p.id) {
          this.turnArrowTargetAngle = Math.atan2(x, z);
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
        const showBalloons = room.phase === 'playing' && room.livesMode === 3 && !p.exploded;
        entry.balloonsGroup.visible = showBalloons;
        entry.balloonMeshes.forEach((b, i) => { b.visible = i < p.lives; });

        // Authentic Stuck On Me Overhead Name + Forehead Card Name Label
        const isTurn = room.phase === 'playing' && room.currentTurnId === p.id;
        const isMe = p.id === myPlayerId;
        const balloonsStr = room.livesMode === 3 && !p.exploded && room.phase === 'playing' ? ' ' + '🎈'.repeat(p.lives) : '';
        const cardSub = room.phase === 'lobby'
          ? (p.isHost ? '👑 房主' : '已入座')
          : p.exploded
          ? '💥 已爆掉'
          : p.card
          ? `${p.card.emoji} ${this.escapeHtml(p.card.name)}`
          : `剩 ${24 - (p.eliminatedCount || 0)} 张`;

        entry.labelEl.classList.toggle('is-turn', isTurn);
        entry.labelEl.classList.toggle('is-exploded', Boolean(p.exploded));
        entry.labelEl.innerHTML = `
          ${isTurn ? '<div class="p3d-turn-pill">🎤 正在提问</div>' : ''}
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

    clearTablePuppets() {
      for (const entry of this.puppetEntries.values()) {
        this.puppetsGroup.remove(entry.root);
        if (entry.labelEl) entry.labelEl.remove();
      }
      this.puppetEntries.clear();
    }

    // ==================== WALNUT STEPPED 24-CARD BOARD + GOLD BRASS RODS ====================
    clearCardRack() {
      while (this.rackGroup.children.length > 0) {
        this.rackGroup.remove(this.rackGroup.children[0]);
      }
      this.cardTiles = [];
      this.currentBoardCardsKey = '';
    }

    isPortrait() {
      return window.innerHeight > window.innerWidth * 1.05;
    }

    syncCardRack(boardCards, eliminatedIds) {
      this.lastBoardCards = boardCards;
      this.lastEliminatedIds = eliminatedIds;
      const key = boardCards.map((c) => c.id).join(',') + '|' + (this.isPortrait() ? 'P' : 'L');
      if (key !== this.currentBoardCardsKey) {
        this.buildCardRack(boardCards);
        this.currentBoardCardsKey = key;
      }
      this.updateCardRackStates(eliminatedIds);
    }

    buildCardRack(boardCards) {
      this.clearCardRack();
      if (!boardCards || boardCards.length === 0) return;

      // Exact 3 tiers × 8 cols on desktop/landscape (faithful to Steam!), 6 stepped tiers × 4 cols on narrow portrait phones!
      const portrait = this.isPortrait();
      const cols = portrait ? 4 : 8;
      const rows = Math.ceil(boardCards.length / cols);

      const cardW = portrait ? 0.22 : 0.235;
      const cardH = portrait ? 0.265 : 0.285;
      const gapX = portrait ? 0.036 : 0.035;
      const gapZ = portrait ? 0.30 : 0.34;
      const rowStepY = portrait ? 0.025 : 0.045;

      const rackW = cols * cardW + (cols - 1) * gapX + 0.18;
      const rackD = (rows - 1) * gapZ + 0.34;

      this.rackGroup.position.set(0, this.tableTopY + 0.015, portrait ? 1.24 : 1.38);

      const walnutTrayMat = new THREE.MeshStandardMaterial({ map: this.walnutTex, roughness: 0.55 });
      const brassRodMat = new THREE.MeshStandardMaterial({ color: 0xe6b647, metalness: 0.85, roughness: 0.22 });

      const tray = new THREE.Mesh(new THREE.BoxGeometry(rackW, 0.05, rackD), walnutTrayMat);
      tray.position.y = 0.025;
      tray.receiveShadow = true;
      tray.castShadow = true;
      this.rackGroup.add(tray);

      // Stepped Walnut Tiers + Bright Gold/Brass Horizontal Hinge Rods!
      for (let r = 0; r < rows; r++) {
        const z = (r - (rows - 1) / 2) * gapZ;
        const elev = (rows - 1 - r) * rowStepY;
        const stepH = 0.036 + elev;
        const step = new THREE.Mesh(new THREE.BoxGeometry(rackW - 0.08, stepH, 0.08), walnutTrayMat);
        step.position.set(0, 0.04 + stepH / 2, z + 0.01);
        step.receiveShadow = true;
        this.rackGroup.add(step);

        // Iconic bright gold/brass hinge rod across every tier!
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, rackW - 0.06, 10), brassRodMat);
        rod.rotation.z = Math.PI / 2;
        rod.position.set(0, 0.072 + elev, z + 0.03);
        this.rackGroup.add(rod);
      }

      const sideEdgeMat = new THREE.MeshStandardMaterial({ color: 0xd6b88e, roughness: 0.7 });
      const cardGeo = new THREE.BoxGeometry(cardW, cardH, 0.015);

      boardCards.forEach((card, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const x = (col - (cols - 1) / 2) * (cardW + gapX);
        const z = (row - (rows - 1) / 2) * gapZ;
        const elev = (rows - 1 - row) * rowStepY;
        const baseY = 0.075 + elev;

        const pivot = new THREE.Group();
        pivot.position.set(x, baseY, z);

        const fTex = this.getCardTex(`front_${card.id}`, card, {});
        const frontMat = new THREE.MeshStandardMaterial({
          map: fTex,
          emissiveMap: fTex,
          emissive: new THREE.Color(0xffffff),
          emissiveIntensity: 0.24,
          roughness: 0.58
        });
        const backMat = new THREE.MeshStandardMaterial({
          map: this.getCardTex(`back_${card.id}`, card, { isBack: true }),
          roughness: 0.85
        });

        const mesh = new THREE.Mesh(cardGeo, [
          sideEdgeMat, sideEdgeMat, sideEdgeMat, sideEdgeMat,
          frontMat,
          backMat
        ]);
        mesh.position.y = cardH / 2;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData.cardId = card.id;
        pivot.add(mesh);

        pivot.rotation.x = -1.02;
        this.rackGroup.add(pivot);

        this.cardTiles.push({
          card,
          pivot,
          mesh,
          frontMat,
          backMat,
          eliminated: false,
          targetFlipY: 0,
          baseY
        });
      });
    }

    updateCardRackStates(eliminatedIds) {
      const elimSet = new Set(eliminatedIds || []);
      for (const tile of this.cardTiles) {
        tile.eliminated = elimSet.has(tile.card.id);
        tile.targetFlipY = tile.eliminated ? Math.PI : 0;
        tile.pivot.visible = !(this.onlyShowAlive && tile.eliminated);

        const wantsGold = this.guessMode && !tile.eliminated;
        const texKey = wantsGold ? `gold_${tile.card.id}` : `front_${tile.card.id}`;
        const desiredTex = this.getCardTex(texKey, tile.card, { isGold: wantsGold });
        if (tile.frontMat.map !== desiredTex) {
          tile.frontMat.map = desiredTex;
          tile.frontMat.emissiveMap = desiredTex;
          tile.frontMat.needsUpdate = true;
        }
      }
    }

    setGuessMode(enabled, eliminatedIds) {
      this.guessMode = Boolean(enabled);
      this.updateCardRackStates(eliminatedIds);
      if (enabled && this.cameraMode !== 'board') {
        this.setCameraMode('board');
      }
    }

    setOnlyShowAlive(enabled, eliminatedIds) {
      this.onlyShowAlive = Boolean(enabled);
      this.updateCardRackStates(eliminatedIds);
    }

    // ==================== CAMERA MODES (HOME / LOBBY / TABLE / BOARD / SELF) ====================
    setCameraMode(mode) {
      this.cameraMode = mode;
      this.panYawOffset = 0;
      this.panPitchOffset = 0;
      this.zoomOffset = 0;
      if (this.selfPuppetEntry) {
        this.selfPuppetEntry.root.visible = mode === 'self';
      }
      this.updateCameraTargets();
    }

    recenterCamera() {
      this.panYawOffset = 0;
      this.panPitchOffset = 0;
      this.zoomOffset = 0;
    }

    updateCameraTargets() {
      const portrait = this.isPortrait();
      if (this.cameraMode === 'home') {
        this.cameraPosTarget.set(0, 3.2, portrait ? 3.55 : 2.95);
        this.cameraLookTarget.set(0, 2.18, -2.25);
      } else if (this.cameraMode === 'lobby') {
        this.cameraPosTarget.set(0, portrait ? 3.65 : 3.45, portrait ? 4.45 : 3.75);
        this.cameraLookTarget.set(0, portrait ? 1.48 : 1.88, -1.85);
      } else if (this.cameraMode === 'board') {
        this.cameraPosTarget.set(0, portrait ? 4.45 : 3.58, portrait ? 1.92 : 2.08);
        this.cameraLookTarget.set(0, this.tableTopY + 0.12, portrait ? 1.24 : 1.38);
      } else if (this.cameraMode === 'self') {
        // Press C: Swing camera to the center of the table looking back at YOUR OWN 3D puppet!
        this.cameraPosTarget.set(0.3, 2.75, 0.55);
        this.cameraLookTarget.set(0, 2.25, this.tableRadius + 0.42);
      } else {
        // 'table' — Authentic first-person seated perspective around the round table!
        this.cameraPosTarget.set(0, portrait ? 3.2 : 2.95, portrait ? 3.55 : 3.05);
        this.cameraLookTarget.set(0, 2.32, -1.85);
      }
    }

    focusPlayer(playerId) {
      const entry = this.puppetEntries.get(playerId);
      if (!entry) return;
      const dx = entry.root.position.x;
      this.panYawOffset = THREE.MathUtils.clamp(-dx * 0.24, -0.75, 0.75);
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
        this.redMoodTimer = 3.2; // Dramatic Stuck On Me crimson lighting shift!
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

      // Authentic Stuck On Me puffy WHITE COTTON STUFFING burst!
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
      const rect = this.canvas.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      this.raycaster.setFromCamera(ndc, this.camera);
      const cardMeshes = this.cardTiles.filter((t) => t.pivot.visible).map((t) => t.mesh);
      const hits = this.raycaster.intersectObjects(cardMeshes, false);
      return hits.length > 0 ? hits[0].object.userData.cardId : null;
    }

    bindInput() {
      this.canvas.addEventListener('pointerdown', (e) => {
        this.pointerDown = true;
        this.pointerMoved = false;
        this.isSwipingBoard = false;
        this.swipedCardIds.clear();
        this.pointerStart = { x: e.clientX, y: e.clientY };
        this.lastPointer = { x: e.clientX, y: e.clientY };

        // In Board View (not guess mode), pressing on a card enables Left-Click+Drag SWIPE-KNOCK!
        if (this.cameraMode === 'board' && !this.guessMode && this.lastPhase === 'playing') {
          const hitId = this.raycastCardAt(e.clientX, e.clientY);
          if (hitId) {
            const tile = this.cardTiles.find((t) => t.card.id === hitId);
            if (tile) {
              this.isSwipingBoard = true;
              this.swipeTargetElim = !tile.eliminated;
              this.swipedCardIds.add(hitId);
            }
          }
        }
      });

      window.addEventListener('pointermove', (e) => {
        if (!this.pointerDown) return;
        const dx = e.clientX - this.lastPointer.x;
        const dy = e.clientY - this.lastPointer.y;
        this.lastPointer = { x: e.clientX, y: e.clientY };

        if (Math.hypot(e.clientX - this.pointerStart.x, e.clientY - this.pointerStart.y) > 8) {
          this.pointerMoved = true;
        }

        if (this.isSwipingBoard && this.pointerMoved) {
          const hitId = this.raycastCardAt(e.clientX, e.clientY);
          if (hitId && !this.swipedCardIds.has(hitId)) {
            this.swipedCardIds.add(hitId);
            if (this.callbacks.onSwipeCard) {
              this.callbacks.onSwipeCard(hitId, this.swipeTargetElim);
            }
          }
          return;
        }

        if (this.cameraMode === 'table' || this.cameraMode === 'lobby' || this.cameraMode === 'self') {
          this.panYawOffset = THREE.MathUtils.clamp(this.panYawOffset + dx * 0.0044, -0.95, 0.95);
          this.panPitchOffset = THREE.MathUtils.clamp(this.panPitchOffset + dy * 0.0024, -0.28, 0.28);
        }
      });

      window.addEventListener('pointerup', (e) => {
        if (!this.pointerDown) return;
        this.pointerDown = false;

        // If user dragged across multiple cards, ensure the starting card also flipped!
        if (this.isSwipingBoard && this.pointerMoved && this.swipedCardIds.size > 1) {
          const firstId = Array.from(this.swipedCardIds)[0];
          if (firstId && this.callbacks.onSwipeCard) {
            this.callbacks.onSwipeCard(firstId, this.swipeTargetElim);
          }
          this.isSwipingBoard = false;
          return;
        }
        this.isSwipingBoard = false;

        if (!this.pointerMoved) {
          const now = Date.now();
          if (now - this.lastTapTime < 280 && (this.cameraMode === 'table' || this.cameraMode === 'lobby')) {
            this.recenterCamera();
            this.lastTapTime = 0;
            return;
          }
          this.lastTapTime = now;
          this.handleTap(e.clientX, e.clientY);
        }
      });

      // Mouse scroll wheel zoom!
      this.canvas.addEventListener('wheel', (e) => {
        if (this.cameraMode === 'table' || this.cameraMode === 'lobby' || this.cameraMode === 'board') {
          this.zoomOffset = THREE.MathUtils.clamp(this.zoomOffset + e.deltaY * 0.0012, -0.75, 0.65);
        }
      }, { passive: true });
    }

    handleTap(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      this.raycaster.setFromCamera(ndc, this.camera);

      // 1. Check 3D Card Rack
      if (this.lastPhase === 'playing' || this.lastPhase === 'finished') {
        const cardMeshes = this.cardTiles.filter((t) => t.pivot.visible).map((t) => t.mesh);
        const cardHits = this.raycaster.intersectObjects(cardMeshes, false);
        if (cardHits.length > 0) {
          const cardId = cardHits[0].object.userData.cardId;
          if (cardId && this.callbacks.onCardTap) this.callbacks.onCardTap(cardId);
          return;
        }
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
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.fov = h > w * 1.1 ? 54 : 46;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h, false);
      this.updateCameraTargets();
      if (this.lastBoardCards && this.lastBoardCards.length > 0) {
        this.syncCardRack(this.lastBoardCards, this.lastEliminatedIds || []);
      }
    }

    escapeHtml(str) {
      return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    // ==================== MAIN ANIMATION LOOP ====================
    animate() {
      requestAnimationFrame(() => this.animate());
      const dt = Math.min(this.clock.getDelta(), 0.05);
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
        const baseLamp = this.lampOn ? 1.45 : 0.35;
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

      // 2. Home Preview Puppet + Hinged Jaw Animation
      if (this.homePuppetEntry && this.homePuppetEntry.root.visible) {
        const h = this.homePuppetEntry;
        h.headGroup.rotation.y = Math.sin(this.elapsed * 1.1) * 0.22;
        h.puppetBodyRoot.position.y = Math.sin(this.elapsed * 2.3) * 0.03;
        h.jawPivot.rotation.x = Math.max(0, Math.sin(this.elapsed * 2.5) - 0.65) * 0.55;
      }

      // Self Puppet animation when in 'self' (C key) camera mode
      if (this.selfPuppetEntry && this.selfPuppetEntry.root.visible) {
        const s = this.selfPuppetEntry;
        s.headGroup.rotation.y = Math.sin(this.elapsed * 1.3) * 0.18;
        s.puppetBodyRoot.position.y = Math.sin(this.elapsed * 2.5) * 0.03;
        s.balloonsGroup.position.y = 2.55 + Math.sin(this.elapsed * 2.2) * 0.08;
      }

      // 3. Animate Seated 3D Puppets (with Muppet Hinged Jaw!) & Project Labels
      let spotlightActive = false;
      const projVec = new THREE.Vector3();
      const w = window.innerWidth;
      const h = window.innerHeight;

      for (const [pid, entry] of this.puppetEntries.entries()) {
        const t = this.elapsed + entry.phaseOffset;
        const isTurn = this.lastPhase === 'playing' && this.activeTurnId === pid;

        // Swell-before-burst bounce
        if (entry.burstSwell > 0) {
          entry.burstSwell = Math.max(0, entry.burstSwell - dt);
          const sw = 1 + Math.sin((entry.burstSwell / 0.35) * Math.PI) * 0.38;
          entry.puppetBodyRoot.scale.setScalar(sw);
        } else {
          entry.puppetBodyRoot.scale.setScalar(1);
        }

        if (entry.exploded) {
          entry.headGroup.rotation.z = 0.35;
          entry.headGroup.rotation.x = -0.22;
          entry.jawPivot.rotation.x = 0.26;
          entry.puppetBodyRoot.position.y = -0.05;
        } else {
          const bounceAmp = isTurn ? 0.07 : 0.022;
          const bounceSpeed = isTurn ? 5.2 : 2.1;
          entry.puppetBodyRoot.position.y = Math.sin(t * bounceSpeed) * bounceAmp;

          let headYaw = Math.sin(t * 0.9) * 0.12;
          let headPitch = Math.sin(t * 1.5) * 0.04;
          let headRoll = Math.sin(t * 1.3) * 0.045;
          // Active speaker's Muppet jaw flaps playfully!
          let jawOpen = isTurn ? Math.max(0, Math.sin(t * 9.5)) * 0.24 : 0;

          if (entry.reactAnim) {
            const rt = this.elapsed - entry.reactAnim.start;
            if (rt > entry.reactAnim.duration) {
              entry.reactAnim = null;
            } else if (entry.reactAnim.type === 'yes') {
              headPitch = Math.sin(rt * 16) * 0.28;
              jawOpen = 0.25;
            } else if (entry.reactAnim.type === 'nope') {
              headYaw = Math.sin(rt * 16) * 0.36;
              jawOpen = 0.18;
            } else if (entry.reactAnim.type === 'haha' || entry.reactAnim.type === 'bravo') {
              entry.puppetBodyRoot.position.y = Math.abs(Math.sin(rt * 14)) * 0.12;
              jawOpen = Math.abs(Math.sin(rt * 16)) * 0.36;
            } else if (entry.reactAnim.type === 'what') {
              headRoll = 0.28 * Math.sin(rt * 6);
              jawOpen = 0.34;
            } else {
              headRoll = 0.22 * Math.sin(rt * 4);
              jawOpen = 0.12;
            }
          }

          entry.headGroup.rotation.set(headPitch, headYaw, headRoll);
          entry.jawPivot.rotation.x = jawOpen;
          entry.leftArm.rotation.x = isTurn ? Math.sin(t * 7.5) * 0.34 : Math.sin(t * 1.6) * 0.06;
          entry.rightArm.rotation.x = isTurn ? -Math.sin(t * 7.5) * 0.34 : -Math.sin(t * 1.6) * 0.06;
          entry.balloonsGroup.position.y = 2.55 + Math.sin(t * 2.2) * 0.08;
        }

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
            projVec.copy(entry.root.position).add(new THREE.Vector3(0, entry.foreheadCard.visible ? 3.42 : 2.95, 0));
            projVec.project(this.camera);
            if (projVec.z < 1 && projVec.x > -1.05 && projVec.x < 1.05 && projVec.y > -1 && projVec.y < 1) {
              const sx = (projVec.x * 0.5 + 0.5) * w;
              const sy = (-projVec.y * 0.5 + 0.5) * h;
              entry.labelEl.style.opacity = '1';
              entry.labelEl.style.transform = `translate(-50%, -100%) translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
            } else {
              entry.labelEl.style.opacity = '0';
            }
          }
        }
      }

      // Project Mochi Zzz tag
      if (this.mochiLabelEl) {
        const showMochiTag = this.cameraMode === 'table';
        if (!showMochiTag) {
          this.mochiLabelEl.style.opacity = '0';
        } else {
          projVec.copy(this.mochiGroup.position).add(new THREE.Vector3(0, 1.75, 0));
          projVec.project(this.camera);
          if (projVec.z < 1 && projVec.x > -0.95 && projVec.x < 0.95 && projVec.y > -0.85 && projVec.y < 0.85) {
            const sx = (projVec.x * 0.5 + 0.5) * w;
            const sy = (-projVec.y * 0.5 + 0.5) * h;
            this.mochiLabelEl.style.opacity = '0.9';
            this.mochiLabelEl.style.transform = `translate(-50%, -100%) translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
          } else {
            this.mochiLabelEl.style.opacity = '0';
          }
        }
      }

      if (this.turnSpotlight) {
        const targetInt = spotlightActive ? 1.7 : 0;
        this.turnSpotlight.intensity += (targetInt - this.turnSpotlight.intensity) * dt * 5;
      }

      // 4. Animate 24 Physical 3D Cards (smooth 180° in-place flip + hop, zero clipping!)
      for (let i = 0; i < this.cardTiles.length; i++) {
        const tile = this.cardTiles[i];
        tile.mesh.rotation.y += (tile.targetFlipY - tile.mesh.rotation.y) * Math.min(1, dt * 15);
        const flipProgress = Math.sin(Math.min(Math.PI, Math.abs(tile.mesh.rotation.y)));
        const targetY = tile.eliminated
          ? tile.baseY - 0.022
          : this.guessMode
          ? tile.baseY + 0.04 + Math.sin(this.elapsed * 5 + i * 0.35) * 0.015
          : tile.baseY;
        const hopY = targetY + flipProgress * 0.045;
        tile.pivot.position.y += (hopY - tile.pivot.position.y) * Math.min(1, dt * 12);
      }

      // 5. Update 3D Cotton Burst & Confetti Particles
      for (let i = this.fxParticles.length - 1; i >= 0; i--) {
        const p = this.fxParticles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.fxGroup.remove(p.mesh);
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
        desiredPos.x = Math.sin(this.elapsed * 0.35) * 0.85;
        desiredPos.y = 3.15 + Math.sin(this.elapsed * 0.5) * 0.07;
      } else if (this.cameraMode === 'table' || this.cameraMode === 'lobby' || this.cameraMode === 'self') {
        desiredLook.x += -Math.sin(this.panYawOffset) * 3.4;
        desiredLook.y += this.panPitchOffset * 1.4;
        desiredPos.x += Math.sin(this.panYawOffset) * 0.45;
      }

      if (this.zoomOffset !== 0) {
        const dir = desiredLook.clone().sub(desiredPos).normalize();
        desiredPos.addScaledVector(dir, -this.zoomOffset);
      }

      this.camera.position.lerp(desiredPos, Math.min(1, dt * 6.8));
      this.currentLook.lerp(desiredLook, Math.min(1, dt * 7.8));

      if (this.shakeTime > 0) {
        this.shakeTime -= dt;
        const s = this.shakeIntensity * (this.shakeTime / 0.6);
        this.camera.position.x += (Math.random() - 0.5) * s;
        this.camera.position.y += (Math.random() - 0.5) * s;
      }

      this.camera.lookAt(this.currentLook);
      this.renderer.render(this.scene, this.camera);
    }
  }

  return { Scene3D, AVATAR_SPECS };
})();
