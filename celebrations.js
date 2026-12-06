const wishes = {
  fir: [
    '愿你走过冷风，也能找到一盏为你留着的灯。',
    '愿你这个冬天吃得暖、睡得香，和喜欢的人见面。',
    '愿你的辛苦有回音，平凡的一天也能收获惊喜。',
  ],
  aurora: [
    '愿今晚的极光，替我把好消息捎给你。',
    '愿这个冬天，有温暖的光等着你。',
    '愿你想做的事，都慢慢遇见好时机。',
  ],
  star: [
    '愿没来得及许的愿望，在明年悄悄实现。',
    '愿你下一次抬头，刚好有流星经过。',
    '愿这一年的小快乐，攒成你明年的好运气。',
  ],
};

const themeLabels = {
  fir: 'EMERALD VELVET · 24K GOLD',
  aurora: 'FROSTED CRYSTAL · PLATINUM',
  star: 'OBSIDIAN LACQUER · ROSE GOLD',
};

function validTheme(theme) {
  return Object.hasOwn(wishes, theme) ? theme : 'aurora';
}

function trimmed(value, maxLength) {
  return [...(value ?? '').trim()].slice(0, maxLength).join('');
}

/* ==================== 1. 拆礼物页：真实 Three.js PBR 高奢材质 3D 礼盒舞台 ==================== */
async function initGifts3D() {
  const stageEl = document.querySelector('#gifts-stage');
  const result = document.querySelector('#gift-result');
  const wishText = document.querySelector('#gift-wish');
  const themeLabel = document.querySelector('#gift-theme-label');
  const link = document.querySelector('#gift-card');
  const pills = Array.from(document.querySelectorAll('.gift-pill'));

  const THREE = await import('three');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const { RoundedBoxGeometry } = await import('three/addons/geometries/RoundedBoxGeometry.js');
  const { Reflector } = await import('three/addons/objects/Reflector.js');
  const { EffectComposer } = await import('three/addons/postprocessing/EffectComposer.js');
  const { RenderPass } = await import('three/addons/postprocessing/RenderPass.js');
  const { UnrealBloomPass } = await import('three/addons/postprocessing/UnrealBloomPass.js');

  const isMobile = window.innerWidth < 768;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x040814);
  scene.fog = new THREE.FogExp2(0x040814, 0.048);

  const camera = new THREE.PerspectiveCamera(
    isMobile ? 48 : 36,
    window.innerWidth / window.innerHeight,
    0.1,
    120
  );
  camera.position.set(0, isMobile ? 3.0 : 2.55, isMobile ? 12.2 : 9.8);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.86;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stageEl.appendChild(renderer.domElement);

  // 真实影棚环境反射（赋予金属丝带、冰晶玻璃、黑曜漆面奢华高光）
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.26,
    0.34,
    0.82
  );
  composer.addPass(bloom);

  // 奢华暗调展柜级三点布光（柔和立体、绝不过亮）
  scene.add(new THREE.AmbientLight(0xa8c4e8, 0.28));

  const keyLight = new THREE.SpotLight(0xffe8cc, 26, 32, Math.PI * 0.3, 0.7, 1.5);
  keyLight.position.set(5, 10, 7);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const rimCyan = new THREE.PointLight(0x56b8e8, 9, 24);
  rimCyan.position.set(-7, 4, -4);
  scene.add(rimCyan);

  const rimRose = new THREE.PointLight(0xd684b8, 8, 24);
  rimRose.position.set(7, 3.5, -4);
  scene.add(rimRose);

  // 程序化微颗粒丝绒/拉丝金属凹凸纹理
  function createMicroNoiseTexture(scale = 256, contrast = 32) {
    const c = document.createElement('canvas');
    c.width = scale; c.height = scale;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(scale, scale);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 128 + (Math.random() - 0.5) * contrast;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
  }

  function createBrushedMetalTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) {
      const lum = 110 + Math.floor(Math.random() * 36);
      ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
      ctx.fillRect(0, y, 256, 1);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  // 圆形柔光粒子贴图（彻底告别方形像素点）
  function createSoftCircleTexture() {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(235,246,255,0.65)');
    g.addColorStop(1, 'rgba(200,230,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  const velvetBump = createMicroNoiseTexture(256, 48);
  const brushedBump = createBrushedMetalTexture();
  const softCircleTex = createSoftCircleTexture();

  // 极夜流动极光背景穹顶（底部渐隐融入深蓝雾气，彻底消除生硬地平线）
  const skyMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vec2 uv = vUv;
        vec3 base = vec3(0.016, 0.031, 0.078);
        vec3 col = mix(base, vec3(0.008, 0.015, 0.042), smoothstep(0.25, 0.95, uv.y));
        float t = uTime * 0.35;
        float w1 = sin(uv.x * 4.0 + t) * 0.08 + cos(uv.x * 2.1 - t * 0.7) * 0.05;
        float b1 = exp(-pow((uv.y - (0.68 + w1)) * 6.0, 2.0));
        float w2 = cos(uv.x * 3.4 - t * 0.8 + 1.1) * 0.07;
        float b2 = exp(-pow((uv.y - (0.76 + w2)) * 5.8, 2.0));
        float horizonFade = smoothstep(0.22, 0.50, uv.y);
        col += vec3(0.14, 0.76, 0.82) * b1 * 0.28 * horizonFade;
        col += vec3(0.80, 0.38, 0.76) * b2 * 0.24 * horizonFade;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    depthWrite: false
  });
  const skyQuad = new THREE.Mesh(new THREE.PlaneGeometry(80, 44), skyMat);
  skyQuad.position.set(0, 5.5, -24);
  scene.add(skyQuad);

  // 真实实时镜面反射黑曜冰镜地面（Reflector + 半透烟熏黑曜玻璃表层）
  const mirrorGeo = new THREE.CircleGeometry(14, 64);
  const reflector = new Reflector(mirrorGeo, {
    clipBias: 0.003,
    textureWidth: Math.floor(window.innerWidth * (isMobile ? 0.5 : 0.75)),
    textureHeight: Math.floor(window.innerHeight * (isMobile ? 0.5 : 0.75)),
    color: 0x3b4d6b
  });
  reflector.rotation.x = -Math.PI / 2;
  reflector.position.y = -1.26;
  scene.add(reflector);

  // 覆盖一层边缘渐隐的烟熏黑曜石薄纱，让倒影既高级又自然融入深空雾气
  const floorOverlayMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      varying vec2 vUv;
      void main() {
        float d = length(vUv - vec2(0.5)) * 2.0;
        float alpha = mix(0.56, 1.0, smoothstep(0.28, 0.92, d));
        gl_FragColor = vec4(0.016, 0.031, 0.078, alpha);
      }
    `
  });
  const floorOverlay = new THREE.Mesh(new THREE.CircleGeometry(14.2, 64), floorOverlayMat);
  floorOverlay.rotation.x = -Math.PI / 2;
  floorOverlay.position.y = -1.252;
  scene.add(floorOverlay);

  // 展台微光装饰环
  const stageRing = new THREE.Mesh(
    new THREE.RingGeometry(4.4, 4.44, 96),
    new THREE.MeshBasicMaterial({ color: 0x9ed8ff, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
  );
  stageRing.rotation.x = -Math.PI / 2;
  stageRing.position.y = -1.245;
  scene.add(stageRing);

  // 构建 3D 高奢礼盒工厂函数（使用 RoundedBoxGeometry 倒角捕获真实高光边缘）
  function createLuxuryGiftBox({ id, x, z, scale, boxMat, ribbonMat, innerGlowColor }) {
    const root = new THREE.Group();
    root.position.set(x, -1.22, z);
    root.userData.giftId = id;

    const holder = new THREE.Group();
    holder.scale.setScalar(scale);
    root.add(holder);

    const boxW = 1.48, boxH = 1.24, boxD = 1.48;
    const baseMesh = new THREE.Mesh(new RoundedBoxGeometry(boxW, boxH, boxD, 5, 0.085), boxMat);
    baseMesh.position.y = boxH / 2;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    baseMesh.userData.giftId = id;
    holder.add(baseMesh);

    // 盒身十字金属缎带（微倒角捕获侧面高光）
    const rThick = 0.032, rWidth = 0.23;
    const bandA = new THREE.Mesh(new RoundedBoxGeometry(boxW + rThick, boxH + 0.01, rWidth, 3, 0.018), ribbonMat);
    bandA.position.y = boxH / 2;
    bandA.userData.giftId = id;
    holder.add(bandA);

    const bandB = new THREE.Mesh(new RoundedBoxGeometry(rWidth, boxH + 0.01, boxD + rThick, 3, 0.018), ribbonMat);
    bandB.position.y = boxH / 2;
    bandB.userData.giftId = id;
    holder.add(bandB);

    // 盒内发光切面水晶核（克制亮度，保留棱面质感）
    const innerLight = new THREE.PointLight(innerGlowColor, 0.35, 6);
    innerLight.position.set(0, boxH + 0.12, 0);
    holder.add(innerLight);

    const innerOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.MeshPhysicalMaterial({
        color: innerGlowColor,
        emissive: innerGlowColor,
        emissiveIntensity: 0.72,
        metalness: 0.35,
        roughness: 0.08,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.0
      })
    );
    innerOrb.position.set(0, boxH - 0.12, 0);
    holder.add(innerOrb);

    // 盒盖组（含倒角盒盖 + 金属丝带 + 立体雕塑蝴蝶结）
    const lidGroup = new THREE.Group();
    lidGroup.position.set(0, boxH, 0);
    holder.add(lidGroup);

    const lidW = 1.60, lidH = 0.28, lidD = 1.60;
    const lidMesh = new THREE.Mesh(new RoundedBoxGeometry(lidW, lidH, lidD, 5, 0.06), boxMat);
    lidMesh.position.y = lidH / 2;
    lidMesh.castShadow = true;
    lidMesh.userData.giftId = id;
    lidGroup.add(lidMesh);

    const lidBandA = new THREE.Mesh(new RoundedBoxGeometry(lidW + 0.03, lidH + 0.02, rWidth, 3, 0.016), ribbonMat);
    lidBandA.position.y = lidH / 2;
    lidBandA.userData.giftId = id;
    lidGroup.add(lidBandA);

    const lidBandB = new THREE.Mesh(new RoundedBoxGeometry(rWidth, lidH + 0.02, lidD + 0.03, 3, 0.016), ribbonMat);
    lidBandB.position.y = lidH / 2;
    lidBandB.userData.giftId = id;
    lidGroup.add(lidBandB);

    // 立体雕塑感丝绸蝴蝶结（4瓣对称环结 + 中心宝石结）
    const bowGroup = new THREE.Group();
    bowGroup.position.y = lidH + 0.06;
    lidGroup.add(bowGroup);

    const loopGeo = new THREE.TorusGeometry(0.24, 0.055, 16, 36);
    for (let k = 0; k < 4; k++) {
      const loop = new THREE.Mesh(loopGeo, ribbonMat);
      const angle = (k * Math.PI) / 2 + Math.PI / 4;
      loop.position.set(Math.cos(angle) * 0.2, 0.14, Math.sin(angle) * 0.2);
      loop.rotation.set(Math.PI * 0.36, -angle, 0.22);
      loop.scale.set(1.18, 0.72, 0.9);
      loop.castShadow = true;
      loop.userData.giftId = id;
      bowGroup.add(loop);
    }

    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 20), ribbonMat);
    knot.scale.set(1.1, 0.85, 1.1);
    knot.position.y = 0.12;
    knot.userData.giftId = id;
    bowGroup.add(knot);

    // 底座聚光环
    const haloRing = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.38, 48),
      new THREE.MeshBasicMaterial({
        color: innerGlowColor,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    haloRing.rotation.x = -Math.PI / 2;
    haloRing.position.y = 0.015;
    holder.add(haloRing);

    scene.add(root);
    return {
      id, root, holder, lidGroup, innerLight, innerOrb, haloRing,
      baseX: x, baseY: -1.22, baseZ: z,
      openProgress: 0, hoverProgress: 0, glowColor: innerGlowColor
    };
  }

  // 三种截然不同的高奢物理 PBR 材质（丝绒祖母绿 / 虹彩琉璃冰晶 / 钢琴黑曜漆面）
  const firBoxMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a382c,
    roughness: 0.56,
    metalness: 0.12,
    sheen: 1.0,
    sheenRoughness: 0.28,
    sheenColor: new THREE.Color(0x6af0c2),
    clearcoat: 0.3,
    clearcoatRoughness: 0.35,
    bumpMap: velvetBump,
    bumpScale: 0.022,
    envMapIntensity: 1.6
  });
  const goldRibbonMat = new THREE.MeshPhysicalMaterial({
    color: 0xf2cd7c,
    metalness: 0.96,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    bumpMap: brushedBump,
    bumpScale: 0.008,
    envMapIntensity: 2.6
  });

  const auroraCrystalMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b8ec4,
    emissive: 0x0d2d4a,
    emissiveIntensity: 0.45,
    metalness: 0.18,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    iridescence: 1.0,
    iridescenceIOR: 1.45,
    transparent: true,
    opacity: 0.78,
    envMapIntensity: 2.8
  });
  const platinumRibbonMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4faff,
    metalness: 0.96,
    roughness: 0.08,
    iridescence: 0.9,
    iridescenceIOR: 1.35,
    clearcoat: 1.0,
    envMapIntensity: 2.8
  });

  const starObsidianMat = new THREE.MeshPhysicalMaterial({
    color: 0x0c0816,
    metalness: 0.55,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    sheen: 0.55,
    sheenColor: new THREE.Color(0xdc88c8),
    envMapIntensity: 2.6
  });
  const roseGoldRibbonMat = new THREE.MeshPhysicalMaterial({
    color: 0xf0b2aa,
    metalness: 0.94,
    roughness: 0.13,
    clearcoat: 1.0,
    bumpMap: brushedBump,
    bumpScale: 0.006,
    envMapIntensity: 2.6
  });

  const spacing = isMobile ? 2.15 : 2.85;
  const gifts = [
    createLuxuryGiftBox({ id: 'fir', x: -spacing, z: -0.35, scale: isMobile ? 0.76 : 0.92, boxMat: firBoxMat, ribbonMat: goldRibbonMat, innerGlowColor: 0x8ef5c4 }),
    createLuxuryGiftBox({ id: 'aurora', x: 0, z: 0.35, scale: isMobile ? 0.88 : 1.06, boxMat: auroraCrystalMat, ribbonMat: platinumRibbonMat, innerGlowColor: 0x9ce8ff }),
    createLuxuryGiftBox({ id: 'star', x: spacing, z: -0.35, scale: isMobile ? 0.76 : 0.92, boxMat: starObsidianMat, ribbonMat: roseGoldRibbonMat, innerGlowColor: 0xffb8df }),
  ];

  // 3D 细腻漫天飘雪
  const snowCount = isMobile ? 260 : 480;
  const snowPos = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    snowPos[i * 3] = (Math.random() - 0.5) * 24;
    snowPos[i * 3 + 1] = Math.random() * 14 - 1.2;
    snowPos[i * 3 + 2] = (Math.random() - 0.5) * 18 - 2;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snowMat = new THREE.PointsMaterial({
    color: 0xeef7ff,
    size: 0.14,
    map: softCircleTex,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  scene.add(new THREE.Points(snowGeo, snowMat));

  // 礼盒打开时喷涌而出的 3D 星尘粒子喷泉
  const burstMax = 140;
  const burstPos = new Float32Array(burstMax * 3);
  const burstVel = Array.from({ length: burstMax }, () => new THREE.Vector3());
  const burstLife = new Float32Array(burstMax);
  const burstGeo = new THREE.BufferGeometry();
  burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
  const burstMat = new THREE.PointsMaterial({
    color: 0xfff0cc,
    size: 0.24,
    map: softCircleTex,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  scene.add(new THREE.Points(burstGeo, burstMat));

  function trigger3DBurst(gift) {
    burstMat.color.setHex(gift.glowColor);
    for (let i = 0; i < burstMax; i++) {
      burstPos[i * 3] = gift.baseX + (Math.random() - 0.5) * 0.6;
      burstPos[i * 3 + 1] = gift.baseY + 1.1;
      burstPos[i * 3 + 2] = gift.baseZ + (Math.random() - 0.5) * 0.6;
      const a = Math.random() * Math.PI * 2;
      const spd = 0.6 + Math.random() * 2.2;
      burstVel[i].set(Math.cos(a) * spd, 2.2 + Math.random() * 3.4, Math.sin(a) * spd);
      burstLife[i] = 0.8 + Math.random() * 0.9;
    }
    burstGeo.attributes.position.needsUpdate = true;
  }

  let activeGiftId = null;
  let hoveredGiftId = null;

  function openGift(id) {
    const gift = gifts.find((g) => g.id === id);
    if (!gift) return;
    activeGiftId = id;

    const options = wishes[id];
    const index = Math.floor(Math.random() * options.length);

    pills.forEach((p) => {
      const isMatch = p.dataset.gift === id;
      p.classList.toggle('is-open', isMatch);
      p.setAttribute('aria-expanded', String(isMatch));
    });

    trigger3DBurst(gift);

    result.dataset.theme = id;
    themeLabel.textContent = themeLabels[id];
    wishText.textContent = options[index];
    link.href = './card.html?' + new URLSearchParams({ gift: id, wish: index });
    result.hidden = false;
    result.style.animation = 'none';
    void result.offsetWidth;
    result.style.animation = '';
    wishText.focus({ preventScroll: true });
  }

  pills.forEach((pill) => {
    pill.setAttribute('aria-expanded', 'false');
    pill.addEventListener('click', () => openGift(pill.dataset.gift));
  });

  // 3D Raycasting 鼠标悬停与点击开盒
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const mouseTarget = { x: 0, y: 0 };
  let downPos = { x: 0, y: 0 };

  function pickGift(clientX, clientY) {
    pointer.x = (clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(gifts.map((g) => g.root), true);
    return hits.length > 0 ? hits[0].object.userData.giftId || null : null;
  }

  renderer.domElement.addEventListener('pointermove', (e) => {
    mouseTarget.x = (e.clientX / window.innerWidth - 0.5) * 1.4;
    mouseTarget.y = (e.clientY / window.innerHeight - 0.5) * 0.6;
    hoveredGiftId = pickGift(e.clientX, e.clientY);
    stageEl.classList.toggle('is-hovering', Boolean(hoveredGiftId));
  });

  renderer.domElement.addEventListener('pointerdown', (e) => {
    downPos = { x: e.clientX, y: e.clientY };
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 12) return;
    const id = pickGift(e.clientX, e.clientY);
    if (id) openGift(id);
  });

  // 动画主循环
  const clock = new THREE.Clock();
  const camLook = new THREE.Vector3(0, -0.32, 0);

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    skyMat.uniforms.uTime.value = elapsed;

    // 柔和视差相机微动
    const activeGift = gifts.find((g) => g.id === activeGiftId);
    const targetCamX = (activeGift ? activeGift.baseX * 0.28 : 0) + mouseTarget.x * 0.65;
    const targetCamY = (isMobile ? 3.0 : 2.55) - mouseTarget.y * 0.35;
    camera.position.x += (targetCamX - camera.position.x) * dt * 2.8;
    camera.position.y += (targetCamY - camera.position.y) * dt * 2.8;
    camLook.x += ((activeGift ? activeGift.baseX * 0.22 : 0) - camLook.x) * dt * 3.0;
    camera.lookAt(camLook);

    // 更新 3 个高奢礼盒动画（悬浮、自转、开盖、内发光）
    gifts.forEach((g, idx) => {
      const isOpen = g.id === activeGiftId;
      const isHover = g.id === hoveredGiftId;
      g.openProgress += ((isOpen ? 1 : 0) - g.openProgress) * Math.min(1, dt * 4.8);
      g.hoverProgress += ((isHover || isOpen ? 1 : 0) - g.hoverProgress) * Math.min(1, dt * 6.0);

      const floatY = Math.sin(elapsed * 1.4 + idx * 1.9) * 0.05 + g.hoverProgress * 0.14;
      g.root.position.y = g.baseY + floatY;
      g.holder.rotation.y = Math.sin(elapsed * 0.45 + idx * 1.5) * 0.26 + g.openProgress * 0.32;

      // 盒盖优雅飞升旋转打开（高度克制，绝不遮挡顶部标题）
      const op = g.openProgress;
      g.lidGroup.position.y = 1.24 + op * 0.72;
      g.lidGroup.position.x = op * 0.36;
      g.lidGroup.rotation.z = -op * 0.44;
      g.lidGroup.rotation.y = op * 0.38;

      // 盒内发光水晶与光晕
      g.innerLight.intensity = 0.35 + op * 6.5;
      g.innerOrb.material.opacity = op * 0.94;
      g.innerOrb.position.y = 1.08 + op * 0.56 + Math.sin(elapsed * 3.2) * 0.05;
      g.innerOrb.rotation.y = elapsed * 1.8;
      g.innerOrb.rotation.x = elapsed * 1.1;
      g.haloRing.material.opacity = 0.14 + g.hoverProgress * 0.26 + op * 0.28;
    });

    // 更新星尘喷泉粒子
    const bArr = burstGeo.attributes.position.array;
    let anyAlive = false;
    for (let i = 0; i < burstMax; i++) {
      if (burstLife[i] > 0) {
        anyAlive = true;
        burstLife[i] -= dt * 0.85;
        burstVel[i].y -= dt * 2.8;
        bArr[i * 3] += burstVel[i].x * dt;
        bArr[i * 3 + 1] += burstVel[i].y * dt;
        bArr[i * 3 + 2] += burstVel[i].z * dt;
      } else {
        bArr[i * 3 + 1] = -999;
      }
    }
    if (anyAlive) burstGeo.attributes.position.needsUpdate = true;

    // 飘雪
    const sArr = snowGeo.attributes.position.array;
    for (let i = 0; i < snowCount; i++) {
      sArr[i * 3 + 1] -= dt * 0.55;
      sArr[i * 3] += Math.sin(elapsed * 0.6 + i) * dt * 0.12;
      if (sArr[i * 3 + 1] < -1.2) {
        sArr[i * 3 + 1] = 12;
        sArr[i * 3] = (Math.random() - 0.5) * 24;
      }
    }
    snowGeo.attributes.position.needsUpdate = true;

    composer.render();
  }

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
  });

  animate();
}

/* ==================== 2. 写贺卡页：极光微雪动态背景 + 烫金棉纸 3D 交互 ==================== */
let spawnCardBurst = () => {};

function initAmbientSky() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'ambient-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');

  let w = 0, h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const stars = [], snow = [], bursts = [];

  function resize() {
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!stars.length) {
      for (let i = 0; i < (w < 700 ? 60 : 120); i++) {
        stars.push({ x: Math.random() * w, y: Math.random() * h * 0.85, r: 0.4 + Math.random() * 1.1, p: Math.random() * 6.28, s: 0.8 + Math.random() * 1.5 });
      }
      for (let i = 0; i < (w < 700 ? 36 : 64); i++) {
        snow.push({ x: Math.random() * w, y: Math.random() * h, r: 0.9 + Math.random() * 2.0, vy: 0.22 + Math.random() * 0.5, vx: (Math.random() - 0.5) * 0.22, p: Math.random() * 6.28, a: 0.2 + Math.random() * 0.48 });
      }
    }
  }
  resize();
  window.addEventListener('resize', resize);

  spawnCardBurst = (x, y) => {
    for (let i = 0; i < 32; i++) {
      const a = (Math.PI * 2 * i) / 32 + (Math.random() - 0.5) * 0.2;
      const spd = 1.5 + Math.random() * 3.6;
      bursts.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 1.1, r: 1.2 + Math.random() * 2.2, life: 1, d: 0.016 + Math.random() * 0.014 });
    }
  };

  let t = 0;
  function draw() {
    t += 0.008;
    ctx.clearRect(0, 0, w, h);

    const bands = [
      { x: w * (0.24 + 0.08 * Math.sin(t * 0.65)), y: h * 0.14, r: Math.max(w, h) * 0.48, c: 'rgba(64, 186, 218, 0.12)' },
      { x: w * (0.78 + 0.07 * Math.cos(t * 0.55)), y: h * 0.18, r: Math.max(w, h) * 0.44, c: 'rgba(218, 128, 198, 0.10)' },
      { x: w * (0.52 + 0.09 * Math.sin(t * 0.4 + 1.4)), y: h * 0.05, r: Math.max(w, h) * 0.46, c: 'rgba(230, 194, 128, 0.08)' },
    ];
    for (const b of bands) {
      const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      g.addColorStop(0, b.c); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }

    for (const s of stars) {
      const a = 0.18 + 0.62 * (0.5 + 0.5 * Math.sin(t * s.s * 2 + s.p));
      ctx.fillStyle = `rgba(235, 244, 255, ${a.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }

    for (const f of snow) {
      f.y += f.vy; f.x += f.vx + Math.sin(t * 1.3 + f.p) * 0.2;
      if (f.y > h + 8) { f.y = -8; f.x = Math.random() * w; }
      if (f.x < -8) f.x = w + 8; if (f.x > w + 8) f.x = -8;
      const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2.2);
      g.addColorStop(0, `rgba(255,255,255,${f.a})`); g.addColorStop(1, 'rgba(200,235,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * 2.2, 0, Math.PI * 2); ctx.fill();
    }

    for (let i = bursts.length - 1; i >= 0; i--) {
      const p = bursts[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.04; p.vx *= 0.985; p.life -= p.d;
      if (p.life <= 0) { bursts.splice(i, 1); continue; }
      ctx.globalAlpha = p.life; ctx.fillStyle = '#ffecc2';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(draw);
  }
  draw();
}

function initPostcardTilt(postcard) {
  if (!postcard || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  postcard.addEventListener('pointermove', (e) => {
    const r = postcard.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * 100;
    const py = ((e.clientY - r.top) / r.height) * 100;
    postcard.style.setProperty('--mx', `${px.toFixed(1)}%`);
    postcard.style.setProperty('--my', `${py.toFixed(1)}%`);
    postcard.style.setProperty('--mx-num', px.toFixed(1));
    postcard.style.setProperty('--my-num', py.toFixed(1));
    postcard.style.setProperty('--rx', `${((50 - py) * 0.16).toFixed(2)}deg`);
    postcard.style.setProperty('--ry', `${((px - 50) * 0.16).toFixed(2)}deg`);
  });
  postcard.addEventListener('pointerleave', () => {
    postcard.style.setProperty('--rx', '0deg');
    postcard.style.setProperty('--ry', '0deg');
    postcard.style.setProperty('--mx', '50%');
    postcard.style.setProperty('--my', '15%');
    postcard.style.setProperty('--mx-num', '50');
    postcard.style.setProperty('--my-num', '50');
  });
}

function initCard() {
  initAmbientSky();
  const editor = document.querySelector('#card-editor');
  const layout = document.querySelector('#card-layout');
  const postcard = document.querySelector('#postcard');
  const cardTo = document.querySelector('#card-to');
  const cardMessage = document.querySelector('#card-message');

  initPostcardTilt(postcard);

  const renderCard = ({ to, message, theme }) => {
    cardTo.textContent = '送给 · ' + (to || '你');
    cardMessage.textContent = message || wishes.aurora[1];
    postcard.dataset.theme = theme;
  };

  const fragment = new URLSearchParams(location.hash.slice(1));
  const received = {
    to: trimmed(fragment.get('to'), 24),
    message: trimmed(fragment.get('message'), 140),
    theme: validTheme(fragment.get('theme')),
  };

  if (fragment.get('v') === '1' && received.to && received.message) {
    editor.hidden = true;
    layout.classList.add('is-received');
    document.querySelector('#receiver-actions').hidden = false;
    document.querySelector('[aria-current="page"]')?.removeAttribute('aria-current');
    document.title = '送给你的圣诞贺卡 · 海上圣诞';
    renderCard(received);
    return;
  }

  const form = document.querySelector('#card-form');
  const recipient = document.querySelector('#recipient');
  const message = document.querySelector('#message');
  const panel = document.querySelector('#share-panel');
  const shareInput = document.querySelector('#share-link');
  const feedback = document.querySelector('#share-feedback');
  const query = new URLSearchParams(location.search);
  const theme = validTheme(query.get('gift'));

  if (query.has('gift')) {
    const index = query.get('wish');
    message.value = /^[0-2]$/.test(index ?? '') ? wishes[theme][Number(index)] : wishes[theme][0];
  }
  form.elements.theme.value = theme;

  const readCard = () => ({
    to: trimmed(recipient.value, 24),
    message: trimmed(message.value, 140),
    theme: validTheme(form.elements.theme.value),
  });
  renderCard(readCard());

  let lastTheme = theme;
  const syncCard = () => {
    const next = readCard();
    if (next.theme !== lastTheme) {
      lastTheme = next.theme;
      postcard.classList.remove('is-theme-flash');
      void postcard.offsetWidth;
      postcard.classList.add('is-theme-flash');
    }
    renderCard(next);
  };

  form.addEventListener('input', (event) => {
    event.target.setCustomValidity?.('');
    panel.hidden = true;
    feedback.textContent = '';
    syncCard();
  });

  form.addEventListener('change', () => {
    panel.hidden = true;
    feedback.textContent = '';
    syncCard();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const card = readCard();
    recipient.setCustomValidity(card.to ? '' : '请填写朋友的昵称。');
    message.setCustomValidity(card.message ? '' : '请写一句祝福。');
    if (!form.reportValidity()) return;

    const url = new URL('./card.html', location.href);
    url.hash = new URLSearchParams({ v: '1', ...card });
    shareInput.value = url.href;
    panel.hidden = false;
    feedback.textContent = '专属链接已封蜡生成，复制发给 TA 吧 ✦';

    postcard.classList.remove('is-stamped');
    void postcard.offsetWidth;
    postcard.classList.add('is-stamped');

    const rect = postcard.getBoundingClientRect();
    spawnCardBurst(rect.left + rect.width / 2, rect.top + rect.height * 0.78);
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  shareInput.addEventListener('focus', () => shareInput.select());
  document.querySelector('#copy-link').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(shareInput.value);
      feedback.textContent = '已复制到剪贴板 ✦';
    } catch {
      shareInput.focus();
      shareInput.select();
      feedback.textContent = '链接已选中，请手动复制。';
    }
  });

  const nativeShare = document.querySelector('#share-native');
  if (navigator.share) {
    nativeShare.hidden = false;
    nativeShare.addEventListener('click', async () => {
      try {
        await navigator.share({ title: '送给你的圣诞贺卡', url: shareInput.value });
      } catch (error) {
        if (error.name !== 'AbortError') feedback.textContent = '分享未完成，可以复制链接。';
      }
    });
  }
}

if (document.body.dataset.page === 'gifts') initGifts3D();
if (document.body.dataset.page === 'card') initCard();
