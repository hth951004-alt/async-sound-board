import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, OrbitControls, useGLTF } from '@react-three/drei'
import {
  ACESFilmicToneMapping,
  Box3,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  SRGBColorSpace,
  Vector3,
} from 'three'
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js'
import {
  CHIP_X_GAP,
  CHIP_X_RANGE,
  ROW_COUNT,
  SLOT_COUNT,
  pickChipX,
  rowSeat,
} from './boardLayout.js'
import {
  SILVER_BASE_RATIO,
  chipModelUrl,
  createSilverBaseMaterial,
  createTopMaterial,
  lookIdForChip,
  needsPlanarUVs,
} from './chipLooks.js'

export { CHIP_X_GAP, CHIP_X_RANGE, ROW_COUNT, SLOT_COUNT, pickChipX, rowSeat }

const TRAY_URL = `${import.meta.env.BASE_URL}wavy-tray.glb?v=orig1`

/** Preload only the tray + chips currently needed (not the full ~600MB catalog). */
export function preloadBoardAssets(chipIds = []) {
  useGLTF.preload(TRAY_URL)
  const seen = new Set()
  for (const id of chipIds) {
    const url = chipModelUrl(id)
    if (seen.has(url)) continue
    seen.add(url)
    useGLTF.preload(url)
  }
}

const VIEW_PRESETS = {
  board: {
    // keep a larger hero presence without clipping the tray in the camera frustum
    position: [0.8, 0.76, 2.34],
    target: [0, 0.3, 0],
  },
  side: {
    position: [2.4, 0.75, 0.2],
    target: [0, 0.28, 0],
  },
  eq: {
    position: [0, 2.6, 0.001],
    target: [0, 0.2, 0],
  },
}

const CHIP_BURY = [0, -0.02, -0.025]
/** Whale chips (1–3) sit slightly higher in the groove. */
const WHALE_Y_LIFT = 0.014
/** Soil chips (16–18) sit slightly higher in the groove. */
const SOIL_Y_LIFT = 0.014
const CHIP_SCALE = 0.288
const CHIP_Z_SQUASH = 0.72
/** How far above the seat the chip travels on insert / eject. */
const INSERT_DROP = 0.42
const INSERT_DURATION = 0.55
const EJECT_DURATION = 0.42

function easeOutBack(t) {
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2
}

function easeInCubic(t) {
  return t * t * t
}

function createMatteTranslucentPP() {
  return new MeshPhysicalMaterial({
    color: new Color('#e8dfd2'),
    roughness: 0.84,
    metalness: 0,
    transmission: 0.32,
    thickness: 0.7,
    ior: 1.49,
    transparent: true,
    opacity: 0.95,
    attenuationColor: new Color('#d9cbb8'),
    attenuationDistance: 0.85,
    specularIntensity: 0.22,
    clearcoat: 0,
    clearcoatRoughness: 1,
    sheen: 0.06,
    sheenRoughness: 0.85,
    sheenColor: new Color('#f2ebe2'),
    envMapIntensity: 0.42,
    side: DoubleSide,
    depthWrite: true,
  })
}

function normalizeObject(root, targetSize) {
  const box = new Box3().setFromObject(root)
  const size = new Vector3()
  box.getSize(size)
  const maxSide = Math.max(size.x, size.y, size.z) || 1
  root.scale.setScalar(targetSize / maxSide)
  root.updateMatrixWorld(true)

  const scaledBox = new Box3().setFromObject(root)
  const center = new Vector3()
  scaledBox.getCenter(center)
  root.position.sub(center)
  root.updateMatrixWorld(true)

  const grounded = new Box3().setFromObject(root)
  root.position.y -= grounded.min.y
  return root
}

