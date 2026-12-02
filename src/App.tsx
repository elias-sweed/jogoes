// @ts-nocheck
import { useState, useEffect, useRef } from 'react'
import logo from './assets/logo.png'

const NEON_PINK = '#ff00ff'
const NEON_BLUE = '#00ffff'
const NEON_GREEN = '#00ff00'
const BG_COLOR = '#0a0a0f'

// Item types for the educational game
type ItemType = 'benefit' | 'risk' | 'question'

// Game item interface
interface GameItem {
  id: number
  x: number
  y: number
  active: boolean
  type: ItemType
  text: string
}

// Base educational items about El Niño
const educationalItems: GameItem[] = [
  { id: 1, x: 0, y: 0, active: true, type: 'benefit', text: 'Cuidando el agua' },
  { id: 2, x: 0, y: 0, active: true, type: 'benefit', text: 'Evitando exponerse al sol' },
  { id: 3, x: 0, y: 0, active: true, type: 'benefit', text: 'Avisando a un adulto cuando nos sentimos mal' },
  { id: 4, x: 0, y: 0, active: true, type: 'benefit', text: 'Ayudando a proteger a nuestra familia y comunidad' },
  { id: 5, x: 0, y: 0, active: true, type: 'risk', text: 'Días de mucho calor' },
  { id: 6, x: 0, y: 0, active: true, type: 'risk', text: 'Sequía y falta de agua' },
  { id: 7, x: 0, y: 0, active: true, type: 'risk', text: 'Lluvias intensas' },
  { id: 8, x: 0, y: 0, active: true, type: 'risk', text: 'Caudal alto en ríos (Cumbaza, Huallaga)' },
  { id: 9, x: 0, y: 0, active: true, type: 'question', text: '¿De qué trata la lectura?' },
  { id: 10, x: 0, y: 0, active: true, type: 'question', text: '¿Qué fenómeno climático se menciona?' },
  { id: 11, x: 0, y: 0, active: true, type: 'question', text: '¿Qué puede suceder cuando hace mucho calor?' },
  { id: 12, x: 0, y: 0, active: true, type: 'question', text: '¿Cómo afecta la falta de agua a nuestra escuela?' },
  { id: 13, x: 0, y: 0, active: true, type: 'question', text: '¿Qué puede suceder cuando llueve intensamente?' },
  { id: 14, x: 0, y: 0, active: true, type: 'question', text: '¿Qué debemos hacer para protegernos?' }
]

