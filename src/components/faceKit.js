/* Face prints for the Games for Good photo finder.
   Everything here runs on the visitor's own device. A face print is 128 numbers
   that describe a face; two prints of the same person sit close together.
   The face library and its models (about 12 MB) load only on the photo pages. */
let api = null
let loading = null

export function loadFaceKit(onStatus) {
  if (api) return Promise.resolve(api)
  if (!loading) {
    loading = (async () => {
      onStatus?.('Loading the face matcher. First time only, about 12 MB.')
      const faceapi = await import('@vladmandic/face-api/dist/face-api.esm.js')
      const gl = await faceapi.tf.setBackend('webgl').catch(() => false)
      if (!gl) await faceapi.tf.setBackend('cpu')
      await faceapi.tf.ready()
      await Promise.all([
        faceapi.nets.ssdMobilenetv1.loadFromUri('/models'),
        faceapi.nets.faceLandmark68Net.loadFromUri('/models'),
        faceapi.nets.faceRecognitionNet.loadFromUri('/models'),
      ])
      api = faceapi
      return api
    })().catch((e) => { loading = null; throw e })
  }
  return loading
}

/* Draw any image source onto a canvas no larger than max on its long side. */
export function toCanvas(src, max) {
  const w0 = src.naturalWidth || src.videoWidth || src.width
  const h0 = src.naturalHeight || src.videoHeight || src.height
  const k = Math.min(1, max / Math.max(w0, h0))
  const c = document.createElement('canvas')
  c.width = Math.round(w0 * k); c.height = Math.round(h0 * k)
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, c.width, c.height)
  return c
}

export const canvasBlob = (c, q) => new Promise((ok) => c.toBlob(ok, 'image/jpeg', q))

export async function fileToImage(file) {
  if ('createImageBitmap' in window) {
    try { return await createImageBitmap(file, { imageOrientation: 'from-image' }) } catch { /* fall through */ }
  }
  const url = URL.createObjectURL(file)
  try {
    const img = new Image(); img.src = url; await img.decode(); return img
  } finally { setTimeout(() => URL.revokeObjectURL(url), 2000) }
}

const ssd = (min) => new api.SsdMobilenetv1Options({ minConfidence: min, maxResults: 80 })
const toPrint = (d) => Array.from(d.descriptor, (n) => +n.toFixed(6))

/* Prints for every face in an event photo.
   boxes: Google's face boxes as [ymin, xmin, ymax, xmax] on a 0-1000 scale, or null.
   With boxes, each face is cropped with room around it, enlarged if small, then the
   local model lines it up and makes the print. Boxes with no real face (backs of heads)
   are dropped. Without boxes, the local detector finds the faces itself. */
export async function photoPrints(canvas, boxes) {
  const W = canvas.width, H = canvas.height
  if (!boxes) {
    const found = await api.detectAllFaces(canvas, ssd(0.45)).withFaceLandmarks().withFaceDescriptors()
    return found.map((d) => ({ box: boxOf(d.detection.box, W, H), print: toPrint(d) }))
  }
  const out = []
  for (const [y0, x0, y1, x1] of boxes) {
    const bx = (x0 / 1000) * W, by = (y0 / 1000) * H, bw = ((x1 - x0) / 1000) * W, bh = ((y1 - y0) / 1000) * H
    if (bw < 12 || bh < 12) continue
    const pad = Math.max(bw, bh) * 0.6
    const sx = Math.max(0, bx - pad), sy = Math.max(0, by - pad)
    const sw = Math.min(W, bx + bw + pad) - sx, sh = Math.min(H, by + bh + pad) - sy
    const k = Math.max(1, 220 / Math.max(bw, bh))
    const crop = document.createElement('canvas')
    crop.width = Math.round(sw * k); crop.height = Math.round(sh * k)
    const g = crop.getContext('2d'); g.imageSmoothingQuality = 'high'
    g.drawImage(canvas, sx, sy, sw, sh, 0, 0, crop.width, crop.height)
    const d = await api.detectSingleFace(crop, ssd(0.3)).withFaceLandmarks().withFaceDescriptor()
    if (d) out.push({ box: [Math.round(y0), Math.round(x0), Math.round(y1), Math.round(x1)], print: toPrint(d) })
  }
  return out
}

const boxOf = (b, W, H) => [b.y / H, b.x / W, (b.y + b.height) / H, (b.x + b.width) / W].map((n) => Math.round(n * 1000))

/* The print for a selfie: the biggest face in the picture. */
export async function selfiePrint(canvas) {
  const found = await api.detectAllFaces(canvas, ssd(0.5)).withFaceLandmarks().withFaceDescriptors()
  if (!found.length) return null
  const big = found.sort((a, b) => b.detection.box.area - a.detection.box.area)[0]
  return { print: toPrint(big), faces: found.length }
}
