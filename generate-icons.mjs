import { createCanvas } from 'canvas'
import fs from 'fs'
import path from 'path'

const sizes = [72, 96, 128, 144, 152, 192, 384, 512]

function drawIcon(ctx, size) {
  const center = size / 2
  const scale = size / 512
  
  // Background
  const bgGrad = ctx.createLinearGradient(0, 0, size, size)
  bgGrad.addColorStop(0, '#05080e')
  bgGrad.addColorStop(1, '#0c0e13')
  ctx.fillStyle = bgGrad
  ctx.fillRect(0, 0, size, size)
  
  ctx.translate(center, center)
  
  // Core gradient
  const coreGrad = ctx.createLinearGradient(-size/2, -size/2, size/2, size/2)
  coreGrad.addColorStop(0, '#00ffff')
  coreGrad.addColorStop(0.5, '#0080ff')
  coreGrad.addColorStop(1, '#ff00ff')
  
  // Graphene lattice
  ctx.strokeStyle = coreGrad
  ctx.lineWidth = 0.5 * scale
  ctx.globalAlpha = 0.15
  
  const spacing = 20 * scale
  for (let x = -center; x < center; x += spacing) {
    for (let y = -center; y < center; y += spacing) {
      const offsetX = (Math.floor(y / spacing) % 2 === 0) ? 0 : spacing / 2
      drawHexagon(ctx, x + offsetX, y, 10 * scale)
    }
  }
  
  ctx.globalAlpha = 1
  
  // Outer hexagon
  ctx.strokeStyle = coreGrad
  ctx.lineWidth = 3 * scale
  ctx.globalAlpha = 0.6
  drawHexagon(ctx, 0, 0, 140 * scale)
  ctx.globalAlpha = 1
  
  // Inner hexagon
  ctx.fillStyle = coreGrad
  ctx.globalAlpha = 0.2
  drawHexagon(ctx, 0, 0, 100 * scale)
  ctx.globalAlpha = 1
  
  // Central node
  const time = Date.now() / 1000
  const pulse = Math.sin(time * 2) * 0.1 + 0.9
  ctx.fillStyle = coreGrad
  ctx.globalAlpha = pulse
  ctx.beginPath()
  ctx.arc(0, 0, 35 * scale, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 1
  
  // Waveguides
  ctx.strokeStyle = coreGrad
  ctx.lineWidth = 4 * scale
  ctx.lineCap = 'round'
  const paths = [
    [0, -100 * scale, 0, -160 * scale],
    [87 * scale, -50 * scale, 140 * scale, -80 * scale],
    [87 * scale, 50 * scale, 140 * scale, 80 * scale],
    [0, 100 * scale, 0, 160 * scale],
    [-87 * scale, 50 * scale, -140 * scale, 80 * scale],
    [-87 * scale, -50 * scale, -140 * scale, -80 * scale],
  ]
  
  paths.forEach((path, i) => {
    ctx.globalAlpha = 0.7 * (0.7 + Math.sin(time * 1.5 + i) * 0.3)
    ctx.beginPath()
    ctx.moveTo(path[0], path[1])
    ctx.lineTo(path[2], path[3])
    ctx.stroke()
  })
  ctx.globalAlpha = 1
  
  // Cavity loops
  ctx.strokeStyle = coreGrad
  ctx.lineWidth = 2 * scale
  ctx.globalAlpha = 0.4
  const cavities = [
    [80 * scale, -80 * scale, 25 * scale],
    [-80 * scale, 80 * scale, 25 * scale],
    [80 * scale, 80 * scale, 20 * scale],
    [-80 * scale, -80 * scale, 20 * scale],
  ]
  
  cavities.forEach((cavity, i) => {
    ctx.globalAlpha = i < 2 ? 0.4 : 0.3
    ctx.beginPath()
    ctx.arc(cavity[0], cavity[1], cavity[2], 0, Math.PI * 2)
    ctx.stroke()
  })
  ctx.globalAlpha = 1
  
  // Text
  ctx.fillStyle = coreGrad
  ctx.font = `bold ${24 * scale}px "JetBrains Mono", monospace`
  ctx.textAlign = 'center'
  ctx.fillText('GRAPHCORE', 0, center * 0.85)
  
  ctx.font = `${9 * scale}px "Inter", sans-serif`
  ctx.fillStyle = '#64748b'
  ctx.fillText('BASE-256 SPECTRAL PROCESSOR', 0, center * 0.92)
  
  ctx.translate(-center, -center)
}

function drawHexagon(ctx, x, y, radius) {
  ctx.beginPath()
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 6
    const px = x + radius * Math.cos(angle)
    const py = y + radius * Math.sin(angle)
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
  ctx.stroke()
}

async function main() {
  // Check if canvas is available
  try {
    for (const size of sizes) {
      const canvas = createCanvas(size, size)
      const ctx = canvas.getContext('2d')
      drawIcon(ctx, size)
      
      const buffer = canvas.toBuffer('image/png')
      fs.writeFileSync(path.join('public', `icon-${size}.png`), buffer)
      console.log(`Generated icon-${size}.png`)
    }
  } catch (e) {
    console.log('Canvas not available, creating placeholder PNGs')
    // Create minimal placeholder PNGs
    for (const size of sizes) {
      const canvas = createCanvas(size, size)
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#05080e'
      ctx.fillRect(0, 0, size, size)
      ctx.fillStyle = '#00ffff'
      ctx.font = `bold ${size/4}px monospace`
      ctx.textAlign = 'center'
      ctx.fillText('GC', size/2, size/2 + size/12)
      const buffer = canvas.toBuffer('image/png')
      fs.writeFileSync(path.join('public', `icon-${size}.png`), buffer)
    }
  }
}

main()
