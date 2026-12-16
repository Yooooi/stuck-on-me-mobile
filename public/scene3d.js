/**
 * Stuck On Me 3D — Three.js Cozy Country Cottage, 3D Felt Puppets & Physical Hinged 24-Card Rack
 */
window.StuckOnMe3D = (() => {
  'use strict';

  const AVATAR_SPECS = {
    bear:    { name: '小熊', main: 0xd48d53, ear: 0xb26d39, inner: 0xf4caa0, belly: 0xfae4c8, scarf: 0xc94f3d },
    bunny:   { name: '兔兔', main: 0xf6ede0, ear: 0xe3d2bc, inner: 0xf3aeb9, belly: 0xfffaf3, scarf: 0xe27d96 },
    cat:     { name: '橘猫', main: 0xf09b4e, ear: 0xd47d2f, inner: 0xffd2a8, belly: 0xfff0dc, scarf: 0x4f8c6c },
    fox:     { name: '狐狸', main: 0xde6638, ear: 0x4a2a1e, inner: 0xfad7bc, belly: 0xfff4e8, scarf: 0x3b6e8c },
    frog:    { name: '蛙蛙', main: 0x76b365, ear: 0x578f48, inner: 0xbbe1b0, belly: 0xe0f3d4, scarf: 0xe59d34 },
    shiba:   { name: '柴犬', main: 0xe3a854, ear: 0xbc8130, inner: 0xfbe2ba, belly: 0xfff6e5, scarf: 0xd44d3e },
    penguin: { name: '企鹅', main: 0x4f6d8c, ear: 0x364f69, inner: 0x9bb5d0, belly: 0xf5f9ff, scarf: 0xd95645 },
    sheep:   { name: '小羊', main: 0xf0e9de, ear: 0xc6b5a2, inner: 0xe7c6b6, belly: 0xfffdf9, scarf: 0x7e68ad }
  };

  // ==================== PROCEDURAL TEXTURES ====================
  function createWoodTexture(baseHex = '#8b5734', grainHex = '#663c20', planks = true) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle organic wood grain lines
    for (let i = 0; i < 160; i++) {
      ctx.strokeStyle = grainHex;
      ctx.globalAlpha = 0.08 + Math.random() * 0.14;
      ctx.lineWidth = 1 + Math.random() * 2.5;
      const y = Math.random() * 512;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(170, y + (Math.random() - 0.5) * 14, 340, y + (Math.random() - 0.5) * 14, 512, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    if (planks) {
      ctx.strokeStyle = 'rgba(42, 20, 8, 0.35)';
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

  function createFeltBumpTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);

    for (let i = 0; i < 4200; i++) {
      const v = 90 + Math.floor(Math.random() * 85);
      ctx.strokeStyle = `rgb(${v},${v},${v})`;
      ctx.lineWidth = 0.8 + Math.random() * 0.9;
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const a = Math.random() * Math.PI * 2;
      const len = 3 + Math.random() * 7;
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

  function createRugTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    const cx = 256, cy = 256;
    const rings = ['#8a4b32', '#c88c52', '#5d7a5b', '#e6cba0', '#9d563c', '#6e4730', '#d4a36a'];
    for (let r = 250; r > 0; r -= 18) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = rings[Math.floor(r / 18) % rings.length];
      ctx.fill();
      ctx.strokeStyle = 'rgba(40, 20, 10, 0.25)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createWindowSkyTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#121d38');
    grad.addColorStop(0.65, '#253963');
    grad.addColorStop(1, '#4b4c73');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Stars
    ctx.fillStyle = '#fff5d1';
    for (let i = 0; i < 42; i++) {
      ctx.globalAlpha = 0.4 + Math.random() * 0.6;
      ctx.beginPath();
      ctx.arc(Math.random() * 256, Math.random() * 190, 1 + Math.random() * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Warm crescent moon
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(185, 68, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1b2b4f';
    ctx.beginPath();
    ctx.arc(196, 62, 22, 0, Math.PI * 2);
    ctx.fill();

    // Distant pine hills silhouette
    ctx.fillStyle = '#172338';
    ctx.beginPath();
    ctx.moveTo(0, 256);
    ctx.lineTo(0, 210);
    ctx.quadraticCurveTo(64, 175, 128, 205);
    ctx.quadraticCurveTo(192, 170, 256, 200);
    ctx.lineTo(256, 256);
    ctx.closePath();
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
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
      // Flipped-down walnut felt back with faint crossed-out name so player can undo easily
      ctx.fillStyle = '#5a3a26';
      ctx.fillRect(0, 0, 320, 400);
      drawRoundedRect(ctx, 14, 14, 292, 372, 24);
      ctx.fillStyle = '#6c4730';
      ctx.fill();
      ctx.strokeStyle = 'rgba(235, 194, 143, 0.35)';
      ctx.lineWidth = 6;
      ctx.setLineDash([14, 10]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Big subtle X
      ctx.strokeStyle = 'rgba(232, 140, 110, 0.45)';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(95, 115);
      ctx.lineTo(225, 245);
      ctx.moveTo(225, 115);
      ctx.lineTo(95, 245);
      ctx.stroke();

      if (card) {
        ctx.fillStyle = 'rgba(244, 217, 185, 0.82)';
        ctx.font = 'bold 36px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(card.name, 160, 322);
      }
    } else if (isMystery) {
      ctx.fillStyle = '#e5a95c';
      ctx.fillRect(0, 0, 320, 400);
      drawRoundedRect(ctx, 12, 12, 296, 376, 26);
      ctx.fillStyle = '#fff9ec';
      ctx.fill();
      ctx.strokeStyle = '#d96b38';
      ctx.lineWidth = 10;
      ctx.setLineDash([18, 12]);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#d64c24';
      ctx.font = '900 185px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', 160, 178);

      ctx.fillStyle = '#4a2610';
      ctx.font = '900 38px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.fillText('猜猜我是谁', 160, 326);
    } else {
      // Crisp high-contrast cream card
      ctx.fillStyle = isGold ? '#ffbe2e' : '#c99756';
      ctx.fillRect(0, 0, 320, 400);

      drawRoundedRect(ctx, 12, 12, 296, 376, 24);
      ctx.fillStyle = isGold ? '#fff9e0' : '#fffdf7';
      ctx.fill();

      // Inner stitch border
      drawRoundedRect(ctx, 22, 22, 276, 356, 18);
      ctx.strokeStyle = isGold ? '#dc850b' : 'rgba(170, 114, 56, 0.65)';
      ctx.lineWidth = isGold ? 8 : 5;
      ctx.setLineDash([14, 9]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Soft warm circle behind emoji
      ctx.beginPath();
      ctx.arc(160, 152, 88, 0, Math.PI * 2);
      ctx.fillStyle = isGold ? 'rgba(255, 194, 54, 0.3)' : 'rgba(232, 188, 130, 0.26)';
      ctx.fill();

      // Emoji
      ctx.font = '130px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(card.emoji || '🃏', 160, 158);

      // Card Name Banner (high contrast dark espresso ink)
      const name = card.name || '';
      const fontSize = name.length <= 3 ? (isForehead ? 64 : 60) : name.length === 4 ? 50 : 40;
      ctx.fillStyle = '#221006';
      ctx.font = `900 ${fontSize}px "PingFang SC", "Microsoft YaHei", sans-serif`;
      ctx.fillText(name, 160, 314);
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

      // Materials & shared textures
      this.woodTex = createWoodTexture('#8a5634', '#5b3319', true);
      this.woodDarkTex = createWoodTexture('#5c361e', '#3a1f0f', true);
      this.tableTopTex = createWoodTexture('#9b633c', '#6c3e20', false);
      this.feltBump = createFeltBumpTexture();
      this.cardTexCache = new Map();

      // Core Three.js objects
      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x24140c);
      this.scene.fog = new THREE.FogExp2(0x28170e, 0.042);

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
      this.renderer.toneMappingExposure = 1.15;

      // Camera control state
      this.cameraMode = 'home'; // home | lobby | table | board
      this.cameraPosTarget = new THREE.Vector3(0, 3.3, 4.4);
      this.cameraLookTarget = new THREE.Vector3(0, 2.0, 0);
      this.currentLook = new THREE.Vector3(0, 2.0, 0);
      this.panYawOffset = 0;     // user horizontal look offset (-0.65 .. 0.65)
      this.panPitchOffset = 0;   // subtle vertical look offset
      this.shakeTime = 0;
      this.shakeIntensity = 0;

      // Pointer drag & tap detection
      this.raycaster = new THREE.Raycaster();
      this.pointerDown = false;
      this.pointerMoved = false;
      this.pointerStart = { x: 0, y: 0 };
      this.lastPointer = { x: 0, y: 0 };

      // Dynamic scene registries
      this.puppetsGroup = new THREE.Group();
      this.scene.add(this.puppetsGroup);
      this.puppetEntries = new Map(); // playerId -> { group, headGroup, leftArm, rightArm, ... }
      this.homePuppetEntry = null;

      this.rackGroup = new THREE.Group();
      this.scene.add(this.rackGroup);
      this.cardTiles = []; // { card, pivot, mesh, frontMat, backMat, targetRotX, eliminated, baseY }
      this.currentBoardCardsKey = '';
      this.guessMode = false;
      this.onlyShowAlive = false;

      // Particle pools
      this.fxParticles = [];
      this.fxGroup = new THREE.Group();
      this.scene.add(this.fxGroup);

      // Spotlight tracking active speaker
      this.turnSpotlight = null;
      this.turnSpotlightTarget = new THREE.Object3D();
      this.scene.add(this.turnSpotlightTarget);

      // Current room mirror
      this.lastPhase = 'home';
      this.activeTurnId = null;
      this.myPlayerId = null;

      this.buildLights();
      this.buildCottage();
      this.buildHomePreviewPuppet('bear');
      this.bindInput();
      this.handleResize();

      window.addEventListener('resize', () => this.handleResize());
      this.animate();
    }

    // ==================== LIGHTS & COZY COTTAGE ====================
    buildLights() {
      const hemi = new THREE.HemisphereLight(0xffe6c2, 0x5c3620, 0.78);
      this.scene.add(hemi);

      // Warm hanging lamp point light (casts shadows onto wooden table)
      const lampLight = new THREE.PointLight(0xffcb82, 1.55, 22, 1.4);
      lampLight.position.set(0, 4.4, 0);
      lampLight.castShadow = true;
      lampLight.shadow.mapSize.set(1024, 1024);
      lampLight.shadow.bias = -0.0008;
      this.scene.add(lampLight);
      this.lampLight = lampLight;

      // Soft front fill so your 24-card tabletop rack is always super legible!
      const frontFill = new THREE.DirectionalLight(0xffe9cc, 0.52);
      frontFill.position.set(0.5, 4.2, 4.5);
      this.scene.add(frontFill);

      // Cool moonlight rim from the back cottage window
      const moonRim = new THREE.DirectionalLight(0x88b4ef, 0.42);
      moonRim.position.set(0, 3.6, -6.5);
      this.scene.add(moonRim);

      // Active speaker spotlight
      this.turnSpotlight = new THREE.SpotLight(0xffd778, 0, 12, Math.PI / 5.5, 0.55, 1.2);
      this.turnSpotlight.position.set(0, 5.1, 0.3);
      this.turnSpotlight.target = this.turnSpotlightTarget;
      this.scene.add(this.turnSpotlight);
    }

    buildCottage() {
      const env = new THREE.Group();
      this.scene.add(env);

      // 1. Wooden Floorboards
      const floorTex = this.woodDarkTex.clone();
      floorTex.needsUpdate = true;
      floorTex.repeat.set(6, 6);
      const floor = new THREE.Mesh(
        new THREE.CircleGeometry(11, 32),
        new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.75, metalness: 0.05 })
      );
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      env.add(floor);

      // 2. Woven Country Rag Rug
      const rug = new THREE.Mesh(
        new THREE.CircleGeometry(4.6, 40),
        new THREE.MeshStandardMaterial({
          map: createRugTexture(),
          bumpMap: this.feltBump,
          bumpScale: 0.03,
          roughness: 0.95
        })
      );
      rug.rotation.x = -Math.PI / 2;
      rug.position.y = 0.015;
      rug.receiveShadow = true;
      env.add(rug);

      // 3. Cozy Octagonal Cottage Walls (Cream Plaster + Oak Wainscoting)
      const wallRadius = 8.4;
      const wallMat = new THREE.MeshStandardMaterial({ color: 0xe6cfa9, roughness: 0.92, side: THREE.BackSide });
      const upperWall = new THREE.Mesh(new THREE.CylinderGeometry(wallRadius, wallRadius, 7.2, 8, 1, true), wallMat);
      upperWall.position.y = 3.6;
      env.add(upperWall);

      const wainscotTex = this.woodTex.clone();
      wainscotTex.needsUpdate = true;
      wainscotTex.repeat.set(8, 1);
      const wainscot = new THREE.Mesh(
        new THREE.CylinderGeometry(wallRadius - 0.05, wallRadius - 0.05, 2.2, 8, 1, true),
        new THREE.MeshStandardMaterial({ map: wainscotTex, roughness: 0.7, side: THREE.BackSide })
      );
      wainscot.position.y = 1.1;
      env.add(wainscot);

      // Timber corner posts & ceiling beams
      const beamMat = new THREE.MeshStandardMaterial({ map: this.woodDarkTex, roughness: 0.75 });
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 7.2, 0.32), beamMat);
        post.position.set(Math.sin(angle) * (wallRadius - 0.15), 3.6, Math.cos(angle) * (wallRadius - 0.15));
        post.rotation.y = angle;
        env.add(post);
      }

      // 4. Starry Moonlit Window directly behind the table (-Z wall)
      const winGroup = new THREE.Group();
      winGroup.position.set(0, 3.65, -7.65);
      const skyPane = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 2.3),
        new THREE.MeshBasicMaterial({ map: createWindowSkyTexture() })
      );
      winGroup.add(skyPane);

      const frameMat = new THREE.MeshStandardMaterial({ map: this.woodDarkTex, roughness: 0.65 });
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.18, 0.2), frameMat);
      topBar.position.y = 1.18;
      const botBar = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.22, 0.28), frameMat);
      botBar.position.y = -1.18;
      const leftBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.4, 0.2), frameMat);
      leftBar.position.x = -1.64;
      const rightBar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.4, 0.2), frameMat);
      rightBar.position.x = 1.64;
      const midV = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.3, 0.12), frameMat);
      const midH = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.1, 0.12), frameMat);
      winGroup.add(topBar, botBar, leftBar, rightBar, midV, midH);

      // Cozy terracotta curtains flanking window
      const curtainMat = new THREE.MeshStandardMaterial({ color: 0xb9533d, bumpMap: this.feltBump, bumpScale: 0.02, roughness: 0.9 });
      [-1.85, 1.85].forEach((cx) => {
        const curtain = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 2.75, 10), curtainMat);
        curtain.position.set(cx, -0.02, 0.16);
        winGroup.add(curtain);
      });
      env.add(winGroup);

      // 5. Hanging Pendant Lamp over Table Center
      this.lampGroup = new THREE.Group();
      this.lampGroup.position.set(0, 6.05, -0.35);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.1, 8), new THREE.MeshStandardMaterial({ color: 0x2e1b10 }));
      cord.position.y = -1.05;
      const shade = new THREE.Mesh(
        new THREE.ConeGeometry(0.75, 0.52, 20, 1, true),
        new THREE.MeshStandardMaterial({
          color: 0xf4d39e,
          emissive: 0xffa845,
          emissiveIntensity: 0.45,
          roughness: 0.85,
          side: THREE.DoubleSide
        })
      );
      shade.position.y = -2.18;
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xfff2c9 })
      );
      bulb.position.y = -2.32;
      this.lampGroup.add(cord, shade, bulb);
      env.add(this.lampGroup);

      // 6. THE ROUND WOODEN TABLE
      const tableGroup = new THREE.Group();
      this.tableRadius = 2.45;
      this.tableTopY = 1.52;

      const tableMat = new THREE.MeshStandardMaterial({
        map: this.tableTopTex,
        roughness: 0.52,
        metalness: 0.05
      });
      const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(this.tableRadius, this.tableRadius - 0.06, 0.16, 40), tableMat);
      tableTop.position.y = this.tableTopY - 0.08;
      tableTop.castShadow = true;
      tableTop.receiveShadow = true;
      tableGroup.add(tableTop);

      // Decorative table rim trim
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(this.tableRadius - 0.02, 0.055, 10, 48),
        new THREE.MeshStandardMaterial({ map: this.woodDarkTex, roughness: 0.5 })
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.y = this.tableTopY - 0.04;
      tableGroup.add(rim);

      // Turned pedestal leg & 4 curved base feet
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 1.4, 16), beamMat);
      leg.position.y = 0.72;
      leg.castShadow = true;
      tableGroup.add(leg);

      for (let i = 0; i < 4; i++) {
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 1.15), beamMat);
        foot.position.y = 0.08;
        foot.rotation.y = (i * Math.PI) / 2;
        tableGroup.add(foot);
      }

      // Cozy Table Centerpiece: Felt doily + Stacked Card Deck + Brass Desk Bell + Cocoa Mug
      const coaster = new THREE.Mesh(
        new THREE.CylinderGeometry(0.68, 0.68, 0.02, 28),
        new THREE.MeshStandardMaterial({ color: 0xc8553d, bumpMap: this.feltBump, bumpScale: 0.02, roughness: 0.95 })
      );
      coaster.position.set(0, this.tableTopY + 0.01, -0.08);
      coaster.receiveShadow = true;
      tableGroup.add(coaster);

      // Stacked Draw Deck in center
      const deckStack = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.14, 0.48),
        new THREE.MeshStandardMaterial({ color: 0xf6ebd4, roughness: 0.8 })
      );
      deckStack.position.set(-0.18, this.tableTopY + 0.09, -0.14);
      deckStack.rotation.y = 0.28;
      deckStack.castShadow = true;
      tableGroup.add(deckStack);

      // Tiny Brass Bell
      const bellBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.16, 0.04, 16),
        new THREE.MeshStandardMaterial({ color: 0x3b2416, roughness: 0.5 })
      );
      bellBase.position.set(0.24, this.tableTopY + 0.04, -0.02);
      const bellDome = new THREE.Mesh(
        new THREE.SphereGeometry(0.125, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
        new THREE.MeshStandardMaterial({ color: 0xe6b44c, roughness: 0.25, metalness: 0.78 })
      );
      bellDome.position.set(0.24, this.tableTopY + 0.055, -0.02);
      bellDome.castShadow = true;
      const bellBtn = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 0.04, 10),
        new THREE.MeshStandardMaterial({ color: 0xffd773, roughness: 0.25, metalness: 0.8 })
      );
      bellBtn.position.set(0.24, this.tableTopY + 0.19, -0.02);
      tableGroup.add(bellBase, bellDome, bellBtn);

      env.add(tableGroup);

      // 7. Warm Drifting Dust Motes
      const moteCount = 55;
      const motePos = new Float32Array(moteCount * 3);
      for (let i = 0; i < moteCount; i++) {
        motePos[i * 3] = (Math.random() - 0.5) * 7.5;
        motePos[i * 3 + 1] = 1.4 + Math.random() * 4.2;
        motePos[i * 3 + 2] = (Math.random() - 0.5) * 7.5;
      }
      const moteGeo = new THREE.BufferGeometry();
      moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
      this.dustMotes = new THREE.Points(
        moteGeo,
        new THREE.PointsMaterial({ color: 0xffdf9e, size: 0.055, transparent: true, opacity: 0.5 })
      );
      env.add(this.dustMotes);
    }

    // ==================== 3D FELT PUPPET FACTORY ====================
    createChairMesh() {
      const chair = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({ map: this.woodDarkTex, roughness: 0.65 });
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.09, 0.76), mat);
      seat.position.y = 0.96;
      seat.castShadow = true;
      chair.add(seat);

      // Backrest posts & slats
      [-0.36, 0.36].forEach((x) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.25, 8), mat);
        post.position.set(x, 1.56, -0.34);
        chair.add(post);
      });
      [1.42, 1.78, 2.08].forEach((y) => {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.11, 0.05), mat);
        slat.position.set(0, y, -0.34);
        chair.add(slat);
      });
      return chair;
    }

    createPuppetEntry(avatarId, opts = {}) {
      const spec = AVATAR_SPECS[avatarId] || AVATAR_SPECS.bear;
      const root = new THREE.Group();
      const puppetBodyRoot = new THREE.Group();
      root.add(puppetBodyRoot);

      // Wooden chair behind puppet
      if (opts.withChair !== false) {
        const chair = this.createChairMesh();
        chair.position.z = -0.18;
        root.add(chair);
      }

      const mainMat = new THREE.MeshStandardMaterial({
        color: spec.main,
        bumpMap: this.feltBump,
        bumpScale: 0.025,
        roughness: 0.92
      });
      const earMat = new THREE.MeshStandardMaterial({
        color: spec.ear,
        bumpMap: this.feltBump,
        bumpScale: 0.022,
        roughness: 0.92
      });
      const innerMat = new THREE.MeshStandardMaterial({
        color: spec.inner,
        bumpMap: this.feltBump,
        bumpScale: 0.018,
        roughness: 0.94
      });
      const bellyMat = new THREE.MeshStandardMaterial({
        color: spec.belly,
        bumpMap: this.feltBump,
        bumpScale: 0.018,
        roughness: 0.94
      });
      const scarfMat = new THREE.MeshStandardMaterial({
        color: spec.scarf,
        bumpMap: this.feltBump,
        bumpScale: 0.02,
        roughness: 0.9
      });
      const buttonEyeMat = new THREE.MeshStandardMaterial({ color: 0x1e120c, roughness: 0.22, metalness: 0.15 });
      const blushMat = new THREE.MeshStandardMaterial({ color: 0xeb7f76, roughness: 0.95, transparent: true, opacity: 0.65 });

      // Torso (plush felt puppet body sitting on chair)
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.39, 0.78, 16), mainMat);
      torso.position.y = 1.44;
      torso.castShadow = true;
      puppetBodyRoot.add(torso);

      // Belly patch
      const bellyPatch = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), bellyMat);
      bellyPatch.scale.set(0.9, 1.15, 0.5);
      bellyPatch.position.set(0, 1.42, 0.24);
      puppetBodyRoot.add(bellyPatch);

      // Cute knitted felt scarf / collar
      const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.075, 10, 20), scarfMat);
      scarf.rotation.x = Math.PI / 2;
      scarf.position.y = 1.81;
      puppetBodyRoot.add(scarf);

      // Left & Right Plush Arms / Paws resting toward the table
      const leftArm = new THREE.Group();
      leftArm.position.set(-0.34, 1.66, 0.06);
      const lLimb = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.42, 10), mainMat);
      lLimb.rotation.x = Math.PI / 2.3;
      lLimb.rotation.z = 0.22;
      lLimb.position.set(-0.04, -0.05, 0.2);
      const lPaw = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), mainMat);
      lPaw.position.set(-0.08, -0.08, 0.4);
      leftArm.add(lLimb, lPaw);

      const rightArm = new THREE.Group();
      rightArm.position.set(0.34, 1.66, 0.06);
      const rLimb = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.42, 10), mainMat);
      rLimb.rotation.x = Math.PI / 2.3;
      rLimb.rotation.z = -0.22;
      rLimb.position.set(0.04, -0.05, 0.2);
      const rPaw = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), mainMat);
      rPaw.position.set(0.08, -0.08, 0.4);
      rightArm.add(rLimb, rPaw);
      puppetBodyRoot.add(leftArm, rightArm);

      // HEAD GROUP
      const headGroup = new THREE.Group();
      headGroup.position.set(0, 2.22, 0.04);
      puppetBodyRoot.add(headGroup);

      const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 18), mainMat);
      headSphere.scale.set(1.06, 0.96, 0.98);
      headSphere.castShadow = true;
      headGroup.add(headSphere);

      // Species-specific Ears / Sculpting
      if (avatarId === 'bunny') {
        const lEar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.56, 12), mainMat);
        lEar.position.set(-0.19, 0.56, -0.02);
        lEar.rotation.z = 0.14;
        const lInner = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.42, 10), innerMat);
        lInner.position.set(-0.19, 0.55, 0.04);
        lInner.rotation.z = 0.14;

        // Cute floppy right ear!
        const rEar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.54, 12), mainMat);
        rEar.position.set(0.24, 0.48, 0.05);
        rEar.rotation.z = -0.58;
        rEar.rotation.x = 0.25;
        headGroup.add(lEar, lInner, rEar);
      } else if (avatarId === 'cat' || avatarId === 'fox' || avatarId === 'shiba') {
        [-1, 1].forEach((side) => {
          const ear = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 4), avatarId === 'fox' ? earMat : mainMat);
          ear.position.set(side * 0.28, 0.42, -0.02);
          ear.rotation.z = -side * 0.32;
          ear.rotation.y = Math.PI / 4;
          const inEar = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 4), innerMat);
          inEar.position.set(side * 0.27, 0.39, 0.05);
          inEar.rotation.z = -side * 0.32;
          inEar.rotation.y = Math.PI / 4;
          headGroup.add(ear, inEar);
        });
      } else if (avatarId === 'frog') {
        [-1, 1].forEach((side) => {
          const dome = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), mainMat);
          dome.position.set(side * 0.24, 0.34, 0.08);
          headGroup.add(dome);
        });
      } else if (avatarId === 'sheep') {
        // Fluffy wool cloud on top of head
        const woolOffsets = [
          [-0.22, 0.36, 0.05], [0, 0.41, 0.08], [0.22, 0.36, 0.05],
          [-0.14, 0.38, -0.14], [0.14, 0.38, -0.14]
        ];
        woolOffsets.forEach(([x, y, z]) => {
          const puff = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), mainMat);
          puff.position.set(x, y, z);
          headGroup.add(puff);
        });
        [-1, 1].forEach((side) => {
          const ear = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), earMat);
          ear.scale.set(1.3, 0.7, 0.6);
          ear.position.set(side * 0.44, 0.06, -0.02);
          headGroup.add(ear);
        });
      } else if (avatarId === 'penguin') {
        // Flipper accent already on body; cute head tuft
        const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 6), earMat);
        tuft.position.set(0, 0.44, 0);
        headGroup.add(tuft);
      } else {
        // Bear rounded felt ears
        [-1, 1].forEach((side) => {
          const ear = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), earMat);
          ear.position.set(side * 0.33, 0.34, -0.02);
          const inEar = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), innerMat);
          inEar.position.set(side * 0.33, 0.34, 0.07);
          headGroup.add(ear, inEar);
        });
      }

      // Muzzle / Beak
      if (avatarId === 'penguin') {
        const beak = new THREE.Mesh(
          new THREE.ConeGeometry(0.095, 0.2, 8),
          new THREE.MeshStandardMaterial({ color: 0xf0972e, roughness: 0.45 })
        );
        beak.rotation.x = Math.PI / 2;
        beak.position.set(0, -0.04, 0.44);
        headGroup.add(beak);
      } else {
        const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), bellyMat);
        muzzle.scale.set(1.18, 0.85, 0.85);
        muzzle.position.set(0, -0.09, 0.33);
        headGroup.add(muzzle);

        const nose = new THREE.Mesh(
          new THREE.SphereGeometry(0.065, 10, 10),
          new THREE.MeshStandardMaterial({ color: 0x3b2013, roughness: 0.35 })
        );
        nose.scale.set(1.2, 0.85, 0.8);
        nose.position.set(0, -0.03, 0.47);
        headGroup.add(nose);
      }

      // Button Eyes (Normal)
      const normalEyes = new THREE.Group();
      const eyeY = avatarId === 'frog' ? 0.35 : 0.05;
      const eyeX = avatarId === 'frog' ? 0.24 : 0.17;
      const eyeZ = avatarId === 'frog' ? 0.21 : 0.38;
      [-1, 1].forEach((side) => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), buttonEyeMat);
        eye.position.set(side * eyeX, eyeY, eyeZ);
        const glint = new THREE.Mesh(
          new THREE.SphereGeometry(0.02, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xffffff })
        );
        glint.position.set(side * eyeX - 0.02, eyeY + 0.02, eyeZ + 0.05);
        normalEyes.add(eye, glint);
      });
      headGroup.add(normalEyes);

      // X_X Eyes (Exploded state)
      const explodedEyes = new THREE.Group();
      explodedEyes.visible = false;
      const xMat = new THREE.MeshBasicMaterial({ color: 0x1c0f0a });
      [-1, 1].forEach((side) => {
        const bar1 = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.032, 0.02), xMat);
        bar1.position.set(side * eyeX, eyeY, eyeZ + 0.03);
        bar1.rotation.z = Math.PI / 4;
        const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.032, 0.02), xMat);
        bar2.position.set(side * eyeX, eyeY, eyeZ + 0.03);
        bar2.rotation.z = -Math.PI / 4;
        explodedEyes.add(bar1, bar2);
      });
      headGroup.add(explodedEyes);

      // Rosy Cheeks
      [-1, 1].forEach((side) => {
        const blush = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), blushMat);
        blush.scale.set(1.2, 0.72, 0.35);
        blush.position.set(side * 0.28, -0.06, 0.33);
        headGroup.add(blush);
      });

      // Elastic Headband wrapping cleanly around puppet forehead (recessed slightly so it never clips the card)
      const headband = new THREE.Mesh(
        new THREE.TorusGeometry(0.405, 0.024, 8, 28),
        new THREE.MeshStandardMaterial({ color: 0x6b3f24, roughness: 0.85 })
      );
      headband.rotation.x = Math.PI / 2 - 0.14;
      headband.position.set(0, 0.21, -0.01);
      headGroup.add(headband);

      // 3D FOREHEAD CARD STUCK CLEANLY IN FRONT OF THE HEADBAND!
      const fhTex = this.getCardTex('__mystery__', null, { isMystery: true });
      const foreheadMat = new THREE.MeshStandardMaterial({
        map: fhTex,
        emissiveMap: fhTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.22,
        roughness: 0.65
      });
      const foreheadCard = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.68, 0.026), [
        new THREE.MeshStandardMaterial({ color: 0xd9b37c }),
        new THREE.MeshStandardMaterial({ color: 0xd9b37c }),
        new THREE.MeshStandardMaterial({ color: 0xd9b37c }),
        new THREE.MeshStandardMaterial({ color: 0xd9b37c }),
        foreheadMat,
        new THREE.MeshStandardMaterial({ color: 0xe6cda0 })
      ]);
      // Placed cleanly ahead of headband radius (z = 0.48) and balanced so puppet ears stay adorably visible!
      foreheadCard.position.set(0, 0.49, 0.48);
      foreheadCard.rotation.x = -0.08;
      foreheadCard.rotation.z = (Math.random() - 0.5) * 0.06;
      foreheadCard.castShadow = true;
      foreheadCard.visible = Boolean(opts.showMysteryCard);
      headGroup.add(foreheadCard);

      // Golden Victory Crown (shown on round winner)
      const crown = new THREE.Group();
      crown.visible = false;
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xffca3a, roughness: 0.22, metalness: 0.8 });
      const crownBand = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.16, 12), goldMat);
      crown.add(crownBand);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.15, 4), goldMat);
        tip.position.set(Math.sin(a) * 0.2, 0.14, Math.cos(a) * 0.2);
        crown.add(tip);
      }
      crown.position.set(0, 0.56, -0.05);
      headGroup.add(crown);

      return {
        root,
        puppetBodyRoot,
        headGroup,
        leftArm,
        rightArm,
        foreheadCard,
        foreheadMat,
        normalEyes,
        explodedEyes,
        crown,
        materials: { mainMat, earMat, innerMat, bellyMat },
        originalColors: { main: spec.main, ear: spec.ear, inner: spec.inner, belly: spec.belly },
        avatarId,
        exploded: false,
        phaseOffset: Math.random() * Math.PI * 2,
        reactAnim: null,
        cardKey: '__mystery__'
      };
    }

    getCardTex(key, card, opts) {
      if (this.cardTexCache.has(key)) {
        return this.cardTexCache.get(key);
      }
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
        entry.materials.mainMat.color.setHex(0x4e4744);
        entry.materials.earMat.color.setHex(0x3a3432);
        entry.materials.innerMat.color.setHex(0x69615e);
        entry.materials.bellyMat.color.setHex(0x6e6663);
      } else {
        entry.materials.mainMat.color.setHex(entry.originalColors.main);
        entry.materials.earMat.color.setHex(entry.originalColors.ear);
        entry.materials.innerMat.color.setHex(entry.originalColors.inner);
        entry.materials.bellyMat.color.setHex(entry.originalColors.belly);
      }
    }

    // ==================== HOME SCREEN PREVIEW PUPPET ====================
    buildHomePreviewPuppet(avatarId) {
      if (this.homePuppetEntry) {
        this.scene.remove(this.homePuppetEntry.root);
      }
      const entry = this.createPuppetEntry(avatarId, { withChair: true, showMysteryCard: true });
      entry.root.position.set(0, 0, -this.tableRadius - 0.35);
      entry.root.rotation.y = 0;
      this.scene.add(entry.root);
      this.homePuppetEntry = entry;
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
        if (this.homePuppetEntry) this.homePuppetEntry.root.visible = true;
        this.setCameraMode('home');
        return;
      }

      if (this.homePuppetEntry) this.homePuppetEntry.root.visible = false;

      // In Lobby: show ALL human players around the opposite arc so everyone sees themselves join!
      // In Playing / Finished: show OTHER players seated across the round table from YOU!
      let seatedPlayers;
      if (room.phase === 'lobby') {
        seatedPlayers = room.players.filter((p) => !p.isBot);
      } else {
        seatedPlayers = room.players.filter((p) => p.id !== myPlayerId);
      }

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

      seatedPlayers.forEach((p, idx) => {
        let entry = this.puppetEntries.get(p.id);
        if (!entry || entry.avatarId !== p.avatar) {
          if (entry) {
            this.puppetsGroup.remove(entry.root);
            if (entry.labelEl) entry.labelEl.remove();
          }
          entry = this.createPuppetEntry(p.avatar, { withChair: true, showMysteryCard: false });
          entry.playerId = p.id;
          entry.root.userData.playerId = p.id;
          entry.root.traverse((obj) => {
            obj.userData.playerId = p.id;
          });
          this.puppetsGroup.add(entry.root);

          // Floating 2D projected nameplate & reaction anchor
          const labelEl = document.createElement('div');
          labelEl.className = 'p3d-label';
          labelEl.dataset.pid = p.id;
          this.overlayContainer.appendChild(labelEl);
          entry.labelEl = labelEl;
          this.puppetEntries.set(p.id, entry);
        }

        // Arrange puppets gracefully along the opposite arc facing YOU (you sit at +Z)
        let angle;
        if (count === 1) {
          angle = Math.PI; // directly across at -Z
        } else {
          const maxSpread = Math.min(Math.PI * 1.18, 0.62 * (count - 1));
          const t = idx / (count - 1) - 0.5;
          angle = Math.PI + t * maxSpread;
        }

        const x = Math.sin(angle) * seatRadius;
        const z = Math.cos(angle) * seatRadius;
        entry.root.position.set(x, 0, z);
        entry.root.lookAt(0, 0, 0.25);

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
          } else {
            if (entry.cardKey !== '__mystery__') {
              entry.cardKey = '__mystery__';
              const t = this.getCardTex('__mystery__', null, { isMystery: true });
              entry.foreheadMat.map = t;
              entry.foreheadMat.emissiveMap = t;
              entry.foreheadMat.needsUpdate = true;
            }
          }
        } else {
          entry.foreheadCard.visible = false;
        }

        // Exploded & Crown visual states
        this.setPuppetExplodedVisual(entry, Boolean(p.exploded));
        entry.crown.visible = room.phase === 'finished' && room.winnerId === p.id;

        // Update projected nameplate content
        const isTurn = room.phase === 'playing' && room.currentTurnId === p.id;
        const isMe = p.id === myPlayerId;
        const hearts = p.maxLives > 1 && !p.exploded && room.phase === 'playing' ? '❤️'.repeat(p.lives) + ' ' : '';
        const statusStr = room.phase === 'lobby'
          ? (p.isHost ? '👑 房主' : '已入座')
          : p.exploded
          ? '💥 爆掉了'
          : p.isBot
          ? '🤖 练习玩偶'
          : `${hearts}剩 ${24 - (p.eliminatedCount || 0)} 张`;

        entry.labelEl.classList.toggle('is-turn', isTurn);
        entry.labelEl.classList.toggle('is-exploded', Boolean(p.exploded));
        entry.labelEl.innerHTML = `
          ${isTurn ? '<div class="p3d-turn-pill">🎤 提问中</div>' : ''}
          <div class="p3d-name">${this.escapeHtml(p.name)}${isMe ? ' (你)' : ''}</div>
          <div class="p3d-sub">${statusStr}</div>
        `;
      });

      // Sync 3D Physical 24-Card Rack on the table right in front of you!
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

    // ==================== 3D PHYSICAL 24-CARD FLIP RACK ====================
    clearCardRack() {
      while (this.rackGroup.children.length > 0) {
        this.rackGroup.remove(this.rackGroup.children[0]);
      }
      this.cardTiles = [];
      this.currentBoardCardsKey = '';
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

    isPortrait() {
      return window.innerHeight > window.innerWidth * 1.05;
    }

    buildCardRack(boardCards) {
      this.clearCardRack();
      if (!boardCards || boardCards.length === 0) return;

      const portrait = this.isPortrait();
      const cols = portrait ? 4 : 6;
      const rows = Math.ceil(boardCards.length / cols);

      const cardW = portrait ? 0.22 : 0.25;
      const cardH = portrait ? 0.265 : 0.30;
      const gapX = portrait ? 0.036 : 0.042;
      const gapZ = portrait ? 0.30 : 0.32;
      const rowStepY = 0.025;

      const rackW = cols * cardW + (cols - 1) * gapX + 0.16;
      const rackD = (rows - 1) * gapZ + 0.34;

      // Wooden tabletop board base sitting cleanly on the front of the round table
      this.rackGroup.position.set(0, this.tableTopY + 0.015, portrait ? 1.24 : 1.32);

      const trayMat = new THREE.MeshStandardMaterial({ map: this.woodDarkTex, roughness: 0.6 });
      const tray = new THREE.Mesh(new THREE.BoxGeometry(rackW, 0.045, rackD), trayMat);
      tray.position.y = 0.022;
      tray.receiveShadow = true;
      tray.castShadow = true;
      this.rackGroup.add(tray);

      // Slotted wooden rails for each row
      const railMat = new THREE.MeshStandardMaterial({ map: this.woodTex, roughness: 0.55 });
      for (let r = 0; r < rows; r++) {
        const z = (r - (rows - 1) / 2) * gapZ;
        const elev = (rows - 1 - r) * rowStepY;
        const railH = 0.032 + elev;
        const rail = new THREE.Mesh(new THREE.BoxGeometry(rackW - 0.08, railH, 0.05), railMat);
        rail.position.set(0, 0.04 + railH / 2, z + 0.01);
        rail.receiveShadow = true;
        this.rackGroup.add(rail);
      }

      const sideEdgeMat = new THREE.MeshStandardMaterial({ color: 0xdcb47a, roughness: 0.7 });
      const cardGeo = new THREE.BoxGeometry(cardW, cardH, 0.015);

      boardCards.forEach((card, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const x = (col - (cols - 1) / 2) * (cardW + gapX);
        const z = (row - (rows - 1) / 2) * gapZ;
        const elev = (rows - 1 - row) * rowStepY;
        const baseY = 0.072 + elev;

        // Hinge pivot at bottom edge of card!
        const pivot = new THREE.Group();
        pivot.position.set(x, baseY, z);

        const fTex = this.getCardTex(`front_${card.id}`, card, {});
        const frontMat = new THREE.MeshStandardMaterial({
          map: fTex,
          emissiveMap: fTex,
          emissive: new THREE.Color(0xffffff),
          emissiveIntensity: 0.24,
          roughness: 0.6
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

        // Upright tilted back at -1.02 rad so all 24 cards face squarely up at the steep overhead Board camera with ZERO row occlusion!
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
        // Flip cleanly 180 deg in-place around local Y (zero clipping into neighbor rows!)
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

    // ==================== CAMERA MODES ====================
    setCameraMode(mode) {
      this.cameraMode = mode;
      this.panYawOffset = 0;
      this.panPitchOffset = 0;
      this.updateCameraTargets();
    }

    updateCameraTargets() {
      const portrait = this.isPortrait();
      if (this.cameraMode === 'home') {
        this.cameraPosTarget.set(0, 3.25, portrait ? 3.55 : 3.0);
        this.cameraLookTarget.set(0, 2.15, -2.25);
      } else if (this.cameraMode === 'lobby') {
        // Framed high enough that seated puppets & round table shine right above the bottom drawer!
        this.cameraPosTarget.set(0, portrait ? 3.65 : 3.45, portrait ? 4.45 : 3.75);
        this.cameraLookTarget.set(0, portrait ? 1.45 : 1.85, -1.85);
      } else if (this.cameraMode === 'board') {
        // Steep overhead framing so ALL 4 columns & ALL 6 rows fit with generous margin & ZERO occlusion!
        this.cameraPosTarget.set(0, portrait ? 4.45 : 3.55, portrait ? 1.92 : 1.96);
        this.cameraLookTarget.set(0, this.tableTopY + 0.12, portrait ? 1.24 : 1.32);
      } else {
        // 'table' — Authentic first-person seated perspective around the round table!
        this.cameraPosTarget.set(0, portrait ? 3.2 : 2.98, portrait ? 3.55 : 3.1);
        this.cameraLookTarget.set(0, 2.35, -1.85);
      }
    }

    focusPlayer(playerId) {
      const entry = this.puppetEntries.get(playerId);
      if (!entry) return;
      const dx = entry.root.position.x;
      this.panYawOffset = THREE.MathUtils.clamp(-dx * 0.24, -0.7, 0.7);
    }

    // ==================== 3D FX: REACTIONS, EXPLOSIONS & CONFETTI ====================
    triggerReaction(playerId, reaction, text) {
      const entry = this.puppetEntries.get(playerId);
      if (!entry) return;
      entry.reactAnim = { type: reaction, start: this.elapsed, duration: 1.4 };

      // Floating speech bubble anchored above puppet's 3D head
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

    triggerExplosion(playerId) {
      this.shakeTime = 0.55;
      this.shakeIntensity = 0.16;

      let origin = new THREE.Vector3(0, 2.2, 1.4);
      const entry = this.puppetEntries.get(playerId);
      if (entry) {
        origin = entry.root.position.clone().add(new THREE.Vector3(0, 2.2, 0));
        this.setPuppetExplodedVisual(entry, true);
        this.focusPlayer(playerId);
      }

      const feltColors = [0xe85d3f, 0xffca4b, 0xfdf5e6, 0x554945, 0xd88c52, 0xff8c42];
      // 1. Bursting 3D felt scraps & cotton stuffing puffs
      for (let i = 0; i < 54; i++) {
        const isSmoke = i < 16;
        const geo = isSmoke
          ? new THREE.SphereGeometry(0.14 + Math.random() * 0.16, 8, 8)
          : new THREE.BoxGeometry(0.11 + Math.random() * 0.08, 0.11 + Math.random() * 0.08, 0.025);
        const mat = new THREE.MeshStandardMaterial({
          color: isSmoke ? (i % 2 === 0 ? 0x4b4542 : 0xd9d2cc) : feltColors[i % feltColors.length],
          roughness: 0.9,
          transparent: true,
          opacity: 1
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.copy(origin);
        this.fxGroup.add(mesh);

        const speed = isSmoke ? 1.2 + Math.random() * 1.8 : 2.5 + Math.random() * 3.8;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 0.65;
        this.fxParticles.push({
          mesh,
          vel: new THREE.Vector3(
            Math.cos(theta) * Math.sin(phi) * speed,
            Math.cos(phi) * speed + (isSmoke ? 1.8 : 2.2),
            Math.sin(theta) * Math.sin(phi) * speed
          ),
          rotVel: new THREE.Vector3(Math.random() * 8, Math.random() * 8, Math.random() * 8),
          gravity: isSmoke ? -1.4 : 9.2,
          life: 0,
          maxLife: isSmoke ? 1.7 + Math.random() * 0.6 : 2.0 + Math.random() * 0.8,
          isSmoke
        });
      }
    }

    triggerVictoryConfetti() {
      const colors = [0xffca3a, 0xee7647, 0x5da97d, 0xe57b99, 0x6ca6df, 0xfff5e4];
      for (let i = 0; i < 72; i++) {
        const mesh = new THREE.Mesh(
          new THREE.PlaneGeometry(0.11, 0.16),
          new THREE.MeshBasicMaterial({ color: colors[i % colors.length], side: THREE.DoubleSide, transparent: true })
        );
        mesh.position.set((Math.random() - 0.5) * 4.5, 4.6 + Math.random() * 1.5, (Math.random() - 0.5) * 3.5);
        this.fxGroup.add(mesh);
        this.fxParticles.push({
          mesh,
          vel: new THREE.Vector3((Math.random() - 0.5) * 0.8, -(1.1 + Math.random() * 1.2), (Math.random() - 0.5) * 0.8),
          rotVel: new THREE.Vector3(Math.random() * 6, Math.random() * 6, Math.random() * 6),
          gravity: 0.4,
          life: 0,
          maxLife: 3.2 + Math.random() * 1.2,
          isSmoke: false
        });
      }
    }

    // ==================== INPUT & RAYCASTING ====================
    bindInput() {
      const onDown = (x, y) => {
        this.pointerDown = true;
        this.pointerMoved = false;
        this.pointerStart = { x, y };
        this.lastPointer = { x, y };
      };

      const onMove = (x, y) => {
        if (!this.pointerDown) return;
        const dx = x - this.lastPointer.x;
        const dy = y - this.lastPointer.y;
        this.lastPointer = { x, y };

        if (Math.hypot(x - this.pointerStart.x, y - this.pointerStart.y) > 8) {
          this.pointerMoved = true;
        }

        if (this.cameraMode === 'table' || this.cameraMode === 'lobby') {
          this.panYawOffset = THREE.MathUtils.clamp(this.panYawOffset + dx * 0.0042, -0.82, 0.82);
          this.panPitchOffset = THREE.MathUtils.clamp(this.panPitchOffset + dy * 0.0022, -0.25, 0.25);
        }
      };

      const onUp = (x, y) => {
        if (!this.pointerDown) return;
        this.pointerDown = false;
        if (!this.pointerMoved) {
          this.handleTap(x, y);
        }
      };

      this.canvas.addEventListener('pointerdown', (e) => onDown(e.clientX, e.clientY));
      window.addEventListener('pointermove', (e) => onMove(e.clientX, e.clientY));
      window.addEventListener('pointerup', (e) => onUp(e.clientX, e.clientY));
    }

    handleTap(clientX, clientY) {
      if (this.lastPhase !== 'playing' && this.lastPhase !== 'finished') return;

      const rect = this.canvas.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      this.raycaster.setFromCamera(ndc, this.camera);

      // 1. Check 3D Card Rack first
      const cardMeshes = this.cardTiles.filter((t) => t.pivot.visible).map((t) => t.mesh);
      const cardHits = this.raycaster.intersectObjects(cardMeshes, false);
      if (cardHits.length > 0) {
        const cardId = cardHits[0].object.userData.cardId;
        if (cardId && this.callbacks.onCardTap) {
          // If user tapped a card while zoomed out in table view, either flip directly or zoom in!
          this.callbacks.onCardTap(cardId);
        }
        return;
      }

      // 2. Check 3D Puppets & Forehead Cards
      const puppetHits = this.raycaster.intersectObjects(this.puppetsGroup.children, true);
      if (puppetHits.length > 0) {
        const pid = puppetHits[0].object.userData.playerId;
        if (pid) {
          this.focusPlayer(pid);
          if (this.callbacks.onPuppetTap) {
            this.callbacks.onPuppetTap(pid);
          }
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

    // ==================== ANIMATION LOOP ====================
    animate() {
      requestAnimationFrame(() => this.animate());
      const dt = Math.min(this.clock.getDelta(), 0.05);
      this.elapsed += dt;

      // 1. Cozy Lamp gentle sway & warm candlelight flicker
      if (this.lampGroup) {
        this.lampGroup.rotation.z = Math.sin(this.elapsed * 0.8) * 0.025;
        this.lampGroup.rotation.x = Math.cos(this.elapsed * 0.65) * 0.018;
      }
      if (this.lampLight) {
        this.lampLight.intensity = 1.52 + Math.sin(this.elapsed * 3.1) * 0.05;
      }
      if (this.dustMotes) {
        this.dustMotes.rotation.y = this.elapsed * 0.025;
      }

      // 2. Home Preview Puppet gentle charm animation
      if (this.homePuppetEntry && this.homePuppetEntry.root.visible) {
        const h = this.homePuppetEntry;
        h.headGroup.rotation.y = Math.sin(this.elapsed * 1.2) * 0.22;
        h.headGroup.rotation.z = Math.sin(this.elapsed * 1.8) * 0.06;
        h.puppetBodyRoot.position.y = Math.sin(this.elapsed * 2.4) * 0.03;
        h.leftArm.rotation.x = Math.sin(this.elapsed * 2.6) * 0.14;
        h.rightArm.rotation.x = -Math.sin(this.elapsed * 2.6) * 0.14;
      }

      // 3. Animate Seated 3D Puppets & Project 2D Nameplates
      let spotlightActive = false;
      const projVec = new THREE.Vector3();
      const w = window.innerWidth;
      const h = window.innerHeight;

      for (const [pid, entry] of this.puppetEntries.entries()) {
        const t = this.elapsed + entry.phaseOffset;
        const isTurn = this.lastPhase === 'playing' && this.activeTurnId === pid;

        if (entry.exploded) {
          entry.headGroup.rotation.z = 0.34;
          entry.headGroup.rotation.x = -0.22;
          entry.puppetBodyRoot.position.y = -0.05;
        } else {
          // Lively idle breathing + excited bounce on speaker's turn!
          const bounceAmp = isTurn ? 0.075 : 0.022;
          const bounceSpeed = isTurn ? 5.2 : 2.1;
          entry.puppetBodyRoot.position.y = Math.sin(t * bounceSpeed) * bounceAmp;

          let headYaw = Math.sin(t * 0.9) * 0.12;
          let headPitch = Math.sin(t * 1.5) * 0.04;
          let headRoll = Math.sin(t * 1.3) * 0.045;

          // Reaction gesture override
          if (entry.reactAnim) {
            const rt = this.elapsed - entry.reactAnim.start;
            if (rt > entry.reactAnim.duration) {
              entry.reactAnim = null;
            } else if (entry.reactAnim.type === 'yes') {
              headPitch = Math.sin(rt * 16) * 0.28;
            } else if (entry.reactAnim.type === 'no') {
              headYaw = Math.sin(rt * 16) * 0.36;
            } else if (entry.reactAnim.type === 'maybe') {
              headRoll = 0.26 * Math.sin(rt * 4);
            } else if (entry.reactAnim.type === 'laugh') {
              entry.puppetBodyRoot.position.y = Math.abs(Math.sin(rt * 14)) * 0.12;
            }
          }

          entry.headGroup.rotation.set(headPitch, headYaw, headRoll);
          entry.leftArm.rotation.x = isTurn ? Math.sin(t * 7.5) * 0.35 : Math.sin(t * 1.6) * 0.06;
          entry.rightArm.rotation.x = isTurn ? -Math.sin(t * 7.5) * 0.35 : -Math.sin(t * 1.6) * 0.06;
        }

        if (isTurn) {
          spotlightActive = true;
          this.turnSpotlightTarget.position.lerp(
            entry.root.position.clone().add(new THREE.Vector3(0, 2.2, 0)),
            dt * 6
          );
        }

        // Project 3D position above puppet's forehead card onto 2D screen for nameplate
        if (entry.labelEl) {
          const showLabels = this.cameraMode === 'table' || this.cameraMode === 'lobby';
          if (!showLabels) {
            entry.labelEl.style.opacity = '0';
            entry.labelEl.style.pointerEvents = 'none';
          } else {
            projVec.copy(entry.root.position).add(new THREE.Vector3(0, entry.foreheadCard.visible ? 3.45 : 2.95, 0));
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

      if (this.turnSpotlight) {
        const targetInt = spotlightActive ? 1.65 : 0;
        this.turnSpotlight.intensity += (targetInt - this.turnSpotlight.intensity) * dt * 5;
      }

      // 4. Animate 24 Physical 3D Flipping Cards on Tabletop Rack (smooth in-place 180° flip + hop!)
      for (let i = 0; i < this.cardTiles.length; i++) {
        const tile = this.cardTiles[i];
        tile.mesh.rotation.y += (tile.targetFlipY - tile.mesh.rotation.y) * Math.min(1, dt * 14);
        const flipProgress = Math.sin(Math.min(Math.PI, Math.abs(tile.mesh.rotation.y)));
        const targetY = tile.eliminated
          ? tile.baseY - 0.022
          : this.guessMode
          ? tile.baseY + 0.04 + Math.sin(this.elapsed * 5 + i * 0.35) * 0.015
          : tile.baseY;
        const hopY = targetY + flipProgress * 0.045;
        tile.pivot.position.y += (hopY - tile.pivot.position.y) * Math.min(1, dt * 12);
      }

      // 5. Update 3D Explosion & Confetti Particles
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

        // Bounce felt scraps off the wooden round table surface!
        if (!p.isSmoke && p.mesh.position.y < this.tableTopY + 0.04) {
          p.mesh.position.y = this.tableTopY + 0.04;
          p.vel.y *= -0.35;
          p.vel.x *= 0.72;
          p.vel.z *= 0.72;
        }
        if (p.isSmoke) {
          p.mesh.scale.addScalar(dt * 0.65);
        }
        const fade = 1 - p.life / p.maxLife;
        p.mesh.material.opacity = Math.min(1, fade * 1.4);
      }

      // 6. Smooth Camera Damping + Drag Look + Screen Shake
      const desiredPos = this.cameraPosTarget.clone();
      const desiredLook = this.cameraLookTarget.clone();

      if (this.cameraMode === 'home') {
        desiredPos.x = Math.sin(this.elapsed * 0.35) * 0.9;
        desiredPos.y = 3.05 + Math.sin(this.elapsed * 0.5) * 0.08;
      } else if (this.cameraMode === 'table' || this.cameraMode === 'lobby') {
        desiredLook.x += -Math.sin(this.panYawOffset) * 3.1;
        desiredLook.y += this.panPitchOffset * 1.4;
        desiredPos.x += Math.sin(this.panYawOffset) * 0.45;
      }

      this.camera.position.lerp(desiredPos, Math.min(1, dt * 6.5));
      this.currentLook.lerp(desiredLook, Math.min(1, dt * 7.5));

      if (this.shakeTime > 0) {
        this.shakeTime -= dt;
        const s = this.shakeIntensity * (this.shakeTime / 0.55);
        this.camera.position.x += (Math.random() - 0.5) * s;
        this.camera.position.y += (Math.random() - 0.5) * s;
      }

      this.camera.lookAt(this.currentLook);
      this.renderer.render(this.scene, this.camera);
    }
  }

  return { Scene3D, AVATAR_SPECS };
})();