/** Split one baked Tripo mesh into silver tip (low Y) + swappable top body. */
function splitChipBaseAndBody(sourceMesh) {
  const geometry = sourceMesh.geometry.index
    ? sourceMesh.geometry.toNonIndexed()
    : sourceMesh.geometry.clone()

  const pos = geometry.attributes.position
  const nor = geometry.attributes.normal
  const uv = geometry.attributes.uv
  let ymin = Infinity
  let ymax = -Infinity
  for (let i = 0; i < pos.count; i += 1) {
    const y = pos.getY(i)
    if (y < ymin) ymin = y
    if (y > ymax) ymax = y
  }
  const cutY = ymin + (ymax - ymin) * SILVER_BASE_RATIO

  const buckets = {
    base: { pos: [], nor: [], uv: [] },
    body: { pos: [], nor: [], uv: [] },
  }

  for (let i = 0; i < pos.count; i += 3) {
    const y0 = pos.getY(i)
    const y1 = pos.getY(i + 1)
    const y2 = pos.getY(i + 2)
    const key = (y0 + y1 + y2) / 3 < cutY ? 'base' : 'body'
    const bucket = buckets[key]
    for (let k = 0; k < 3; k += 1) {
      const idx = i + k
      bucket.pos.push(pos.getX(idx), pos.getY(idx), pos.getZ(idx))
      if (nor) bucket.nor.push(nor.getX(idx), nor.getY(idx), nor.getZ(idx))
      if (uv) bucket.uv.push(uv.getX(idx), uv.getY(idx))
    }
  }

  const makeGeo = (bucket) => {
    if (bucket.pos.length === 0) return null
    const geo = new BufferGeometry()
    geo.setAttribute('position', new BufferAttribute(new Float32Array(bucket.pos), 3))
    if (bucket.nor.length) {
      geo.setAttribute('normal', new BufferAttribute(new Float32Array(bucket.nor), 3))
    } else {
      geo.computeVertexNormals()
    }
    if (bucket.uv.length) {
      geo.setAttribute('uv', new BufferAttribute(new Float32Array(bucket.uv), 2))
    }
    return geo
  }

  return {
    baseGeo: makeGeo(buckets.base),
    bodyGeo: makeGeo(buckets.body),
  }
}

const chipPartsCache = new Map()

function getChipParts(scene, cacheKey) {
  if (chipPartsCache.has(cacheKey)) return chipPartsCache.get(cacheKey)

  let sourceMesh = null
  scene.traverse((node) => {
    if (node.isMesh && !sourceMesh) sourceMesh = node
  })
  if (!sourceMesh) {
    const empty = { baseGeo: null, bodyGeo: null, sourceMaterial: null }
    chipPartsCache.set(cacheKey, empty)
    return empty
  }

  const { baseGeo, bodyGeo } = splitChipBaseAndBody(sourceMesh)
  const parts = {
    baseGeo,
    bodyGeo,
    sourceMaterial: sourceMesh.material,
  }
  chipPartsCache.set(cacheKey, parts)
  return parts
}

/** Map texture left→right onto the chip face (smooth | porous). */
function applyPlanarFrontUVs(geometry) {
  geometry.computeBoundingBox()
  const { min, max } = geometry.boundingBox
  const pos = geometry.attributes.position
  const uvs = new Float32Array(pos.count * 2)
  const spanX = max.x - min.x || 1
  const spanY = max.y - min.y || 1
  for (let i = 0; i < pos.count; i += 1) {
    uvs[i * 2] = (pos.getX(i) - min.x) / spanX
    uvs[i * 2 + 1] = (pos.getY(i) - min.y) / spanY
  }
  geometry.setAttribute('uv', new BufferAttribute(uvs, 2))
}

/**
 * Build a silver-base + top-body chip group from a loaded GLB scene.
 * @param {{ bury?: boolean, scale?: number }} [opts]
 */
