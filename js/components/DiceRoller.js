import React from 'react';
import * as THREE from 'three';
function DiceRollerBase({
  rollDice,
  recentRolls,
  characterName,
  isRollingModalOpen,
  setRollingModalOpen,
  tabletopMode = false,
  externalRoll = null,
  isBattlemapOpen = false,
}) {
  // localQuantity: how many dice to roll at once (NdX)
  const [localQuantity, setLocalQuantity] = React.useState(1);
  const [visibleRolls, setVisibleRolls] = React.useState([]);
  const [isFirstLoad, setIsFirstLoad] = React.useState(true);

  // Refs for 3D elements
  const canvasContainerRef = React.useRef(null);
  const sceneCacheRef = React.useRef(null);
  const renderPausedRef = React.useRef(false);
  const diceLabelRef = React.useRef(null);
  const modifierRef = React.useRef(null);
  const rollModeRef = React.useRef('normal');
  const secretModeRef = React.useRef(false);

  // State for local controls
  const [localModifier, setLocalModifier] = React.useState(0);
  const [localRollMode, setLocalRollMode] = React.useState('normal');
  const [localSecret, setLocalSecret] = React.useState(false);
  const [tabletopActive, setTabletopActive] = React.useState(false);
  const hiderTimeoutRef = React.useRef(null);

  // Esc encerra o overlay tabletop e o modal 3D. Cliques passam pelo overlay
  // (pointer-events-none), entao ele nunca bloqueia a UI.
  React.useEffect(() => {
    if (!isRollingModalOpen && !tabletopActive) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (tabletopActive) setTabletopActive(false);
      if (isRollingModalOpen && typeof setRollingModalOpen === 'function') setRollingModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isRollingModalOpen, tabletopActive, setRollingModalOpen]);

  // --- COSMÉTICOS (Dice Skins) ---
  const [diceSkin, setDiceSkin] = React.useState(
    localStorage.getItem('diceSkin') || 'padrao'
  );
  const [diceColor, setDiceColor] = React.useState(
    localStorage.getItem('diceColor') || '#aa1111'
  );
  const skinRef = React.useRef(diceSkin);
  const colorRef = React.useRef(diceColor);

  React.useEffect(() => {
    localStorage.setItem('diceSkin', diceSkin);
    skinRef.current = diceSkin;
  }, [diceSkin]);

  React.useEffect(() => {
    localStorage.setItem('diceColor', diceColor);
    colorRef.current = diceColor;
  }, [diceColor]);

  // Sync refs with state for the 3D engine to read
  React.useEffect(() => {
    rollModeRef.current = localRollMode;
    secretModeRef.current = localSecret;
  }, [localRollMode, localSecret]);

  // --- HANDLE HISTORY BALLOONS ---
  const initialRollIdRef = React.useRef(recentRolls?.[0]?.id || null);
  React.useEffect(() => {
    const latestRoll = recentRolls?.[0];
    if (!latestRoll) return;

    // Se for a rolagem que já existia na montagem, ignora
    if (isFirstLoad) {
      setIsFirstLoad(false);
      initialRollIdRef.current = latestRoll.id;
      return;
    }

    if (latestRoll.id === initialRollIdRef.current) return;

    // Reforço de segurança: se for secreta e não for mestre E não for quem rolou, ignora
    if (
      latestRoll.secret &&
      characterName.toLowerCase() !== 'mestre' &&
      latestRoll.playerName !== characterName
    )
      return;

    setVisibleRolls((prev) => {
      if (prev.find((r) => r.id === latestRoll.id)) return prev;
      return [latestRoll, ...prev].slice(0, 3);
    });
    setTimeout(() => {
      setVisibleRolls((prev) => prev.filter((r) => r.id !== latestRoll.id));
    }, 6000);
    return undefined; // sem cleanup: limpar aqui cancelava o dismiss dos cards anteriores e eles empilhavam para sempre
  }, [recentRolls?.[0]?.id, characterName, isFirstLoad]);

  // --- 3D ENGINE ---
  React.useEffect(() => {
    if (
      (!isRollingModalOpen && !tabletopMode) ||
      typeof THREE === 'undefined'
    ) {
      if (typeof THREE === 'undefined')
        console.warn('🎲 [DiceRoller] THREE not found!');
      return;
    }

    console.log('🎲 [DiceRoller] Initializing 3D Engine...', {
      isRollingModalOpen,
      tabletopMode,
    });

    let animationFrameId = null;
    let isRolling = false;
    let activeDice = [];
        startAnimationLoop();
    let rollStartTime = 0;
    const rollDuration = 850;
    let currentRollData = {};
    let particles = [];

    function createParticle(pos, skin, color) {
      const size = Math.random() * 0.4 + 0.1;
      const geo = new THREE.BoxGeometry(size, size, size);
      let mat;
      if (skin === 'magma') {
        mat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(color).multiplyScalar(1.5),
          transparent: true,
          opacity: 0.8,
        });
      } else if (skin === 'cristal') {
        mat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.5,
        });
      } else {
        mat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(color),
          transparent: true,
          opacity: 0.5,
        });
      }
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(pos);
      mesh.position.x += (Math.random() - 0.5) * 1.5;
      mesh.position.y += (Math.random() - 0.5) * 1.5;
      mesh.position.z += (Math.random() - 0.5) * 1.5;
      scene.add(mesh);
      particles.push({
        mesh,
        life: 1.0,
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 0.1,
          Math.random() * 0.1,
          (Math.random() - 0.5) * 0.1
        ),
      });
    }

    const container = canvasContainerRef.current;
    if (!container) {
      console.warn('🎲 [DiceRoller] Container not ready!');
      return;
    }

    // Safety: ensure container has size
    const width = container.clientWidth || 600;
    const height = container.clientHeight || 400;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0, 15);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5)); // canvas fullscreen: 1.5 basta e alivia a GPU
    container.appendChild(renderer.domElement);
      sceneCacheRef.current = { renderer, camera, scene };
      const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { const c = canvasContainerRef.current; if (!c) return; const w = c.clientWidth || width; const h = c.clientHeight || height; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }) : null;
      if (resizeObserver) resizeObserver.observe(container);
      sceneCacheRef.current.resizeObserver = resizeObserver;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);
    const pointLight = new THREE.PointLight(0xffffff, 1);
    pointLight.position.set(10, 10, 10);
    scene.add(pointLight);

    // Dice texture creation and faces logic...
    function createDiceTexture(text, altStyle = false) {
      const canvas = document.createElement('canvas');
      canvas.width = 128;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');
      if (altStyle) {
        ctx.fillStyle = text === '1' ? '#ffb703' : '#b166ff';
        ctx.beginPath();
        ctx.arc(64, 64, 60, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 6;
        ctx.stroke();
        text = text === '1' ? 'Cara' : 'Coroa';
        ctx.font = 'bold 36px "Cinzel", serif';
      } else {
        ctx.clearRect(0, 0, 128, 128);
        ctx.font = 'bold 50px "Cinzel", serif';
      }
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (!altStyle) {
        ctx.shadowColor = 'rgba(138, 43, 226, 0.8)';
        ctx.shadowBlur = 4;
      }
      ctx.fillText(text, 64, 64);
      const texture = new THREE.CanvasTexture(canvas);
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return texture;
    }

    function getFacesData(geometry) {
      const nonIndexedGeo =
        geometry.isBufferGeometry && geometry.index
          ? geometry.toNonIndexed()
          : geometry;
      nonIndexedGeo.computeVertexNormals();
      const pos = nonIndexedGeo.attributes.position;
      const faces = [];
      for (let i = 0; i < pos.count; i += 3) {
        const vA = new THREE.Vector3().fromBufferAttribute(pos, i);
        const vB = new THREE.Vector3().fromBufferAttribute(pos, i + 1);
        const vC = new THREE.Vector3().fromBufferAttribute(pos, i + 2);
        const cb = new THREE.Vector3().subVectors(vC, vB);
        const ab = new THREE.Vector3().subVectors(vA, vB);
        const faceNormal = cb.cross(ab).normalize();
        const centroid = new THREE.Vector3()
          .addVectors(vA, vB)
          .add(vC)
          .divideScalar(3);
        let found = false;
        for (let f of faces) {
          if (f.normal.angleTo(faceNormal) < 0.1) {
            f.centroids.push(centroid);
            found = true;
            break;
          }
        }
        if (!found) faces.push({ normal: faceNormal, centroids: [centroid] });
      }
      return faces.map((f) => {
        const center = new THREE.Vector3();
        f.centroids.forEach((c) => center.add(c));
        center.divideScalar(f.centroids.length);
        return { normal: f.normal, center: center };
      });
    }

    function createD10Geometry(radius) {
      const vertices = [];
      const indices = [];
      vertices.push(0, radius, 0);
      vertices.push(0, -radius, 0);
      const r = radius * 0.95;
      const h = radius * 0.10557;
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5;
        vertices.push(Math.cos(a) * r, h, Math.sin(a) * r);
      }
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5 + Math.PI / 5;
        vertices.push(Math.cos(a) * r, -h, Math.sin(a) * r);
      }
      indices.push(0, 3, 2);
      indices.push(0, 4, 3);
      indices.push(0, 5, 4);
      indices.push(0, 6, 5);
      indices.push(0, 2, 6);
      indices.push(1, 7, 8);
      indices.push(1, 8, 9);
      indices.push(1, 9, 10);
      indices.push(1, 10, 11);
      indices.push(1, 11, 7);
      indices.push(2, 3, 7);
      indices.push(7, 3, 8);
      indices.push(3, 4, 8);
      indices.push(8, 4, 9);
      indices.push(4, 5, 9);
      indices.push(9, 5, 10);
      indices.push(5, 6, 10);
      indices.push(10, 6, 11);
      indices.push(6, 2, 11);
      indices.push(11, 2, 7);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(vertices, 3)
      );
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return geo;
    }

    function animate(time) {
    animationFrameId = null;
      if (isRolling) {
        let t = Math.min((time - rollStartTime) / rollDuration, 1.0);
        activeDice.forEach((die) => {
          const { group, velocity } = die;
          // Quica nas bordas da viewport e depois assenta na grade.
          if (die.posVel && t < 0.7) {
            group.position.x += die.posVel.x;
            group.position.y += die.posVel.y;
            if (Math.abs(group.position.x) > die.boundsX) { group.position.x = Math.sign(group.position.x) * die.boundsX; die.posVel.x *= -1; }
            if (Math.abs(group.position.y) > die.boundsY) { group.position.y = Math.sign(group.position.y) * die.boundsY; die.posVel.y *= -1; }
          } else if (die.home) {
            group.position.x += (die.home.x - group.position.x) * 0.12;
            group.position.y += (die.home.y - group.position.y) * 0.12;
          }
          group.rotation.x += velocity.x * (1 - t) * 10;
          group.rotation.y += velocity.y * (1 - t) * 10;
          group.rotation.z += velocity.z * (1 - t) * 10;
          if (t > 0.7) {
            const snapT = (t - 0.7) / 0.3;
            if (!die.transitionQ) die.transitionQ = group.quaternion.clone();
            group.quaternion.slerpQuaternions(
              die.transitionQ,
              die.targetQuaternion,
              snapT
            );
          }

          // Partículas de trilha
          const skin = skinRef.current;
          if (skin === 'magma' || skin === 'cristal') {
            if (Math.random() > 0.5) {
              createParticle(die.group.position, skin, colorRef.current);
            }
          }
        });
        if (t === 1.0) {
          isRolling = false;
          onRollComplete();
        }
    }
    // Ocioso: sem flutuacao; o loop para apos um frame estatico.

      // Atualizar partículas
      for (let i = particles.length - 1; i >= 0; i--) {
        let p = particles[i];
        p.life -= 0.02;
        p.mesh.position.add(p.velocity);
        p.mesh.scale.setScalar(p.life);
        p.mesh.material.opacity = p.life;
        if (p.life <= 0) {
          scene.remove(p.mesh);
        p.mesh.geometry?.dispose();
        p.mesh.material?.dispose();
          particles.splice(i, 1);
        }
      }

      if (!renderPausedRef.current) renderer.render(scene, camera);
    if (isRolling || particles.length > 0) {
      animationFrameId = requestAnimationFrame(animate);
    }
    }

  // Render sob demanda: inicia o loop ao rolar e para quando assenta.
  function startAnimationLoop() {
    if (!animationFrameId) {
      animationFrameId = requestAnimationFrame(animate);
    }
  }
    animate(performance.now());

    function rollActiveDice(
      sides,
      forcedSecret = null,
      forcedModifier = null,
      forcedMode = null,
      forcedQuantity = null,
      forcedLabel = null
    ) {
      if (!sides || isRolling) return;
      isRolling = true;
    startAnimationLoop();
      if (tabletopMode) setTabletopActive(true);
      if (hiderTimeoutRef.current) clearTimeout(hiderTimeoutRef.current);

      // Read from refs/state
      const modifier =
        forcedModifier !== null
          ? forcedModifier
          : parseInt(modifierRef.current?.value || 0);
      const mode =
        forcedMode !== null ? forcedMode : rollModeRef.current || 'normal';
      const isSecret =
        forcedSecret !== null ? forcedSecret : secretModeRef.current;

      // quantity: NdX support. vantagem/desvantagem always = 2 dice regardless of quantity.
      const quantity =
        forcedQuantity !== null
          ? Math.max(1, parseInt(forcedQuantity) || 1)
          : window._dmCurrentQuantity || 1;
      const numDice = mode !== 'normal' ? 2 : quantity;

      if (diceLabelRef.current) {
        diceLabelRef.current.className =
          'dice-label text-purple-400 font-bold tracking-widest text-lg uppercase h-8 mt-4';
        const qLabel = numDice > 1 ? `${numDice}x ` : '';
        diceLabelRef.current.textContent = `Rolando ${qLabel}D${sides}...`;
      }

      activeDice.forEach((d) => scene.remove(d.group));
      activeDice = [];

      // Shrink dice as quantity grows so they all fit on screen
      // A tela e a mesa: grade adaptativa contida na viewport. Camera z=15,
      // fov 45 => altura visivel em z=0 de 2*15*tan(22.5 graus).
      const aspect = tabletopMode ? window.innerWidth / window.innerHeight : (container.clientHeight ? container.clientWidth / container.clientHeight : 1.5);
      const viewH = 2 * 15 * Math.tan((45 * Math.PI) / 360);
      const viewW = viewH * aspect;
      const cols = Math.max(1, Math.ceil(Math.sqrt(numDice * aspect)));
      const rows = Math.max(1, Math.ceil(numDice / cols));
      const cellW = (viewW * 0.94) / cols;
      const cellH = (viewH * 0.9) / rows;
      const baseRadius = (numDice <= 1 ? 3.5 : numDice <= 3 ? 2.8 : numDice <= 6 ? 2.2 : 1.7) * (tabletopMode ? 0.68 : 1); // mesa=tela: dados menores, numero legivel
      const radius = Math.min(baseRadius, cellW / 2.15, cellH / 2.15);

      const isD100 = sides === 100;

      const skin = skinRef.current;
      const userColor = new THREE.Color(colorRef.current);
      let material;

      if (skin === 'metal') {
        material = new THREE.MeshStandardMaterial({
          color: userColor,
          roughness: 0.15,
          metalness: 0.9,
          flatShading: true,
        });
      } else if (skin === 'cristal') {
        material = new THREE.MeshPhysicalMaterial({
          color: userColor,
          roughness: 0.05,
          metalness: 0.1,
          transmission: 0.9,
          opacity: 1,
          transparent: true,
          ior: 1.5,
          thickness: 2,
          flatShading: true,
        });
      } else if (skin === 'magma') {
        material = new THREE.MeshStandardMaterial({
          color: 0x111111,
          emissive: userColor,
          emissiveIntensity: 0.8,
          roughness: 0.9,
          metalness: 0.1,
          flatShading: true,
        });
      } else {
        // Padrao
        material = new THREE.MeshStandardMaterial({
          color: userColor,
          roughness: 0.3,
          metalness: 0.2,
          flatShading: true,
        });
      }

      if (sides === 2 && skin === 'padrao') {
        material.color.setHex(0xaaaaaa);
        material.metalness = 1.0;
      }

      currentRollData = {
        sides,
        modifier,
        mode,
        rolls: [],
        isSecret,
        label: forcedLabel,
      };
      console.log(
        `🎲 Rolling ${numDice}d${sides} (quantity=${quantity}, mode=${mode})`
      );

      function createDiceGeometry(sides, radius) {
        switch (sides) {
          case 2:
            return new THREE.CylinderGeometry(radius, radius, 0.4, 32);
          case 4:
            return new THREE.TetrahedronGeometry(radius, 0);
          case 6:
            return new THREE.BoxGeometry(
              radius * 1.2,
              radius * 1.2,
              radius * 1.2
            );
          case 8:
            return new THREE.OctahedronGeometry(radius, 0);
          case 10:
            return createD10Geometry(radius);
          case 12:
            return new THREE.DodecahedronGeometry(radius, 0);
          case 20:
            return new THREE.IcosahedronGeometry(radius, 0);
          case 100:
            return new THREE.IcosahedronGeometry(radius, 1) // d100: 80 faces (era 320), bem menos labels/draw calls;
          default:
            return new THREE.BoxGeometry(radius, radius, radius);
        }
      }

      // Compartilhado entre os dados do mesmo tipo nesta rolagem:
      // geometria, faces, texturas, materiais e plano do label uma vez so.
      const sharedGeometry = createDiceGeometry(sides, radius);
      const sharedFacesData = getFacesData(sharedGeometry).filter(
        (f) => sides !== 2 || Math.abs(f.normal.y) > 0.9
      );
      const textureCache = {};
      const labelMaterialCache = {};
      let sharedLabelSize = sides === 2 ? radius * 1.8 : radius * 0.9;
      if (sides === 4) sharedLabelSize = radius * 1.0;
      if (sides === 12) sharedLabelSize = radius * 0.7;
      if (sides === 20) sharedLabelSize = radius * 0.6;
      if (isD100) sharedLabelSize = radius * 0.35;
      const sharedPlaneGeometry = new THREE.PlaneGeometry(sharedLabelSize, sharedLabelSize);
      for (let d = 0; d < numDice; d++) {
        let dieGroup = new THREE.Group();
        scene.add(dieGroup);
        // Each die gets its OWN geometry instance to avoid shared state issues
        const dieGeometry = sharedGeometry;
        const dieMesh = new THREE.Mesh(dieGeometry, material);
        dieGroup.add(dieMesh);

        const dieFacesData = sharedFacesData;

        const getCachedTexture = (val, alt) => {
          const key = `${val}-${alt}`;
          if (!textureCache[key])
            textureCache[key] = createDiceTexture(val.toString(), alt);
          return textureCache[key];
        };

        const rawRoll = Math.floor(Math.random() * sides) + 1;
        let values = [];
        if (sides <= 20) {
          for (let i = 1; i <= sides; i++) values.push(i);
        } else if (sides === 100) {
          // Fill at least 1-100
          for (let i = 1; i <= 100; i++) values.push(i);
          // Fill remaining faces with random numbers
          while (values.length < dieFacesData.length) {
            values.push(Math.floor(Math.random() * 100) + 1);
          }
        }
        values = values.sort(() => Math.random() - 0.5);
        // d100 detalhe 1 tem 80 faces: garante o resultado entre elas.
        const rawIdx = values.indexOf(rawRoll);
        if (rawIdx >= dieFacesData.length) {
          const swapIdx = Math.floor(Math.random() * dieFacesData.length);
          values[rawIdx] = values[swapIdx];
          values[swapIdx] = rawRoll;
        }

        let targetNormal = new THREE.Vector3();
        dieFacesData.forEach((f, idx) => {
          if (idx >= values.length) return;
          const val = values[idx];
          const tex = getCachedTexture(val, sides === 2);
          const planeMat =
            labelMaterialCache[val] ||
            (labelMaterialCache[val] = new THREE.MeshBasicMaterial({
              map: tex,
              transparent: true,
              opacity: 0.95,
              depthWrite: false,
              color: 0xffffff,
            }));
          const plane = new THREE.Mesh(sharedPlaneGeometry, planeMat);
          plane.position.copy(f.center).multiplyScalar(1.01);
          plane.lookAt(f.center.clone().add(f.normal));
          dieGroup.add(plane);
          if (val === rawRoll) targetNormal.copy(f.normal);
        });

        currentRollData.rolls.push(rawRoll);
        let velocity = new THREE.Vector3(
          (Math.random() - 0.5) * 0.5,
          (Math.random() - 0.5) * 0.5,
          (Math.random() - 0.5) * 0.5
        );
        // Posicao final em grade; nasce deslocado e quica nas bordas da tela.
        const col = d % cols;
        const row = Math.floor(d / cols);
        const rowCount = Math.min(cols, numDice - row * cols);
        const homeX = (col - (rowCount - 1) / 2) * cellW;
        const homeY = ((rows - 1) / 2 - row) * cellH;
        const boundsX = Math.max(0, viewW / 2 - radius);
        const boundsY = Math.max(0, viewH / 2 - radius);
        dieGroup.position.x = Math.max(-boundsX, Math.min(boundsX, homeX + (Math.random() - 0.5) * cellW));
        dieGroup.position.y = Math.max(-boundsY, Math.min(boundsY, homeY + (Math.random() - 0.5) * cellH));
        const posVel = { x: (Math.random() - 0.5) * 0.3, y: (Math.random() - 0.5) * 0.3 }; // dado menor, quique mais vivo
        if (numDice > 1) velocity.x += (d - (numDice - 1) / 2) * 0.05;

        // Calculate target rotation to make the rolled face point to the camera (Z axis)
        const targetQuaternion = new THREE.Quaternion().setFromUnitVectors(
          targetNormal.clone().normalize(),
          new THREE.Vector3(0, 0, 1)
        );
        // Add a bit of random spin around the target axis for variety
        const randomSpin = new THREE.Quaternion().setFromAxisAngle(
          new THREE.Vector3(0, 0, 1),
          Math.random() * Math.PI * 2
        );
        targetQuaternion.premultiply(randomSpin);

        activeDice.push({
          group: dieGroup,
          home: { x: homeX, y: homeY },
          posVel,
          boundsX,
          boundsY,
          targetNormal,
          targetQuaternion,
          velocity,
          id: d,
          rawRoll,
        });
      }
      rollStartTime = performance.now();
      const audio = new Audio(
        'js/components/dice_roller/Rolling Dice - Sound effect.mp3'
      );
      audio.volume = 0.5;
      audio.play().catch(() => {});
    }

    function onRollComplete() {
      const {
        sides,
        modifier,
        mode,
        rolls,
        isSecret,
        label: currentLabel,
      } = currentRollData;
      let finalRaw;
      let rollTextExtra = '';
      if (mode === 'vantagem') {
        finalRaw = Math.max(...rolls);
        rollTextExtra = ` (Vant: ${rolls[0]}, ${rolls[1]})`;
      } else if (mode === 'desvantagem') {
        finalRaw = Math.min(...rolls);
        rollTextExtra = ` (Desv: ${rolls[0]}, ${rolls[1]})`;
      } else if (rolls.length > 1) {
        // Multiple dice: sum them all
        finalRaw = rolls.reduce((a, b) => a + b, 0);
        rollTextExtra = ` [${rolls.join(' + ')}]`;
      } else {
        finalRaw = rolls[0];
      }

      const finalResult = finalRaw + modifier;
      let modStr =
        modifier !== 0 ? (modifier > 0 ? `+${modifier}` : `${modifier}`) : '';
      const qLabel = rolls.length > 1 ? `${rolls.length}d` : `d`;
      const formulaStr = `${qLabel}${sides}${modStr}${rollTextExtra}`;
      const labelText = currentLabel
        ? `${currentLabel} (${formulaStr})`
        : formulaStr;

      if (diceLabelRef.current) {
        diceLabelRef.current.textContent = currentLabel
          ? `${currentLabel}: ${formulaStr} = ${finalResult}`
          : `${formulaStr} = ${finalResult}`;
      }

      rollDice(sides, finalResult, labelText.trim(), isSecret);

      if (tabletopMode) {
        hiderTimeoutRef.current = setTimeout(() => {
          setTabletopActive(false);
          activeDice.forEach((d) => scene.remove(d.group));
          activeDice = [];
        }, 2200);
      }
    }

    window._dmRollTrigger = rollActiveDice;
    window._dmCurrentQuantity = 1; // Will be updated by React state sync

    return () => {
      console.log('🎲 [DiceRoller] Cleaning up 3D Engine...');
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      window._dmRollTrigger = null;
      if (container && renderer.domElement)
      scene.traverse((obj) => {
        obj.geometry?.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (!m) return;
          Object.values(m).forEach((v) => v?.isTexture && v.dispose());
          m.dispose();
        });
      });
      if (sceneCacheRef.current && sceneCacheRef.current.resizeObserver) sceneCacheRef.current.resizeObserver.disconnect();
          sceneCacheRef.current = null;
          renderer.dispose();
      if (typeof renderer.forceContextLoss === 'function') {
        renderer.forceContextLoss();
      }
        container.removeChild(renderer.domElement);
    };
  }, [tabletopMode]);
  // Cache da cena: ao fechar/abrir, reaproveita renderer/cena e so move o canvas
  // para o novo container (modal <-> bandeja), ajustando o tamanho. Render pausa fechado.
  React.useEffect(() => {
    renderPausedRef.current = !isRollingModalOpen && !tabletopActive;
    const cache = sceneCacheRef.current; const container = canvasContainerRef.current;
    if (cache && container && cache.renderer.domElement.parentElement !== container) {
      container.appendChild(cache.renderer.domElement);
      const w = container.clientWidth || 600; const h = container.clientHeight || 400;
      cache.renderer.setSize(w, h); cache.camera.aspect = w / h; cache.camera.updateProjectionMatrix();
      if (cache.resizeObserver) { cache.resizeObserver.disconnect(); cache.resizeObserver.observe(container); }
      cache.renderer.render(cache.scene, cache.camera);
    }
  }, [isRollingModalOpen, tabletopActive]);

  // Keep global quantity ref in sync with React state
  React.useEffect(() => {
    window._dmCurrentQuantity = localQuantity;
  }, [localQuantity]);

  // Handle external triggers
  const mountTimeRef = React.useRef(Date.now());
  const handledExternalRollRef = React.useRef(externalRoll?.timestamp || null);
  React.useEffect(() => {
    if (
      externalRoll &&
      window._dmRollTrigger &&
      handledExternalRollRef.current !== externalRoll.timestamp
    ) {
      handledExternalRollRef.current = externalRoll.timestamp;
      // Só executa se a rolagem foi disparada DEPOIS da montagem deste componente e for recente (< 3 segundos)
      const isFresh =
        externalRoll.timestamp &&
        externalRoll.timestamp >= mountTimeRef.current - 500 &&
        Date.now() - externalRoll.timestamp < 3500;
      if (isFresh) {
        window._dmRollTrigger(
          externalRoll.sides,
          externalRoll.secret,
          externalRoll.modifier,
          externalRoll.mode,
          (externalRoll.quantity > 20 ? (window.alert('Limite de dados: no máximo 20 dados por rolagem. A quantidade foi reduzida para 20.'), 20) : externalRoll.quantity || 1),
          externalRoll.label || ''
        );
      }
    }
  }, [externalRoll, isRollingModalOpen, tabletopMode]);

  return (
    <React.Fragment>
      {[
        // 1. MODAL VERSION
        isRollingModalOpen && (
          <div
            key={'modal-overlay'}
            className={
              'fixed inset-0 z-[600] flex items-center justify-center bg-slate-950/90 backdrop-blur-sm pointer-events-auto'
            }
          >
            {[
              <button
                key={'close'}
                onClick={() => setRollingModalOpen(false)}
                className={
                  'absolute top-6 right-6 text-white text-3xl font-black hover:text-red-500 z-[110] cursor-pointer'
                }
              >
                {'× Fechar'}
              </button>,
              <main
                key={'main'}
                className={
                  'bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl items-center flex flex-col gap-6'
                }
              >
                {[
                  <header key={'header'} className={'text-center'}>
                    {[
                      <h1 key="k795-23"
                        className={
                          'text-4xl font-black bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent uppercase tracking-widest'
                        }
                      >
                        {'Rolador de Dados'}
                      </h1>,
                    ]}
                  </header>,
                  <section
                    key={'display'}
                    className={'display-section flex flex-col items-center'}
                  >
                    {[
                      <div
                        key={'display-box'}
                        className={'dice-display relative'}
                        style={{ height: '250px', width: '320px' }}
                      >
                        {[
                          <div
                            key={'canvas'}
                            ref={canvasContainerRef}
                            className={'absolute inset-0 z-10'}
                          />,
                        ]}
                      </div>,
                      <div
                        key={'label'}
                        ref={diceLabelRef}
                        className={
                          'dice-label mt-4 text-purple-400 font-bold tracking-widest text-lg uppercase h-8'
                        }
                      >
                        {'Escolha o dado'}
                      </div>,
                    ]}
                  </section>,
                  <section
                    key={'controls'}
                    className={
                      'controls relative z-[120] flex flex-col items-center gap-5 mt-4 w-full'
                    }
                  >
                    {[
                      <div
                        key={'customization'}
                        className={
                          'w-full bg-slate-950/80 border border-indigo-500/30 rounded-2xl p-3 flex flex-col sm:flex-row gap-4 items-center justify-around shadow-inner'
                        }
                      >
                        {[
                          <div key="k847-27" className={'flex items-center gap-3'}>
                            {[
                              <span key="k849-31"
                                className={
                                  'text-[10px] font-black text-indigo-400 uppercase tracking-widest'
                                }
                              >
                                {'🎨 Material:'}
                              </span>,
                              <select key="k856-31"
                                value={diceSkin}
                                onChange={(e) => setDiceSkin(e.target.value)}
                                className={
                                  'bg-slate-900 border border-slate-700 text-white text-xs font-bold rounded-lg px-3 py-1.5 outline-none focus:border-indigo-500'
                                }
                              >
                                {[
                                  <option key="k864-35" value={'padrao'}>
                                    {'Plástico Padrão'}
                                  </option>,
                                  <option key="k867-35" value={'metal'}>
                                    {'Aço Polido'}
                                  </option>,
                                  <option key="k870-35" value={'cristal'}>
                                    {'Cristal Mágico'}
                                  </option>,
                                  <option key="k873-35" value={'magma'}>
                                    {'Magma Fervente'}
                                  </option>,
                                ]}
                              </select>,
                            ]}
                          </div>,
                          <div key="k880-27" className={'flex items-center gap-3'}>
                            {[
                              <span key="k882-31"
                                className={
                                  'text-[10px] font-black text-indigo-400 uppercase tracking-widest'
                                }
                              >
                                {'🖌️ Cor do Dado:'}
                              </span>,
                              <div key="k889-31"
                                className={
                                  'relative w-8 h-8 rounded-full overflow-hidden border-2 border-slate-700 hover:border-indigo-500 transition-colors'
                                }
                              >
                                {[
                                  <input key="k895-35"
                                    type={'color'}
                                    value={diceColor}
                                    onChange={(e) =>
                                      setDiceColor(e.target.value)
                                    }
                                    className={
                                      'absolute -top-2 -left-2 w-12 h-12 cursor-pointer bg-transparent'
                                    }
                                  />,
                                ]}
                              </div>,
                            ]}
                          </div>,
                        ]}
                      </div>,

                      <div
                        key={'qty-section'}
                        className={
                          'w-full bg-slate-950/60 border border-amber-500/20 rounded-2xl p-4 flex flex-col gap-3'
                        }
                      >
                        {[
                          <p
                            key={'qty-title'}
                            className={
                              'text-[9px] font-black text-amber-500 uppercase tracking-[0.3em] text-center'
                            }
                          >
                            {'Quantos dados rodar?'}
                          </p>,
                          <div
                            key={'qty-btns'}
                            className={'flex gap-2 justify-center'}
                          >
                            {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                              <button
                                key={n}
                                onClick={() => setLocalQuantity(n)}
                                className={
                                  n === localQuantity
                                    ? 'w-10 h-10 rounded-xl font-black text-sm border-2 bg-amber-500 border-amber-400 text-slate-900 shadow-[0_0_12px_rgba(245,158,11,0.5)] scale-110 transition-all'
                                    : 'w-10 h-10 rounded-xl font-black text-sm border-2 bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:border-amber-500/50 transition-all'
                                }
                              >
                                {n}
                              </button>
                            ))}
                          </div>,
                        ]}
                      </div>,

                      <div
                        key={'dice-grid'}
                        className={'grid grid-cols-4 gap-3 w-full'}
                      >
                        {[2, 4, 6, 8, 10, 12, 20, 100].map((s) => (
                          <button
                            key={s}
                            onClick={() => {
                              if (window._dmRollTrigger)
                                window._dmRollTrigger(
                                  s,
                                  localSecret,
                                  null,
                                  null,
                                  localQuantity
                                );
                            }}
                            className={
                              'dice-btn bg-slate-800 hover:bg-amber-600 border border-slate-700 hover:border-amber-400 text-white font-black py-4 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all active:scale-95'
                            }
                          >
                            {[
                              localQuantity > 1 ? (
                                <span
                                  key={'formula'}
                                  className={
                                    'text-amber-300 text-[10px] font-black leading-none'
                                  }
                                >
                                  {localQuantity + 'd' + s}
                                </span>
                              ) : (
                                <span
                                  key={'d'}
                                  className={'text-slate-400 text-[10px]'}
                                >
                                  {'D'}
                                </span>
                              ),
                              <span
                                key={'num'}
                                className={'text-xl leading-none'}
                              >
                                {s}
                              </span>,
                            ]}
                          </button>
                        ))}
                      </div>,

                      <div
                        key={'options'}
                        className={
                          'flex flex-col sm:flex-row gap-4 w-full items-center justify-center'
                        }
                      >
                        {[
                          <div
                            key={'modes'}
                            className={
                              'flex gap-4 bg-slate-950/50 p-2 px-4 rounded-2xl border border-slate-800'
                            }
                          >
                            {[
                              <label
                                key={'norm'}
                                className={
                                  'flex items-center gap-2 cursor-pointer text-slate-400 hover:text-white'
                                }
                              >
                                {[
                                  <input key="k1019-35"
                                    type={'radio'}
                                    name={'rollMode'}
                                    value={'normal'}
                                    checked={localRollMode === 'normal'}
                                    onChange={() => setLocalRollMode('normal')}
                                    className={'accent-purple-500'}
                                  />,
                                  <span key={'txt'}>{'Normal'}</span>,
                                ]}
                              </label>,
                              <label
                                key={'vant'}
                                className={
                                  'flex items-center gap-2 cursor-pointer text-slate-400 hover:text-white'
                                }
                              >
                                {[
                                  <input key="k1037-35"
                                    type={'radio'}
                                    name={'rollMode'}
                                    value={'vantagem'}
                                    checked={localRollMode === 'vantagem'}
                                    onChange={() =>
                                      setLocalRollMode('vantagem')
                                    }
                                    className={'accent-purple-500'}
                                  />,
                                  <span key={'txt'}>{'Vantagem'}</span>,
                                ]}
                              </label>,
                              <label
                                key={'desv'}
                                className={
                                  'flex items-center gap-2 cursor-pointer text-slate-400 hover:text-white'
                                }
                              >
                                {[
                                  <input key="k1057-35"
                                    type={'radio'}
                                    name={'rollMode'}
                                    value={'desvantagem'}
                                    checked={localRollMode === 'desvantagem'}
                                    onChange={() =>
                                      setLocalRollMode('desvantagem')
                                    }
                                    className={'accent-purple-500'}
                                  />,
                                  <span key={'txt'}>{'Desvantagem'}</span>,
                                ]}
                              </label>,
                              <label
                                key={'secret'}
                                className={
                                  'flex items-center gap-2 cursor-pointer ml-4 border-l border-slate-700 pl-4 text-purple-500 hover:text-purple-400'
                                }
                              >
                                <input
                                  type={'checkbox'}
                                  checked={localSecret}
                                  onChange={(e) =>
                                    setLocalSecret(e.target.checked)
                                  }
                                  className={'accent-purple-500'}
                                />
                                <span
                                  key={'txt'}
                                  className={'font-bold text-xs uppercase'}
                                >
                                  {characterName &&
                                  characterName.toLowerCase() === 'mestre'
                                    ? 'Oculto'
                                    : 'Privado'}
                                </span>
                              </label>,
                            ]}
                          </div>,
                          <div
                            key={'mod-box'}
                            className={
                              'modifiers flex items-center gap-3 bg-slate-950/50 p-2 px-4 rounded-2xl border border-slate-800'
                            }
                          >
                            {[
                              <label
                                key={'lbl'}
                                className={
                                  'text-slate-400 text-sm font-bold uppercase tracking-wider'
                                }
                              >
                                {'Bonus:'}
                              </label>,
                              <div
                                key={'inp'}
                                className={
                                  'flex items-center bg-slate-800 rounded-lg overflow-hidden border border-slate-700'
                                }
                              >
                                {[
                                  <button
                                    key={'sub'}
                                    onClick={() =>
                                      setLocalModifier((m) => m - 1)
                                    }
                                    className={
                                      'px-3 py-1 hover:bg-slate-700 text-white font-black'
                                    }
                                  >
                                    {'-'}
                                  </button>,
                                  <input
                                    key={'val'}
                                    ref={modifierRef}
                                    type={'number'}
                                    value={localModifier}
                                    readOnly={true}
                                    className={
                                      'w-10 bg-transparent text-center text-white font-black outline-none'
                                    }
                                  />,
                                  <button
                                    key={'add'}
                                    onClick={() =>
                                      setLocalModifier((m) => m + 1)
                                    }
                                    className={
                                      'px-3 py-1 hover:bg-slate-700 text-white font-black'
                                    }
                                  >
                                    {'+'}
                                  </button>,
                                ]}
                              </div>,
                            ]}
                          </div>,
                        ]}
                      </div>,
                    ]}
                  </section>,
                ]}
              </main>,
            ]}
          </div>
        ),

        // 2. TABLETOP VERSION (Dice Buttons + 3D Canvas)
        tabletopMode && (
          <React.Fragment key={'tabletop-fragment'}>
            {[
              // 3D Canvas Layer
              !isRollingModalOpen && (
                <div
                  key={'tabletop-canvas'}
                  className={`fixed inset-0 z-[250] pointer-events-none transition-all duration-1000 ${tabletopActive ? 'opacity-100' : 'opacity-0'}`}
                >
                  {[
                    <div
                      key={'canvas'}
                      ref={canvasContainerRef}
                      className={'absolute inset-0 w-full h-full'}
                    />,
                    <div
                      key={'label'}
                      ref={diceLabelRef}
                      className={
                        'dice-label absolute top-20 left-1/2 -translate-x-1/2 z-20 pointer-events-none bg-slate-900/80 border border-purple-500/40 rounded-full px-4 py-1 text-purple-300 font-bold tracking-widest text-sm uppercase whitespace-nowrap'
                      }
                    />,
                  ]}
                </div>
              ),

              // Quick Bar (Dice Buttons at the bottom) - Apenas se o mapa estiver aberto
              isBattlemapOpen && (
                <div
                  key={'quick-bar'}
                  className={
                    'fixed top-24 left-4 z-[300] flex flex-col gap-2 p-2 bg-slate-900/80 backdrop-blur-xl border border-slate-700/50 rounded-2xl shadow-2xl pointer-events-auto'
                  }
                >
                  {[
                    [4, 6, 8, 10, 12, 20].map((s) => (
                      <button
                        key={s}
                        onClick={() => {
                          if (window._dmRollTrigger)
                            window._dmRollTrigger(
                              s,
                              localSecret,
                              localModifier,
                              localRollMode,
                              localQuantity
                            );
                        }}
                        className={
                          'w-10 h-10 md:w-12 md:h-12 flex flex-col items-center justify-center bg-slate-800 hover:bg-amber-600 border border-slate-700 hover:border-amber-400 rounded-xl text-white transition-all active:scale-90'
                        }
                      >
                        {[
                          <span key="k1218-27"
                            className={
                              'text-[8px] text-slate-400 font-black uppercase'
                            }
                          >{`d${s}`}</span>,
                          <span key="k1223-27"
                            className={
                              'text-sm md:text-lg font-black leading-none'
                            }
                          >
                            {s}
                          </span>,
                        ]}
                      </button>
                    )),
                    <div key="k1233-21" className={'h-px bg-slate-700 my-1 w-full'} />,
                    <button key="k1234-21"
                      onClick={() => setRollingModalOpen(true)}
                      className={
                        'w-10 h-10 md:w-12 md:h-12 flex items-center justify-center bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all'
                      }
                    >
                      {'🎲+'}
                    </button>,
                  ]}
                </div>
              ),
            ]}
          </React.Fragment>
        ),

        <div
          key={'balloons'}
          className={
            'fixed bottom-24 right-6 z-50 flex flex-col-reverse gap-3 pointer-events-none'
          }
        >
          {visibleRolls.map((roll) => (
            <div
              key={roll.id || Math.random()}
                onClick={() => setVisibleRolls(prev => prev.filter(r => r.id !== roll.id))}
                title='Clique para descartar'
              className={
                'bg-slate-900/95 border-2 border-amber-500 p-5 rounded-2xl shadow-2xl animate-bounce-in min-w-[140px] pointer-events-auto cursor-pointer'
              }
            >
              <div
                key={'h'}
                className={
                  'flex justify-between mb-1 border-b border-slate-800 pb-2'
                }
              >
                <span
                  key={'p'}
                  className={
                    'text-[10px] font-black text-amber-500 uppercase flex flex-col'
                  }
                >
                  <span key={'player'}>
                    {roll.playerName === characterName
                      ? 'Você'
                      : roll.playerName}
                  </span>
                  {roll.label ? (
                    <span
                      key={'label'}
                      className={
                        'bg-amber-500/10 text-amber-300 px-1 rounded-md'
                      }
                    >
                      {roll.label}
                    </span>
                  ) : null}
                </span>
                <span
                  key={'s'}
                  className={
                    'text-[10px] text-slate-500 font-mono bg-slate-800 px-2 py-1 rounded-md'
                  }
                >{`D${roll.sides}`}</span>
              </div>
              <p
                key={'r'}
                className={'text-4xl mt-2 font-black text-center text-white'}
              >
                {roll.result}
              </p>
            </div>
          ))}
        </div>,
      ]}
    </React.Fragment>
  );
}

// Memoizado (perf rodada 2): evita re-render quando as props nao mudam.
export const DiceRoller = React.memo(DiceRollerBase);
