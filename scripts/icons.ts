// Draws the Home Screen icons from public/favicon.svg. Run again if you change the drawing.
import sharp from 'sharp'

for (const [name, size] of [['apple-touch-icon', 180], ['icon-192', 192], ['icon-512', 512]] as const) {
  await sharp('public/favicon.svg', { density: 300 }).resize(size, size).png().toFile(`public/${name}.png`)
}