export default function App() {
  const [score, setScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [items, setItems] = useState<GameItem[]>([])
  const playerPos = useRef({ x: 0 })

  // El Niño phenomenon educational content
  const phenomenonTitle = 'Fenómeno El Niño'
  const region = 'San Martín - Tarapoto'
  const learningFocus = 'Comunicación oral en lengua materna'

  // Capacities from curriculum
  const capacities = [
    'Obtiene información del texto oral',
    'Infiere e interpreta información del texto oral',
    'Adecúa, organiza y desarrolla las ideas de forma coherente y cohesionada',
    'Utiliza recursos no verbales y paraverbales de forma estratégica',
    'Interactúa estratégicamente con distintos interlocutores',
    'Reflexiona y evalúa la forma, el contenido y contexto del texto oral'
  ]

  // Initialize falling items
  useEffect(() => {
    const initialItems: GameItem[] = []
    for (let i = 0; i < 5; i++) {
      const base = educationalItems[i % educationalItems.length]
      initialItems.push({
        id: base.id,
        x: Math.random() * 400 - 200,
        y: Math.random() * -200 - 100,
        active: true,
        type: base.type,
        text: base.text,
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
      const randomIdx = Math.floor(Math.random() * educationalItems.length)
      const base = educationalItems[randomIdx]
      const newItem: GameItem = {
        id: Date.now() + base.id,
        x: Math.random() * 400 - 200,
        y: -50,
        active: true,
        type: base.type,
        text: base.text,
      }
      setItems(prev => [...prev, newItem])
    }, 600)

    return () => clearInterval(spawnInterval)
  }, [gameOver])

  // Update item positions and check collisions
  useEffect(() => {
    if (gameOver) return

    const updateInterval = setInterval(() => {
      if (gameOver) {
        clearInterval(updateInterval)
        return
      }

      setItems(prev =>
        prev.map((item: GameItem) => {
          if (!item.active) return item
          
          const newY = item.y + 2.5
          
          // Check collision with player
          const playerWidth = 30
          const playerHeight = 30
          const itemHeight = 30
          
          if (
            (item as any).x > playerPos.current.x - playerWidth / 2 &&
            (item as any).x < playerPos.current.x + playerWidth / 2 &&
            (item as any).y + itemHeight > playerPos.current.y - playerHeight / 2 &&
            (item as any).y < playerPos.current.y + playerHeight / 2
          ) {
            // Item touched player - game over
            setGameOver(true)
            return { ...item, active: false }
          }
          
          // Check if item passed bottom
          if (newY > 700) {
            // Item passed without touching - respawn
            const randomIdx = Math.floor(Math.random() * educationalItems.length)
            const base = educationalItems[randomIdx]
            const resetItem: GameItem = {
              id: base.id,
              x: Math.random() * 400 - 200,
              y: -50,
              active: true,
              type: base.type,
              text: base.text,
            }
            return resetItem
          }
          
          return { ...item, y: newY }
        })
      )
    }, 20)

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
      {/* Curriculum Label */}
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
        {phenomenonTitle}
      </div>

      {/* Region and Focus */}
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
        {region} - {learningFocus}
      </div>

      {/* Capacities from curriculum */}
      <div
        style={{
          position: 'fixed',
          top: '90px',
          left: '20px',
          color: '#fff',
          fontSize: '12px',
          fontFamily: 'monospace',
          zIndex: 100,
        }}
      >
        Capacidades:<br/>
        {capacities.map((cap, i) => (
          <div key={i} style={{ marginBottom: '2px' }}>{i + 1}. {cap}</div>
        ))}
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

          const colors = {
            benefit: NEON_GREEN,
            risk: NEON_PINK,
            question: NEON_BLUE,
          }

          return (
            <div
              key={item.id}
              style={{
                position: 'absolute',
                left: `${item.x + 400}px`,
                top: `${item.y}px`,
                width: '30px',
                height: '30px',
                backgroundColor: colors[item.type],
                border: '2px solid #fff',
                borderRadius: item.type === 'question' ? '4px' : '50%',
                boxShadow: `0 0 10px ${colors[item.type]}`,
                zIndex: 5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '11px',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              {item.text.substring(0, 12)}
            </div>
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
          El Niño: Cuidar agua, proteger del sol, ríos en crecida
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
            <h2 style={{ color: NEON_PINK, fontSize: '48px', marginBottom: '16px' }}>Actividad Completada</h2>
            <p style={{ fontSize: '20px', marginBottom: '24px' }}>Puntuación: {score}</p>
            <div style={{ background: 'rgba(255,0,255,0.8)', color: '#000', padding: '16px', borderRadius: '8px', margin: '16px 0' }}>
              <strong>Competencia:</strong> Comunicarse oralmente en su lengua materna<br/>
              <strong>Capacidades desarrolladas:</strong><br/>
              {capacities.map((cap, i) => (
                <div key={i} style={{ fontSize: '13px', margin: '4px 0' }}>{i + 1}. {cap}</div>
              ))}
            </div>
            <p style={{ fontSize: '14px', opacity: 0.8 }}>
              En nuestra región San Martín, especialmente en Tarapoto, podemos experimentar días de mucho calor y cambios en el clima. El fenómeno de El Niño puede modificar las condiciones del tiempo. Cuando hace mucho calor, las personas necesitan tomar agua segura, descansar y protegerse del sol. Si falta agua en las viviendas o en la escuela, se dificulta el aseo, la preparación de alimentos y el desarrollo de las actividades escolares. También pueden presentarse lluvias intensas que aumentan el caudal de los ríos, como el Cumbaza y el Huallaga. Por eso debemos evitar acercarnos a las orillas cuando hay crecidas y no realizar paseos en lugares peligrosos. Todos podemos colaborar: cuidando el agua, evitando exponernos al sol, avisando a un adulto cuando nos sentimos mal y ayudando a proteger a nuestra familia y comunidad.
            </p>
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
              Nueva Actividad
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

      {/* Title and Instructions */}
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
          EL NIÑO Y NOSOTROS
        </h1>
        <p style={{
          position: 'absolute',
          bottom: '90px',
          left: '50%',
          transform: 'translateX(-50%)',
          color: NEON_BLUE,
          fontSize: '13px',
          textTransform: 'uppercase',
          letterSpacing: '2px',
        }}>
          Linea Transversal #20 - Comunicación oral
        </p>
      </div>

      {/* Activity Instructions Summary */}
      <div
        style={{
          position: 'absolute',
          bottom: '160px',
          left: '20px',
          right: '20px',
          background: 'rgba(255, 0, 255, 0.2)',
          border: '1px dashed #ff00ff',
          borderRadius: '8px',
          padding: '12px',
          zIndex: 50,
        }}
      >
        <h4 style={{ color: NEON_PINK, marginBottom: '8px' }}>Actividad: Diálogo sobre El Niño</h4>
        <p style={{ color: '#fff', fontSize: '12px', lineHeight: '1.6' }}>
          <strong>Contexto:</strong> En nuestra región San Martín, especialmente en Tarapoto, podemos experimentar días de mucho calor y cambios en el clima. El fenómeno de El Niño es un fenómeno climático que puede modificar las condiciones del tiempo. En algunas ocasiones puede favorecer temperaturas más altas y lluvias intensas en determinadas regiones.<br/><br/>
          <strong>Objetivo:</strong> Diálogo sobre los efectos del Fenómeno El Niño en nuestra comunidad, desarrollando la competencia de comunicación oral en lengua materna.
        </p>
      </div>

      {/* Dock at bottom */}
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
        <div style={{ color: '#fff', fontSize: '12px', textTransform: 'uppercase' }}>Cuidar</div>
        <div style={{ color: '#fff', fontSize: '12px', textTransform: 'uppercase' }}>Proteger</div>
      </div>
    </div>
  )
}