export function buildChipRoot(scene, lookId, cacheKey, opts = {}) {
  const bury = opts.bury !== false
  const scale = opts.scale ?? CHIP_SCALE
  const { baseGeo, bodyGeo, sourceMaterial } = getChipParts(scene, cacheKey)
  const group = new Group()
  group.name = 'chip-root'

  const silver = createSilverBaseMaterial(sourceMaterial)
  const topMat = createTopMaterial(lookId, sourceMaterial)

  if (baseGeo) {
    const base = new Mesh(baseGeo, silver)
    base.castShadow = true
    base.receiveShadow = true
    base.name = 'chip-silver-base'
    group.add(base)
  }
  if (bodyGeo) {
    const usePlanar = needsPlanarUVs(lookId)
    const smoothShell =
      lookId === 'whale-gradient' ||
      lookId === 'whale-frost' ||
      lookId === 'bamboo-frost' ||
      lookId === 'bamboo-gloss' ||
      lookId === 'wave-swirl' ||
      lookId === 'wave-clear' ||
      lookId === 'leaf-jade' ||
      lookId === 'leaf-grain' ||
      lookId === 'soil-clay' ||
      lookId === 'soil-crack' ||
      lookId === 'grass-glow' ||
      lookId === 'grass-frost' ||
      lookId === 'shard-rose' ||
      lookId === 'shard-iris' ||
      lookId === 'snow-glow' ||
      lookId === 'snow-clear'
    const geo = usePlanar || smoothShell ? bodyGeo.clone() : bodyGeo
    if (usePlanar) applyPlanarFrontUVs(geo)
    if (smoothShell) {
      // Soften Tripo facet noise on the outer shell
      geo.deleteAttribute('normal')
      geo.computeVertexNormals()
    }
    const body = new Mesh(geo, topMat)
    body.castShadow = true
    body.receiveShadow = true
    body.name = 'chip-top-body'
    group.add(body)
  }

  normalizeObject(group, scale)
  group.scale.z *= CHIP_Z_SQUASH
  group.updateMatrixWorld(true)
  if (bury) {
    group.position.y += CHIP_BURY[1]
    group.position.z += CHIP_BURY[2]
  }
  return group
}

function TrayModel({ children, onReady }) {
  const { scene } = useGLTF(TRAY_URL)
  const readyRef = useRef(false)

  const prepared = useMemo(() => {
    const cloned = cloneSkinned(scene)
    const pp = createMatteTranslucentPP()

    cloned.traverse((node) => {
      if (!node.isMesh) return
      node.castShadow = true
      node.receiveShadow = true
      node.material = pp
    })

    cloned.rotation.set(-0.06, 0, 0)
    normalizeObject(cloned, 1.12)
    cloned.position.y -= 0.02
    return cloned
  }, [scene])

  useEffect(() => {
    if (readyRef.current) return undefined
    readyRef.current = true
    const id = window.requestAnimationFrame(() => onReady?.())
    return () => window.cancelAnimationFrame(id)
  }, [onReady, prepared])

  // Chips as siblings in the same normalized group as the tray mesh
  return (
    <group>
      <primitive object={prepared} />
      {children}
    </group>
  )
}

