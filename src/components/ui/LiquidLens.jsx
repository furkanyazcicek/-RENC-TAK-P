import { useEffect, useState } from 'react'

// Optik cam kenarında görülen yerel kırılmayı hesaplayan sabit lens haritası.
function makeLiquidLensMap() {
  const width = 300, height = 72, radius = height / 2, edge = 17
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) return null
  const pixels = context.createImageData(width, height)
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const px = x - width / 2, py = y - height / 2
      const qx = Math.abs(px) - (width / 2 - radius), qy = Math.abs(py)
      const distance = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - radius
      const strength = distance <= 0 ? Math.pow(Math.max(0, 1 + distance / edge), 1.6) : 0
      const nx = Math.max(qx, 0) * Math.sign(px), ny = qy * Math.sign(py)
      const length = Math.hypot(nx, ny) || 1
      const offset = (y * width + x) * 4
      pixels.data[offset] = 128 - 116 * nx / length * strength
      pixels.data[offset + 1] = 128 - 116 * ny / length * strength
      pixels.data[offset + 2] = 128
      pixels.data[offset + 3] = 255
    }
  }
  context.putImageData(pixels, 0, 0)
  return canvas.toDataURL('image/png')
}

export default function LiquidLens() {
  const [map, setMap] = useState(null)
  useEffect(() => {
    // Yalnız bir kez oluşturulan küçük görüntü, camın kenarındaki optik yer değiştirmedir.
    setMap(makeLiquidLensMap())
  }, [])
  if (!map) return null
  return <svg className="cd-liquid-filter" aria-hidden="true" width="0" height="0">
    <defs><filter id="cd-liquid-lens" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feImage href={map} x="0%" y="0%" width="100%" height="100%" preserveAspectRatio="none" result="lens" />
      <feDisplacementMap in="SourceGraphic" in2="lens" scale="30" xChannelSelector="R" yChannelSelector="G" />
    </filter></defs>
  </svg>
}

