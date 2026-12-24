// Shrinks a camera photo before it is stored.

/** The size that fits inside max × max, keeping the shape. Never enlarges. */
export function fitWithin(width: number, height: number, max: number) {
  const scale = Math.min(1, max / Math.max(width, height))
  return { width: Math.round(width * scale), height: Math.round(height * scale) }
}

export async function shrinkPhoto(file: Blob): Promise<ArrayBuffer> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const { width, height } = fitWithin(bitmap.width, bitmap.height, 800)
  const canvas = document.createElement('canvas')
  Object.assign(canvas, { width, height })
  const context = canvas.getContext('2d')!
  context.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()
  // Safari cannot save WebP from a canvas, so a small WebAssembly encoder does it. Loaded only when needed.
  const { default: encode } = await import('@jsquash/webp/encode')
  return encode(context.getImageData(0, 0, width, height), { quality: 70 })
}
