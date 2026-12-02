import React, { useState, useRef, useEffect } from 'react'

// Dock TSX - simplified macOS-style dock with items
interface DockItem {
  id: string
  label: string
  icon: React.ReactNode
  active?: boolean
  badge?: number | null
  onClick?: () => void
}

interface DockProps {
  items: DockItem[]
  position?: 'bottom' | 'top' | 'left' | 'right'
  accentColor?: string
  badgeColor?: string
  baseSize?: number
  magnification?: number
}

const Dock: React.FC<DockProps> = ({ items, position = 'bottom', accentColor = '#0a84ff', badgeColor = '#ff453a', baseSize = 50, magnification = 70 }) => {
  const [hoveredIndex, setHoveredIndex] = useState(-1)
  const dockRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!dockRef.current) return
      const rect = dockRef.current.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      // Determine which item is under the mouse
      const itemsElement = dockRef.current.querySelectorAll('[data-dock-item]')
      let newIndex = -1

      for (let i = 0; i < itemsElement.length; i++) {
        const itemRect = itemsElement[i as number].getBoundingClientRect()
        // Simplified hit detection - check if mouse is in the item area
        const itemCenter = itemRect.left + itemRect.width / 2
        if (Math.abs(x - itemCenter) < itemRect.width / 2) {
          newIndex = i
          break
        }
      }

      if (newIndex !== hoveredIndex) {
        setHoveredIndex(newIndex)
      }
    }

    dockRef.current?.addEventListener('mousemove', handleMouseMove)
    return () => {
      dockRef.current?.removeEventListener('mousemove', handleMouseMove)
    }
  }, [hoveredIndex])

  const totalItems = items.length
  const gap = 10
  const dockWidth = totalItems * baseSize + (totalItems - 1) * gap
  const startX = (dockWidth / 2) - (baseSize / 2)

  return (
    <div
      ref={dockRef}
      style={{
        position: 'fixed',
        bottom: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        gap: `${gap}px`,
        zIndex: 100,
      }}
    >
      {items.map((item, index) => {
        const isHovered = hoveredIndex === index
        const scale = isHovered ? magnification / 100 : 100 / 100
        const size = baseSize * scale
        
        return (
          <div
            key={item.id}
            style={{
              width: `${size}px`,
              height: `${size}px`,
              flexShrink: '0',
              // Neon glow effect
              filter: `drop-shadow(0 0 10px ${accentColor}) ${isHovered ? 'drop-shadow(0 0 20px ' + accentColor + ')' : ''}`,
            }}
          >
            <div
              style={{
                width: '100%',
                height: '100%',
                borderRadius: '12px',
                background: `linear-gradient(135deg, ${accentColor}20, transparent 50%), radial-gradient(circle at center, ${accentColor}30 0%, transparent 50%)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'transform 0.2s ease',
                transform: `scale(${scale})`,
              }}
              onClick={item.onClick}
            >
              {item.icon}
              {item.badge !== undefined && item.badge !== null && item.badge > 0 && (
                <div
                  style={{
                    position: 'absolute',
                    top: '4px',
                    right: '4px',
                    width: scale > 1 ? '20px' : '14px',
                    height: scale > 1 ? '20px' : '14px',
                    backgroundColor: badgeColor,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                    color: 'white',
                    fontSize: scale > 1 ? '12px' : '8px',
                  }}
                >
                  {item.badge}
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default Dock