import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { frontLabel, backLabel } from './label.js'

const BW = 1.0, BH = 1.48, BD = 0.44

function noise3(x, y, z) { // cheap smooth-ish value noise
  return Math.sin(x * 12.9 + y * 4.1) * Math.cos(y * 7.3 - z * 3.7) * 0.5 + Math.sin(z * 9.1 + x * 5.3) * 0.5
}
const sstep = (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x) }

export function bagGeometry() {
  const g = new THREE.BoxGeometry(BW, BH, BD, 28, 56, 14)
  const p = g.attributes.position; const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const xn = v.x / (BW / 2), yn = (v.y + BH / 2) / BH, zn = v.z / (BD / 2)
    // soft pillow bulge on the big faces, flatter at the base gusset
    const bul = Math.cos(xn * Math.PI / 2) * Math.sin(Math.min(1, yn * 1.15) * Math.PI * 0.95)
    v.z = zn * (BD / 2) * (0.82 + 0.28 * bul)
    // rounded vertical edges
    v.x *= 1 - 0.06 * Math.pow(Math.abs(zn), 3)
    // heat-sealed top: thickness collapses to a crimp
    const seal = sstep(0.78, 0.9, yn)
    v.z *= 1 - seal * 0.95
    v.x *= 1 + seal * 0.015
    // folded-over top corners
    if (yn > 0.93) v.y -= Math.pow(Math.abs(xn), 6) * 0.02
    // paper crinkle
    const n = noise3(v.x * 2.1, v.y * 1.7, v.z * 3.0)
    v.z += Math.sign(v.z || 1) * n * 0.008 * (1 - seal)
    v.x += n * 0.004
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return g
}

let paperBump = null
function bumpTex() {
  if (paperBump) return paperBump
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d')
  const im = x.createImageData(256, 256)
  for (let i = 0; i < im.data.length; i += 4) { const n = 128 + (Math.random() - 0.5) * 70; im.data[i] = im.data[i + 1] = im.data[i + 2] = n; im.data[i + 3] = 255 }
  x.putImageData(im, 0, 0)
  paperBump = new THREE.CanvasTexture(c); paperBump.wrapS = paperBump.wrapT = THREE.RepeatWrapping; paperBump.repeat.set(3, 4)
  return paperBump
}

export function bagMesh(product, renderer) {
  const aniso = renderer ? renderer.capabilities.getMaxAnisotropy() : 4
  const mk = (canvas) => { const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t }
  const base = { roughness: 0.82, metalness: 0, bumpMap: bumpTex(), bumpScale: 0.6, sheen: 0.25, sheenRoughness: 0.8, sheenColor: new THREE.Color('#fff7ea') }
  const plain = new THREE.MeshPhysicalMaterial({ ...base, color: new THREE.Color(product.bag.paper) })
  const front = new THREE.MeshPhysicalMaterial({ ...base, map: mk(frontLabel(product)) })
  const back = new THREE.MeshPhysicalMaterial({ ...base, map: mk(backLabel(product)) })
  const mesh = new THREE.Mesh(bagGeometry(), [plain, plain, plain, plain, front, back])
  mesh.castShadow = true
  return mesh
}

// A small studio: warm low sun, long hard shadow on an ivory floor (the same light as the café photos).
export function createBagStage(canvas, { interactive = true, transparent = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !interactive })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.86
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap
  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.32
  const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 50); cam.position.set(0, 0.35, 4.6); cam.lookAt(0, 0.05, 0)
  const sun = new THREE.DirectionalLight('#ffe9cc', 2.6); sun.position.set(-3.2, 2.6, 2.2); sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -6; sun.shadow.camera.right = 6; sun.shadow.camera.top = 6; sun.shadow.camera.bottom = -6; sun.shadow.camera.far = 30; sun.shadow.bias = -0.0004; sun.shadow.radius = 3
  scene.add(sun, new THREE.HemisphereLight('#fff6e8', '#b8a588', 0.45))
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ color: '#3b2a1c', opacity: 0.28 }))
  floor.rotation.x = -Math.PI / 2; floor.position.y = -BH / 2; floor.receiveShadow = true; scene.add(floor)
  const pivot = new THREE.Group(); pivot.position.x = -0.12; scene.add(pivot)
  let mesh = null, raf = 0, target = { y: -0.3, x: 0 }, cur = { y: -0.3, x: 0 }, home = -0.3, drag = null, idle = true, visible = true, w = 1, h = 1

  function set(product) {
    if (mesh) { pivot.remove(mesh); mesh.geometry.dispose(); mesh.material.forEach((m) => { m.map?.dispose(); m.dispose() }) }
    mesh = bagMesh(product, renderer); pivot.add(mesh)
  }
  function resize() {
    const r = canvas.getBoundingClientRect(); w = Math.max(1, r.width); h = Math.max(1, r.height)
    renderer.setSize(w, h, false); cam.aspect = w / h
    cam.position.z = w / h < 0.8 ? 5.6 : 4.6
    cam.updateProjectionMatrix()
  }
  function frame(t) {
    raf = requestAnimationFrame(frame)
    if (!visible) return
    if (idle && !drag) target.y = home + Math.sin(t / 2600) * 0.45
    cur.y += (target.y - cur.y) * 0.08; cur.x += (target.x - cur.x) * 0.08
    pivot.rotation.y = cur.y; pivot.rotation.x = cur.x
    pivot.position.y = Math.sin(t / 1400) * 0.012
    renderer.render(scene, cam)
  }
  const down = (e) => { drag = { x: e.clientX, y: e.clientY, ry: target.y, rx: target.x }; idle = false; canvas.setPointerCapture?.(e.pointerId) }
  const move = (e) => { if (!drag) return; target.y = drag.ry + (e.clientX - drag.x) * 0.012; target.x = Math.max(-0.35, Math.min(0.35, drag.rx + (e.clientY - drag.y) * 0.004)) }
  const up = () => { if (!drag) return; drag = null; setTimeout(() => { home = target.y - Math.sin(performance.now() / 2600) * 0.45; idle = true }, 2500) }
  if (interactive) {
    canvas.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up)
    canvas.style.touchAction = 'pan-y'
  }
  const ro = new ResizeObserver(resize); ro.observe(canvas)
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(canvas)
  resize()
  return {
    set, renderer, scene, cam, pivot,
    start() { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame) },
    renderOnce(rotY = -0.35) { pivot.rotation.set(0, rotY, 0); renderer.render(scene, cam) },
    dispose() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect()
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up)
      if (mesh) { mesh.geometry.dispose(); mesh.material.forEach((m) => { m.map?.dispose(); m.dispose() }) }
      pmrem.dispose(); renderer.dispose()
    }
  }
}
