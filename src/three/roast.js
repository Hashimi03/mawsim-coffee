import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

// Roast colours sampled from a real roast: green, straw, cinnamon, light brown (our drop).
const STOPS = [
  [0.0, '#8f9a6a'], [0.22, '#b9b07a'], [0.42, '#c79a5c'], [0.62, '#9a6238'], [0.8, '#6e3f22'], [1.0, '#55301a']
]
const cols = STOPS.map(([p, c]) => [p, new THREE.Color(c)])
function roastColor(p, out) {
  for (let i = 1; i < cols.length; i++) if (p <= cols[i][0]) { const [a, ca] = cols[i - 1], [b, cb] = cols[i]; return out.copy(ca).lerp(cb, (p - a) / (b - a)) }
  return out.copy(cols[cols.length - 1][1])
}

export function beanGeometry() {
  const g = new THREE.SphereGeometry(1, 36, 24)
  const p = g.attributes.position; const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    let { x, y, z } = v
    x *= 0.66; z *= 0.46
    if (z > 0) z *= 0.62 // flat face
    // the centre cut: an S-shaped groove along the flat face
    const along = Math.sqrt(Math.max(0, 1 - y * y))
    const off = x - 0.07 * Math.sin(y * 3.0)
    const groove = Math.exp(-Math.pow(off / 0.075, 2)) * along
    if (z > 0) z -= 0.2 * groove * Math.min(1, z * 6 + 0.25)
    // slight asymmetry so they don't look machined
    x += 0.04 * y * y; z += 0.03 * Math.sin(x * 4)
    p.setXYZ(i, x, y, z)
  }
  g.computeVertexNormals()
  return g
}