function ChipModel3D({
  chipId,
  slot,
  x = 0,
  exiting = false,
  onRequestRemove,
  onExited,
}) {
  const modelUrl = chipModelUrl(chipId)
  const { scene } = useGLTF(modelUrl)
  const groupRef = useRef(null)
  const phaseRef = useRef('insert') // insert | seated | eject
  const progressRef = useRef(0)
  const ejectFromYRef = useRef(0)
  const exitedRef = useRef(false)
  const [seatY0, seatZ] = rowSeat(slot)
  const lookId = lookIdForChip(chipId)
  const seatY =
    seatY0 +
    (lookId === 'whale'
      ? WHALE_Y_LIFT
      : lookId === 'soil' || lookId === 'soil-clay' || lookId === 'soil-crack'
        ? SOIL_Y_LIFT
        : 0)

  const prepared = useMemo(
    () => buildChipRoot(scene, lookId, modelUrl),
    [scene, lookId, modelUrl],
  )

  useLayoutEffect(() => {
    phaseRef.current = 'insert'
    progressRef.current = 0
    exitedRef.current = false
    const group = groupRef.current
    if (!group) return
    group.position.set(x, seatY + INSERT_DROP, seatZ)
  }, [x, seatY, seatZ])

  useLayoutEffect(() => {
    if (!exiting) return
    if (phaseRef.current === 'eject') return
    const group = groupRef.current
    ejectFromYRef.current = group?.position.y ?? seatY
    phaseRef.current = 'eject'
    progressRef.current = 0
    exitedRef.current = false
  }, [exiting, seatY])

  useFrame((_, delta) => {
    const group = groupRef.current
    if (!group) return

    if (phaseRef.current === 'insert') {
      progressRef.current = Math.min(1, progressRef.current + delta / INSERT_DURATION)
      const t = easeOutBack(progressRef.current)
      group.position.set(x, seatY + INSERT_DROP * (1 - t), seatZ)
      if (progressRef.current >= 1) phaseRef.current = 'seated'
      return
    }

    if (phaseRef.current === 'eject') {
      progressRef.current = Math.min(1, progressRef.current + delta / EJECT_DURATION)
      const t = easeInCubic(progressRef.current)
      const endY = seatY + INSERT_DROP
      group.position.set(
        x,
        ejectFromYRef.current + (endY - ejectFromYRef.current) * t,
        seatZ,
      )
      if (progressRef.current >= 1 && !exitedRef.current) {
        exitedRef.current = true
        onExited?.()
      }
    }
  })

  return (
    <group
      ref={groupRef}
      position={[x, seatY + INSERT_DROP, seatZ]}
      onClick={(event) => {
        event.stopPropagation()
        if (exiting || phaseRef.current === 'eject') return
        onRequestRemove?.()
      }}
      onPointerOver={(event) => {
        event.stopPropagation()
      }}
    >
      <primitive object={prepared} />
    </group>
  )
}

function CameraRig({ view }) {
  const { camera } = useThree()
  const controlsRef = useRef(null)

  useLayoutEffect(() => {
    const preset = VIEW_PRESETS[view] ?? VIEW_PRESETS.board
    camera.position.set(...preset.position)
    camera.lookAt(...preset.target)
    const controls = controlsRef.current
    if (controls) {
      controls.target.set(...preset.target)
      controls.update()
    }
  }, [camera, view])

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.18}
      rotateSpeed={1.65}
      zoomSpeed={1.15}
      minDistance={1.45}
      maxDistance={5.4}
      minPolarAngle={0.12}
      maxPolarAngle={Math.PI * 0.49}
      target={VIEW_PRESETS.board.target}
    />
  )
}

function PlacedChips({ placements, onRequestRemove, onExited }) {
  return (
    <group>
      {placements.map((item) => (
        <Suspense key={item.chipId} fallback={null}>
          <ChipModel3D
            chipId={item.chipId}
            slot={item.slot}
            x={item.x ?? 0}
            exiting={Boolean(item.exiting)}
            onRequestRemove={() => onRequestRemove?.(item.chipId)}
            onExited={() => onExited?.(item.chipId)}
          />
        </Suspense>
      ))}
    </group>
  )
}

export default function BoardModel({
  view = 'board',
  placements = [],
  onRequestRemove,
  onExited,
  onReady,
}) {
  return (
    <div className="board-3d">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ fov: 35, near: 0.1, far: 60, position: VIEW_PRESETS.board.position }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = SRGBColorSpace
          gl.toneMapping = ACESFilmicToneMapping
          gl.toneMappingExposure = 1.08
        }}
      >
        <CameraRig view={view} />
        <ambientLight intensity={0.28} color="#f3efe9" />
        <hemisphereLight args={['#fffaf4', '#b9aea0', 0.42]} />
        <directionalLight
          castShadow
          position={[0.55, 3.4, 3.5]}
          intensity={1.85}
          color="#fff8f0"
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0002}
        />
        <directionalLight position={[-2.6, 1.4, 1.0]} intensity={0.32} color="#ffffff" />
        <directionalLight position={[2.0, 0.6, -1.8]} intensity={0.22} color="#cfc3b4" />
        <Suspense fallback={null}>
          <Environment preset="studio" environmentIntensity={0.28} />
          <TrayModel onReady={onReady}>
            <PlacedChips
              placements={placements}
              onRequestRemove={onRequestRemove}
              onExited={onExited}
            />
          </TrayModel>
        </Suspense>
      </Canvas>
    </div>
  )
}
