// @ts-nocheck
import { useState, useEffect, useRef } from 'react'
import logo from './assets/logo.png'

type ItemType = 'benefit' | 'risk' | 'question'

interface GameItem {
  id: number
  x: number
  y: number
  active: boolean
  type: ItemType
  text: string
}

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

const questionData = [
  {
    id: 1,
    question: '¿De qué trata la lectura sobre el Fenómeno El Niño?',
    options: ['Cuidar el agua', 'Exponerse al sol', 'Ignorar los síntomas', 'Ayudar a la comunidad'],
    correct: 0
  },
  {
    id: 2,
    question: '¿Qué fenómeno climático se menciona en el texto?',
    options: ['Cuidar el agua', 'El Niño', 'Ignorar los síntomas', 'Ayudar a la comunidad'],
    correct: 1
  },
  {
    id: 3,
    question: '¿Qué puede suceder cuando hace mucho calor?',
    options: ['Cuidar el agua', 'Exponerse al sol', 'Riesgo de deshidratación', 'Ayudar a la comunidad'],
    correct: 2
  },
  {
    id: 4,
    question: '¿Cómo afecta la falta de agua a nuestra escuela?',
    options: ['Cuidar el agua', 'Dificulta las actividades escolares', 'Exponerse al sol', 'Ayudar a la comunidad'],
    correct: 1
  },
  {
    id: 5,
    question: '¿Qué puede suceder cuando llueve intensamente?',
    options: ['Cuidar el agua', 'Caudal alto en ríos', 'Exponerse al sol', 'Ayudar a la comunidad'],
    correct: 1
  },
  {
    id: 6,
    question: '¿Qué debemos hacer para protegernos?',
    options: ['Cuidar el agua', 'Exponerse al sol', 'Ignorar los síntomas', 'Ayudar a la comunidad'],
    correct: 0
  }
]

const capacities = [
  'Obtiene información del texto oral',
  'Infiere e interpreta información del texto oral',
  'Adecúa, organiza y desarrolla las ideas de forma coherente y cohesionada',
  'Utiliza recursos no verbales y paraverbales de forma estratégica',
  'Interactúa estratégicamente con distintos interlocutores',
  'Reflexiona y evalúa la forma, el contenido y contexto del texto oral'
]

