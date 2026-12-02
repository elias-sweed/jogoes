import React, { useEffect, useRef, useState } from 'react'

// Silk WebGL Visualizer - simplified version with Canvas 2D for performance
const useSilkPattern = (width: number, height: number) => {
  const [pattern, setPattern] = useState<string>('')

  useEffect(() => {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    
    if (!ctx) return

    // Generate silk-like pattern using polar coordinates and sine waves
    const imageData = ctx.createImageData(width, height)
    const data = imageData.data

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4

        // Create flowing pattern similar to Silk's WebGL fragment shader
        const cx = x / width - 0.5
        const cy = y / height - 0.5
        const distance = Math.sqrt(cx * cx + cy * cy)
        const angle = Math.atan2(cy, cx)

        // Radial sine waves with rotation
        const t = Date.now() / 1000
        const rotatedX = cx * Math.cos(t * 0.5) - cy * Math.sin(t * 0.5)
        const rotatedY = cx * Math.sin(t * 0.5) + cy * Math.cos(t * 0.5)

        // Multiple sine wave layers for complexity
        const wave1 = Math.sin(rotatedX * 20 + t * 2) * Math.cos(rotatedY * 20 + t * 1.5)
        const wave2 = Math.sin(rotatedX * 12 + t * 1.8) * Math.cos(rotatedY * 12 + t * 1.2)
        const wave3 = Math.sin(rotatedX * 8 + t * 1.3) * Math.cos(rotatedY * 8 + t * 0.8)

        // Combine waves with depth
        const value = (wave1 * 0.3 + wave2 * 0.35 + wave3 * 0.25 + 0.3) * 255

        // Create neon colors based on position and time
        const r = value
        const g = (value * 0.5 + 128) % 256
        const b = (value * 0.8 + 64) % 256

        data[idx] = r // R
        data[idx + 1] = g // G
        data[idx + 2] = b // B
        data[idx + 3] = 255 // A
      }
    }

    setPattern(canvas.toDataURL('image/png'))
  }, [width, height])

  return pattern
}

export default useSilkPattern