function mottle() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d')
  x.fillStyle = '#e8e8e8'; x.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '60,50,40'},${Math.random() * 0.09})`; const r = 2 + Math.random() * 14; x.beginPath(); x.arc(Math.random() * 256, Math.random() * 256, r, 0, 7); x.fill() }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t
}

export function createRoastScene(canvas, { count = 520 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace
  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.5
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 100); cam.position.set(0, 1.6, 11); cam.lookAt(0, 0, 0)
  const key = new THREE.DirectionalLight('#ffe2bd', 2.4); key.position.set(-5, 6, 4)
  const rim = new THREE.DirectionalLight('#ffd7a8', 1.2); rim.position.set(6, 2, -5)
  scene.add(key, rim, new THREE.HemisphereLight('#fff5e6', '#5a4030', 0.6))

  const geo = beanGeometry()
  const mat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', map: mottle(), roughness: 0.8, metalness: 0, clearcoat: 0, clearcoatRoughness: 0.35 })
  const mesh = new THREE.InstancedMesh(geo, mat, count)
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  scene.add(mesh)

  const seeds = Array.from({ length: count }, (_, i) => {
    const r = 1.2 + Math.pow(Math.random(), 0.7) * 3.6
    return {
      r, a: Math.random() * Math.PI * 2, y: (Math.random() - 0.5) * 3.4 * (1 - r / 7),
      sp: (0.12 + Math.random() * 0.2) * (Math.random() < 0.5 ? 1 : 1.15),
      bob: Math.random() * Math.PI * 2,
      rot: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
      spin: new THREE.Vector3((Math.random() - 0.5) * 1.6, (Math.random() - 0.5) * 1.6, (Math.random() - 0.5) * 1.6),
      s: 0.13 + Math.random() * 0.05,
      crack: 0.66 + Math.random() * 0.16, // when this bean pops
      shade: 0.86 + Math.random() * 0.22
    }
  })

  // chaff: thin papery flakes released after first crack
  const chN = 260; const chPos = new Float32Array(chN * 3); const chSeed = []
  for (let i = 0; i < chN; i++) { chSeed.push({ a: Math.random() * 6.28, r: 1 + Math.random() * 4, y: -2 + Math.random() * 4, v: 0.2 + Math.random() * 0.5 }) }
  const chGeo = new THREE.BufferGeometry(); chGeo.setAttribute('position', new THREE.BufferAttribute(chPos, 3))
  const chMat = new THREE.PointsMaterial({ color: '#d8b98c', size: 0.05, transparent: true, opacity: 0, depthWrite: false })
  const chaff = new THREE.Points(chGeo, chMat); scene.add(chaff)

  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), scl = new THREE.Vector3(), col = new THREE.Color(), tmp = new THREE.Color()
  let progress = 0, shown = 0, raf = 0, last = 0, time = 0, visible = true, running = false
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 }

  function update(dt) {
    time += dt
    shown += (progress - shown) * Math.min(1, dt * 4)
    const p = shown
    const speed = 0.55 + p * 0.9
    roastColor(p, col)
    mat.roughness = 0.82 - p * 0.32
    mat.clearcoat = Math.max(0, (p - 0.7) * 1.2)
    for (let i = 0; i < count; i++) {
      const s = seeds[i]
      s.a += s.sp * speed * dt
      const popped = p > s.crack
      const pop = popped ? Math.max(0, 1 - (p - s.crack) * 30) : 0
      const grow = 1 + Math.min(1, Math.max(0, (p - s.crack) * 8)) * 0.22
      pos.set(Math.cos(s.a) * s.r, s.y + Math.sin(time * 0.9 + s.bob) * 0.12 + pop * 0.35, Math.sin(s.a) * s.r * 0.55)
      s.rot.x += s.spin.x * dt * speed; s.rot.y += s.spin.y * dt * speed; s.rot.z += s.spin.z * dt * speed * (1 + pop * 8)
      q.setFromEuler(s.rot)
      scl.setScalar(s.s * grow)
      m4.compose(pos, q, scl); mesh.setMatrixAt(i, m4)
      tmp.copy(col).multiplyScalar(s.shade); mesh.setColorAt(i, tmp)
    }
    mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true
    const cOn = Math.max(0, Math.min(1, (p - 0.66) * 5))
    chMat.opacity = cOn * 0.8
    for (let i = 0; i < chN; i++) { const c = chSeed[i]; c.a += dt * 0.25 * speed; c.y += dt * c.v * 0.3 * cOn; if (c.y > 2.6) c.y = -2.2; chPos[i * 3] = Math.cos(c.a) * c.r; chPos[i * 3 + 1] = c.y; chPos[i * 3 + 2] = Math.sin(c.a) * c.r * 0.55 }
    chGeo.attributes.position.needsUpdate = true
    pointer.x += (pointer.tx - pointer.x) * 0.05; pointer.y += (pointer.ty - pointer.y) * 0.05
    mesh.rotation.x = 0.15 + pointer.y * 0.12; mesh.rotation.z = pointer.x * 0.06
    chaff.rotation.copy(mesh.rotation)
  }
  function frame(t) {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016); last = t
    if (!visible) return
    update(dt); renderer.render(scene, cam)
  }
  function resize() {
    const r = canvas.getBoundingClientRect(); const w = Math.max(1, r.width), h = Math.max(1, r.height)
    renderer.setSize(w, h, false); cam.aspect = w / h
    cam.position.z = w / h < 0.75 ? 17 : w / h < 1.1 ? 13.5 : 11
    cam.updateProjectionMatrix()
  }
  const ro = new ResizeObserver(resize); ro.observe(canvas)
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(canvas)
  const onMove = (e) => { pointer.tx = (e.clientX / innerWidth - 0.5) * 2; pointer.ty = (e.clientY / innerHeight - 0.5) * 2 }
  window.addEventListener('pointermove', onMove, { passive: true })
  resize(); update(0.016); renderer.render(scene, cam)
  return {
    setProgress(p) { progress = Math.max(0, Math.min(1, p)) },
    start() { if (!running) { running = true; raf = requestAnimationFrame(frame) } },
    renderStatic(p) { progress = shown = p; update(0.016); renderer.render(scene, cam) },
    dispose() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener('pointermove', onMove); geo.dispose(); mat.map.dispose(); mat.dispose(); chGeo.dispose(); chMat.dispose(); pmrem.dispose(); renderer.dispose() }
  }
}