export default function App() {
  const [score, setScore] = useState(0)
  const [gamePhase, setGamePhase] = useState<'start' | 'playing' | 'final'>('start')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAvatar, setSelectedAvatar] = useState('🚀')
  const [playerName, setPlayerName] = useState('Explorador/a')
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [audioCtx, setAudioCtx] = useState<any>(null)
  const [streak, setStreak] = useState(0)
  const [maxStreak, setMaxStreak] = useState(0)
  const [answered, setAnswered] = useState(false)
  const [items, setItems] = useState<GameItem[]>([])
  const playerPos = useRef({ x: 0 })

  useEffect(() => {
    const AudioContext = window.AudioContext || window.webkitAudioContext
    if (AudioContext) {
      const ctx = new AudioContext()
      setAudioCtx(ctx)
      if (ctx.state === 'suspended') {
        ctx.resume()
      }
    }
  }, [])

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

  useEffect(() => {
    if (gamePhase !== 'playing') return
    const spawnInterval = setInterval(() => {
      if (gamePhase !== 'playing') {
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
    }, 800)
    return () => clearInterval(spawnInterval)
  }, [gamePhase])

  useEffect(() => {
    if (gamePhase !== 'playing') return
    const updateInterval = setInterval(() => {
      if (gamePhase !== 'playing') {
        clearInterval(updateInterval)
        return
      }
      setItems(prev =>
        prev.map(item => {
          if (!item.active) return item
          const newY = item.y + 2
          const playerWidth = 30
          const playerHeight = 30
          const itemHeight = 30
          if (
            item.x > playerPos.current.x - playerWidth / 2 &&
            item.x < playerPos.current.x + playerWidth / 2 &&
            item.y + itemHeight > playerPos.current.y - playerHeight / 2 &&
            item.y < playerPos.current.y + playerHeight / 2
          ) {
            setGamePhase('final')
            return { ...item, active: false }
          }
          if (newY > 700) {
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
    }, 30)
    return () => clearInterval(updateInterval)
  }, [gamePhase, score])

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

  useEffect(() => {
    if (soundEnabled) {
      const AudioContext = window.AudioContext || window.webkitAudioContext
      if (AudioContext && !audioCtx) {
        const ctx = new AudioContext()
        setAudioCtx(ctx)
        if (ctx.state === 'suspended') {
          ctx.resume()
        }
      }
    }
  }, [soundEnabled, audioCtx])

  const handleAnswer = (selectedIndex: number) => {
    if (answered) return
    setAnswered(true)
    const q = questionData[currentIndex]
    const isCorrect = selectedIndex === q.correct

    if (audioCtx) {
      if (isCorrect) {
        playCorrectSound(audioCtx)
      } else {
        playWrongSound(audioCtx)
      }
    }

    if (isCorrect) {
      setScore(prev => prev + 1)
      setStreak(prev => prev + 1)
      if (streak > maxStreak) setMaxStreak(streak)
    } else {
      setStreak(0)
    }

    const timer = setTimeout(() => {
      setCurrentIndex(prev => prev + 1)
      setAnswered(false)
      setStreak(0)
      setItems([])
    }, 1500)
  }

  const handlePhaseChange = () => {
    setCurrentIndex(prev => prev + 1)
    if (currentIndex + 1 >= questionData.length) {
      setGamePhase('final')
    } else {
      setGamePhase('playing')
      setItems([])
      setAnswered(false)
    }
  }

  const playTone = (freq: number, type: string, duration: number, gainVal = 0.15) => {
    if (!soundEnabled || !audioCtx) return
    if (!audioCtx) return
    const now = audioCtx.currentTime
    const osc = audioCtx.createOscillator()
    const gainNode = audioCtx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    gainNode.gain.setValueAtTime(0.001, now)
    gainNode.gain.exponentialRampToValueAtTime(gainVal, now + 0.02)
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration)
    osc.connect(gainNode)
    gainNode.connect(audioCtx.destination)
    osc.start(now)
    osc.stop(now + duration + 0.02)
  }

  const playClickSound = () => {
    playTone(520, 'sine', 0.09, 0.1)
  }

  const playCorrectSound = (ctx: any) => {
    playTone(523.25, 'triangle', 0.14, 0.16)
    playTone(659.25, 'triangle', 0.14, 0.09 + 0.16)
    playTone(783.99, 'triangle', 0.24, 0.18 + 0.18)
  }

  const playWrongSound = () => {
    playTone(310, 'sine', 0.18, 0.14)
    playTone(255, 'sine', 0.26, 0.14 + 0.14)
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <img
        src={logo}
        alt="Session Logo"
        className="absolute top-4 left-4 w-16 h-16 drop-shadow-[0_0_10px_#ff00ff]"
      />

      <header className="fixed top-0 left-0 right-0 z-50 bg-slate-900/80 backdrop-blur border-b border-cyan-500/30 py-3 px-6">
        <div className="flex items-center gap-3">
          <span className="text-xl">🏫</span>
          <span className="text-xs font-bold text-cyan-300 tracking-wide">I.E. Juan Jiménez Pimentel • 5° 'A'</span>
        </div>
        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="bg-none border-2 border-amber-400/60 text-amber-300 px-3.5 py-1.5 rounded-full text-sm font-bold shadow-md transition active:scale-95"
        >
          {soundEnabled ? '🔊' : '🔇'}
        </button>
      </header>

      <main className="relative pt-20">
        {gamePhase === 'start' && (
          <section className="neon-panel p-8 sm:p-12 mx-auto max-w-md text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-fuchsia-950/70 border border-fuchsia-400/60 text-fuchsia-300 text-xs sm:text-sm font-bold mb-4">
              <span>💻 Sala de Innovación Pedagógica (AIP)</span>
              <span>•</span>
              <span>Personal Social</span>
            </div>

            <div className="text-5xl sm:text-6xl mb-3">🎉🎓✨</div>

            <h1 className="text-3xl sm:text-5xl font-bold text-white text-glow-cyan leading-tight mb-2">
              ¡Celebramos el Fenómeno El Niño!
            </h1>

            <p className="text-lg sm:text-xl font-bold text-amber-300 text-glow-amber mb-6">
              "Valoramos la importancia de aprender sobre los efectos del clima en nuestra comunidad"
            </p>

            <div className="max-w-xl mx-auto bg-slate-900/70 border border-cyan-500/30 rounded-2xl p-4 sm:p-5 mb-6">
              <p className="text-sm sm:text-base font-bold text-cyan-200 mb-3">
                1. Elige tu compañero(a) explorador(a):
              </p>
              <div className="grid grid-cols-4 gap-2.5 sm:gap-4 mb-4" id="avatar-selector">
                <button
                  type="button"
                  onClick={() => setSelectedAvatar('🚀')}
                  className="avatar-card selected rounded-2xl p-2.5 flex flex-col items-center"
                >
                  <span className="text-3xl sm:text-4xl mb-1">🚀</span>
                  <span className="text-xs font-bold text-slate-200">Cohete</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedAvatar('🦉')}
                  className="avatar-card rounded-2xl p-2.5 flex flex-col items-center"
                >
                  <span className="text-3xl sm:text-4xl mb-1">🦉</span>
                  <span className="text-xs font-bold text-slate-200">Búho</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedAvatar('🤖')}
                  className="avatar-card rounded-2xl p-2.5 flex flex-col items-center"
                >
                  <span className="text-3xl sm:text-4xl mb-1">🤖</span>
                  <span className="text-xs font-bold text-slate-200">Robot</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedAvatar('🦁')}
                  className="avatar-card rounded-2xl p-2.5 flex flex-col items-center"
                >
                  <span className="text-3xl sm:text-4xl mb-1">🦁</span>
                  <span className="text-xs font-bold text-slate-200">León</span>
                </button>
              </div>

              <label htmlFor="player-name" className="block text-sm font-bold text-cyan-200 mb-1.5">
                2. Escribe tu nombre (opcional):
              </label>
              <input
                id="player-name"
                type="text"
                maxLength="25"
                placeholder="Ej. Estudiante de 5° B"
                defaultValue="Explorador/a"
                className="w-full text-center text-base sm:text-lg font-bold bg-slate-950/90 text-white border-2 border-cyan-400/50 focus:border-cyan-300 focus:outline-none rounded-xl py-2.5 px-4 placeholder-slate-500"
              />
            </div>

            <button
              onClick={() => {
                setGamePhase('playing')
                playClickSound()
              }}
              className="btn-neon-primary text-white font-display text-xl sm:text-2xl font-bold px-8 sm:px-12 py-4 rounded-2xl inline-flex items-center gap-3 cursor-pointer"
            >
              <span>¡EMPEZAR A JUGAR!</span>
              <span className="text-2xl">🎮</span>
            </button>

            <p className="text-xs sm:text-sm text-slate-400 mt-4">
              20 retos divertidos sobre El Niño • Prof. Personal Social
            </p>
          </section>
        )}

        {gamePhase === 'playing' && (
          <section className="neon-panel p-6 sm:p-8 mx-auto max-w-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <span className="text-2xl sm:text-3xl bg-slate-800 p-1.5 rounded-xl border border-amber-400/50">🚀</span>
                <div>
                  <div className="text-xs text-slate-400 font-bold">PUNTOS</div>
                  <div className="font-display text-lg sm:text-xl font-bold text-cyan-300">{score}</div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 sm:gap-3">
                <div
                  id="streak-badge"
                  className="hidden items-center gap-1 bg-orange-950/80 border border-orange-400 px-3 py-1.5 rounded-xl text-orange-300 font-bold text-xs sm:text-sm"
                >
                  <span>🔥 Racha:</span>
                  <span id="hud-streak" className="font-bold">0</span>
                </div>
                <div className="flex items-center gap-1.5 bg-amber-950/75 border-2 border-amber-400/70 px-3.5 py-1.5 rounded-xl">
                  <span className="text-xl">⭐</span>
                  <span id="hud-score" className="font-display text-lg sm:text-xl font-bold text-amber-300">{score}</span>
                </div>
              </div>
            </div>

            <div className="progress-track w-full h-3.5 mb-5">
              <div
                id="progress-bar"
                className="progress-fill h-full"
              />
            </div>

            <div className="bg-slate-900/75 border border-slate-700/80 rounded-2xl p-4 sm:p-6 mb-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span
                  className="badge-category text-pink-200 text-xs sm:text-sm font-bold px-3 py-1 rounded-full"
                >
                  🌡️ Fenómeno El Niño
                </span>
                <span className="text-xs font-bold text-cyan-300/90">
                  Elige la mejor respuesta
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div
                  id="q-visual"
                  className="text-5xl sm:text-6xl bg-slate-950/80 border-2 border-cyan-400/40 rounded-2xl p-4 flex items-center justify-center shrink-0 min-w-[96px] min-h-[96px] shadow-inner"
                >
                  🌊🌞💧
                </div>
                <h2
                  id="q-text"
                  className="font-display text-xl sm:text-2xl md:text-[26px] font-bold text-white leading-snug text-center sm:text-left"
                >
                  {questionData[currentIndex].question}
                </h2>
              </div>
            </div>

            <div id="options-container" className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
              {questionData[currentIndex].options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAnswer(idx)}
                  className="option-btn p-3 sm:p-4 text-left flex items-center gap-3 w-full"
                >
                  <span className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 font-display font-bold text-base sm:text-lg flex items-center justify-center shrink-0">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="text-2xl sm:text-3xl shrink-0">•</span>
                  <span className="font-bold text-base sm:text-lg text-slate-100 leading-snug">
                    {opt.text}
                  </span>
                </button>
              ))}
            </div>

            {answered && (
              <div
                id="feedback-box"
                className="hidden mt-5 rounded-2xl p-4 sm:p-5 border-2 transition-all"
              >
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-start gap-3 text-center sm:text-left">
                    <span id="fb-icon" className="text-3xl sm:text-4xl shrink-0">🌟</span>
                    <div>
                      <h3
                        id="fb-title"
                        className="font-display text-lg sm:text-xl font-bold mb-1"
                      >
                        ¡Excelente respuesta!
                      </h3>
                      <p
                        id="fb-text"
                        className="text-sm sm:text-base text-slate-200 leading-relaxed"
                      >
                        Explicación amigable para niños.
                      </p>
                    </div>
                  </div>

                  <button
                    id="btn-next"
                    onClick={() => nextQuestion()}
                    className="btn-neon-next text-white font-display text-lg font-bold px-6 py-3 rounded-xl shrink-0 inline-flex items-center gap-2 cursor-pointer w-full sm:w-auto justify-center"
                  >
                    <span id="btn-next-label">Siguiente</span>
                    <span>➡️</span>
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {gamePhase === 'final' && (
          <section
            id="screen-end"
            className="neon-panel p-6 sm:p-9 text-center"
          >
            <div className="inline-block px-4 py-1 rounded-full bg-lime-950/80 border border-lime-400 text-lime-300 text-xs sm:text-sm font-bold mb-3">
              ¡Misión Cumplida en la Sala de AIP!
            </div>

            <div className="text-6xl sm:text-7xl mb-2 animate-float">🏆🎖️🌟</div>

            <h2
              className="font-display text-3xl sm:text-4xl font-bold text-white text-glow-lime mb-1"
            >
              ¡Felicitaciones, <span id="final-name" className="text-amber-300">Campeón/a</span>!
            </h2>

            <p
              className="text-lg sm:text-xl font-bold text-cyan-300 text-glow-cyan mb-6"
            >
              Medalla: ¡Super Estrella del 5° "B"!
            </p>

            <div
              className="grid grid-cols-3 gap-3 sm:gap-4 max-w-xl mx-auto mb-6"
            >
              <div
                className="bg-slate-900/85 border-2 border-amber-400/60 rounded-2xl p-3 sm:p-4"
              >
                <div className="text-2xl sm:text-3xl mb-1">⭐</div>
                <div
                  id="final-stars"
                  className="font-display text-2xl sm:text-3xl font-bold text-amber-300"
                >
                  {score} / {questionData.length}
                </div>
                <div className="text-xs font-bold text-slate-300">Estrellas</div>
              </div>

              <div
                className="bg-slate-900/85 border-2 border-lime-400/60 rounded-2xl p-3 sm:p-4"
              >
                <div className="text-2xl sm:text-3xl mb-1">🎯</div>
                <div
                  id="final-accuracy"
                  className="font-display text-2xl sm:text-3xl font-bold text-lime-300"
                >
                  {Math.round((score / questionData.length) * 100)}%
                </div>
                <div className="text-xs font-bold text-slate-300">Exactitud</div>
              </div>

              <div
                className="bg-slate-900/85 border-2 border-fuchsia-400/60 rounded-2xl p-3 sm:p-4"
              >
                <div className="text-2xl sm:text-3xl mb-1">🔥</div>
                <div
                  id="final-streak"
                  className="font-display text-2xl sm:text-3xl font-bold text-fuchsia-300"
                >
                  {maxStreak}
                </div>
                <div className="text-xs font-bold text-slate-300">Mejor Racha</div>
              </div>
            </div>

            <div
              className="max-w-2xl mx-auto bg-slate-900/80 border-2 border-cyan-400/40 rounded-2xl p-4 sm:p-5 mb-7"
            >
              <p className="text-base sm:text-lg font-bold text-cyan-200 mb-1">
                💙 Nuestro mensaje del 5° "A" - I.E. Juan Jiménez Pimentel:
              </p>
              <p
                className="text-sm sm:text-base text-slate-200 leading-relaxed"
              >
                "En nuestra región San Martín, especialmente en Tarapoto, podemos
                experimentar días de mucho calor y cambios en el clima. El fenómeno de
                El Niño puede modificar las condiciones del tiempo. Cuando hace mucho
                calor, las personas necesitan tomar agua segura, descansar y
                protegerse del sol. Si falta agua en las viviendas o en la escuela, se
                dificulta el aseo, la preparación de alimentos y el desarrollo de las
                actividades escolares. También pueden presentarse lluvias intensas que
                aumentan el caudal de los ríos, como el Cumbaza y el Huallaga. Por
                eso debemos evitar acercarnos a las orillas cuando hay crecidas y no
                realizar paseos en lugares peligrosos. Todos podemos colaborar:
                cuidando el agua, evitando exponernos al sol, avisando a un adulto
                cuando nos sentimos mal y ayudando a proteger a nuestra familia y
                comunidad."
              </p>
            </div>

            <button
              onClick={() => {
                setScore(0)
                setCurrentIndex(0)
                setStreak(0)
                setMaxStreak(0)
                setGamePhase('start')
                playClickSound()
              }}
              className="btn-neon-primary text-white font-display text-xl font-bold px-8 py-4 rounded-2xl inline-flex items-center gap-3 cursor-pointer"
            >
              <span>🔄</span>
              <span>JUGAR DE NUEVO</span>
            </button>
          </section>
        )}
      </main>

      <div
        className="fixed bottom-4 left-1/2 -translate-x-1/2 flex gap-2 text-white text-xs uppercase"
      >
        <div>Cuidar</div>
        <div>Proteger</div>
      </div>
    </div>
  )
}

// Animation styles are loaded via Tailwind directives in tailwind.config.js
// No inline stylesheet creation to avoid textContent errors