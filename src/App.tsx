import { useState, useEffect, useRef } from 'react'
import logo from './assets/logo.png'

const NEON_PINK = '#ff00ff'
const NEON_BLUE = '#00ffff'
const NEON_GREEN = '#00ff00'
const BG_COLOR = '#0a0a0f'

interface GameItem {
  id: number
  x: number
  y: number
  active: boolean
}

export default function App() {
  const [score, setScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [items, setItems] = useState<GameItem[]>([])
  const playerPos = useRef({ x: 0 })

  // Curriculum Nacional Linea Transversal #20: Pensamiento Computacional y Resolución de Problemas
  const curriculumLine = 'LINEA TRANSVERSAL #20: PENSAMIENTO COMPUTACIONAL'
  const learningObjective = 'Desarrollar habilidades de lógica y algoritmos mediante juego interactivo'

  // Initialize falling items
  useEffect(() => {
    const initialItems: GameItem[] = []
    for (let i = 0; i < 5; i++) {
      initialItems.push({
        id: i,
        x: Math.random() * 400 - 200,
        y: Math.random() * -200 - 100,
        active: true,
      })
    }
    setItems(initialItems)
  }, [])

  // Spawn new items periodically
  useEffect(() => {
    if (gameOver) return
    
    const spawnInterval = setInterval(() => {
      if (gameOver) {
        clearInterval(spawnInterval)
        return
      }
      const newItem: GameItem = {
        id: Date.now(),
        x: Math.random() * 400 - 200,
        y: -50,
        active: true,
      }
      setItems(prev => [...prev, newItem])
    }, 800)

    return () => clearInterval(spawnInterval)
  }, [gameOver])

  // Update item positions
  useEffect(() => {
    if (gameOver) return

    const updateInterval = setInterval(() => {
      if (gameOver) {
        clearInterval(updateInterval)
        return
      }

      setItems(prev => 
        prev.map(item => {
          if (!item.active) return item
          
          const newY = item.y + 3
          
          // Check collision with player
          const playerWidth = 30
          const playerHeight = 30
          const itemHeight = 40
          
          const itemY = (item as { y?: number }).y || 0
          const playerY = (playerPos.current as { y?: number }).y || 0
          const collision = 
            item.x > playerPos.current.x - playerWidth / 2 &&
            item.x < playerPos.current.x + playerWidth / 2 &&
            itemY + itemHeight > playerY - playerHeight / 2 &&
            itemY < playerY + playerHeight / 2
          
          if (collision) {
            // Item touched player - game over
            setGameOver(true)
            return { ...item, active: false }
          }
          
          // Check if item passed bottom (score)
          if (newY > 700) {
            // Item passed without touching - score!
            setScore(s => s + 1)
            // Reset item at top with new x position
            const resetItem = {
              ...item,
              y: -50,
              x: Math.random() * 400 - 200,
            }
            return resetItem
          }
          
          return { ...item, y: newY }
        })
      )
    }, 30)

    return () => clearInterval(updateInterval)
  }, [gameOver, score])

  // Player movement
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        playerPos.current.x = Math.max(-180, playerPos.current.x - 30)
      }
      if (e.key === 'ArrowRight') {
        playerPos.current.x = Math.min(180, playerPos.current.x + 30)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  // Game over handler
  const handleRestart = () => {
    setScore(0)
    setGameOver(false)
    setItems([])
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: `radial-gradient(circle at 30% 20%, ${NEON_PINK} 0%, ${BG_COLOR} 100%),
                      repeating-linear-gradient(135deg, rgba(255,255,255,0.02) 0px, 10px, rgba(255,255,255,0.01) 20px, 30px),
                      repeating-linear-gradient(45deg, rgba(255,255,255,0.01) 0px, 5px, rgba(255,255,255,0.01) 10px, 20px)`,
        backgroundAttachment: 'fixed',
        overflow: 'hidden',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Curriculum Nacional Label */}
      <div
        style={{
          position: 'fixed',
          top: '20px',
          left: '20px',
          background: 'rgba(255, 0, 255, 0.9)',
          color: '#000',
          padding: '8px 16px',
          borderRadius: '4px',
          fontSize: '14px',
          fontWeight: 'bold',
          textTransform: 'uppercase',
          zIndex: 100,
          letterSpacing: '1px',
        }}
      >
        {curriculumLine}
      </div>

      {/* Learning Objective */}
      <div
        style={{
          position: 'fixed',
          top: '50px',
          left: '20px',
          color: NEON_BLUE,
          fontSize: '13px',
          fontFamily: 'monospace',
          zIndex: 100,
        }}
      >
        {learningObjective}
      </div>

      {/* Score Display */}
      <div
        style={{
          position: 'absolute',
          top: '40px',
          right: '40px',
          color: NEON_BLUE,
          fontSize: '28px',
          fontWeight: 'bold',
          textShadow: `0 0 10px ${NEON_BLUE}`,
          zIndex: 20,
        }}
      >
        Score: {score}
      </div>

      {/* Game Area */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '600px',
          margin: '0 auto',
          background: `rgba(10, 10, 15, 0.8)`,
          borderRadius: '12px',
          boxShadow: `0 0 60px rgba(255, 0, 255, 0.15)`,
          overflow: 'hidden',
          marginTop: '20px',
        }}
      >
        {/* Falling Items */}
        {items.map((item) => {
          if (!item.active) return null
          
          return (
            <div
              key={item.id}
              style={{
                position: 'absolute',
                left: `${item.x + 400}px`,
                top: `${item.y}px`,
                width: '8px',
                height: '40px',
                backgroundColor: NEON_BLUE,
                borderRadius: '2px',
                boxShadow: `0 0 10px ${NEON_BLUE}`,
                zIndex: 5,
              }}
            />
          )
        })}

        {/* Player */}
        <div
          style={{
            position: 'absolute',
            bottom: '20px',
            left: `${playerPos.current.x + 400}px`,
            width: '30px',
            height: '30px',
            backgroundColor: NEON_GREEN,
            border: '2px solid #fff',
            borderRadius: '50%',
            boxShadow: `0 0 20px ${NEON_GREEN}`,
            zIndex: 10,
            cursor: 'pointer',
          }}
        />

        {/* Goal indicator */}
        <div
          style={{
            position: 'absolute',
            top: '20px',
            left: '20px',
            color: '#fff',
            fontSize: '14px',
            fontFamily: 'monospace',
          }}
        >
          Goal: Avoid the lines! Pass them for +1 point (${curriculumLine})
        </div>
      </div>

      {/* Game Over overlay */}
      {gameOver && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            borderRadius: '12px',
          }}
        >
          <div style={{ textAlign: 'center', color: '#fff' }}>
            <h2 style={{ color: NEON_PINK, fontSize: '48px', marginBottom: '16px' }}>Game Over</h2>
            <p style={{ fontSize: '24px', marginBottom: '32px' }}>Final Score: {score}</p>
            <p style={{ fontSize: '16px', marginBottom: '16px' }}>{curriculumLine}</p>
            <p style={{ fontSize: '14px', opacity: 0.8 }}>{learningObjective}</p>
            <button
              onClick={handleRestart}
              style={{
                padding: '12px 24px',
                background: NEON_GREEN,
                color: '#000',
                border: 'none',
                borderRadius: '6px',
                fontSize: '18px',
                cursor: 'pointer',
              }}
            >
              Restart
            </button>
          </div>
        </div>
      )}

      {/* Neon Logo */}
      <img
        src={logo}
        alt="Session Logo"
        style={{
          position: 'absolute',
          top: '30px',
          left: '24px',
          width: '64px',
          height: '64px',
          filter: `drop-shadow(0 0 10px ${NEON_PINK})`,
        }}
      />

      {/* Title with neon effect */}
      <div
        style={{
          position: 'absolute',
          bottom: '40px',
          left: '50%',
          transform: 'translateX(-50%)',
          textAlign: 'center',
          pointerEvents: 'none',
        }}
      >
        <h1 style={{
          color: 'transparent',
          textShadow: `0 0 30px ${NEON_PINK}, 0 0 60px ${NEON_BLUE}`,
          fontSize: '42px',
          letterSpacing: '-2px',
          margin: 0,
          fontWeight: 'bold',
          background: 'linear-gradient(135deg, ${NEON_PINK}, ${NEON_BLUE})',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}>
          NEON LINE DODGER
        </h1>
        <p style={{
          position: 'absolute',
          bottom: '80px',
          left: '50%',
          transform: 'translateX(-50%)',
          color: NEON_BLUE,
          fontSize: '14px',
          textTransform: 'uppercase',
          letterSpacing: '2px',
        }}>
          {curriculumLine}
        </p>
      </div>

      {/* Dock at bottom with game info */}
      <div
        style={{
          position: 'absolute',
          bottom: '10px',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: '20px',
          zIndex: 50,
        }}
      >
        <div style={{ color: '#fff', fontSize: '12px', textTransform: 'uppercase' }}>Arcade</div>
        <div style={{ color: '#fff', fontSize: '12px', textTransform: 'uppercase' }}>Modalidad</div>
      </div>
    </div>
  )
}