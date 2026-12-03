import fs from 'fs'
import { Box3, Vector3 } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'

globalThis.self = globalThis
globalThis.URL = URL
globalThis.document = {
  createElementNS: () => {
    const el = {
      style: {},
      setAttribute() {},
      getAttribute() {
        return null
      },
      addEventListener(type, cb) {
        if (type === 'error') setTimeout(() => cb?.(new Error('skip image')), 0)
      },
      removeEventListener() {},
      appendChild() {},
    }
    return el
  },
  createElement: () => ({ style: {}, width: 0, height: 0, getContext: () => null }),
}

const buf = fs.readFileSync(new URL('../public/wavy-tray.glb', import.meta.url))
const loader = new GLTFLoader()

function normalize(root) {
  root.rotation.x = -0.06
  root.updateMatrixWorld(true)
  const box = new Box3().setFromObject(root)
  const size = new Vector3()
  box.getSize(size)
  const maxSide = Math.max(size.x, size.y, size.z) || 1
  root.scale.setScalar(1.12 / maxSide)
  root.updateMatrixWorld(true)
  const box2 = new Box3().setFromObject(root)
  const center = new Vector3()
  box2.getCenter(center)
  root.position.sub(center)
  root.updateMatrixWorld(true)
  const box3 = new Box3().setFromObject(root)
  root.position.y -= box3.min.y
  root.position.y -= 0.02
  root.updateMatrixWorld(true)
}

loader.parse(
  buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength),
  '',
  (gltf) => {
    const root = cloneSkinned(gltf.scene)
    normalize(root)
    const final = new Box3().setFromObject(root)
    const fsized = new Vector3()
    final.getSize(fsized)
    console.log(
      'bounds',
      JSON.stringify({
        min: final.min.toArray().map((n) => +n.toFixed(3)),
        max: final.max.toArray().map((n) => +n.toFixed(3)),
        size: fsized.toArray().map((n) => +n.toFixed(3)),
      }),
    )

    const verts = []
    root.traverse((o) => {
      if (!o.isMesh || !o.geometry?.attributes?.position) return
      const pos = o.geometry.attributes.position
      const m = o.matrixWorld
      const v = new Vector3()
      for (let i = 0; i < pos.count; i += 1) {
        v.fromBufferAttribute(pos, i).applyMatrix4(m)
        verts.push(v.x, v.y, v.z)
      }
    })
    console.log('verts', verts.length / 3)

    const strip = []
    for (let i = 0; i < verts.length; i += 3) {
      if (Math.abs(verts[i]) < 0.06) strip.push({ y: verts[i + 1], z: verts[i + 2] })
    }
    const zmin = Math.min(...strip.map((v) => v.z))
    const zmax = Math.max(...strip.map((v) => v.z))
    console.log(
      'strip',
      strip.length,
      'z',
      +zmin.toFixed(3),
      +zmax.toFixed(3),
      'y',
      +Math.min(...strip.map((v) => v.y)).toFixed(3),
      +Math.max(...strip.map((v) => v.y)).toFixed(3),
    )

    const bins = 48
    const profile = []
    for (let i = 0; i < bins; i += 1) {
      const a = zmin + ((zmax - zmin) * i) / bins
      const b = zmin + ((zmax - zmin) * (i + 1)) / bins
      const pts = strip.filter((v) => v.z >= a && v.z < b)
      if (pts.length < 10) continue
      const ymax = Math.max(...pts.map((v) => v.y))
      profile.push({ z: (a + b) / 2, ymax, n: pts.length })
    }
    for (const p of profile) console.log(p.z.toFixed(3), p.ymax.toFixed(3))

    const valleys = []
    for (let i = 1; i < profile.length - 1; i += 1) {
      if (profile[i].ymax < profile[i - 1].ymax && profile[i].ymax <= profile[i + 1].ymax) {
        valleys.push(profile[i])
      }
    }
    console.log('VALLEYS', valleys.length)
    for (const v of valleys) {
      console.log(JSON.stringify({ z: +v.z.toFixed(4), y: +(v.ymax + 0.012).toFixed(4) }))
    }
  },
  (err) => {
    console.error('parse fail', err)
    process.exit(1)
  },
)
