import { useEffect, useRef } from 'react'
import type { Opponent } from '../data/opponents'

export function useChessEngine(fen: string, shouldMove: boolean, opponent: Opponent, onMove: (move: string) => void) {
  const workerRef = useRef<Worker | null>(null)
  const requestRef = useRef(0)

  useEffect(() => {
    try {
      const workerUrl = `${import.meta.env.BASE_URL}stockfish/stockfish-19-lite-single.js`
      const worker = new Worker(workerUrl)
      workerRef.current = worker
      worker.postMessage('uci')
      worker.postMessage(`setoption name Skill Level value ${opponent.skill}`)
      worker.postMessage('setoption name UCI_LimitStrength value true')
      worker.postMessage(`setoption name UCI_Elo value ${opponent.elo}`)
    } catch {
      workerRef.current = null
    }
  }, [opponent])

  useEffect(() => {
    if (!shouldMove) return
    const request = ++requestRef.current
    const worker = workerRef.current
    if (!worker) return
    const handler = (event: MessageEvent) => {
      const line = String(event.data)
      if (requestRef.current !== request) return
      if (line.startsWith('bestmove')) {
        const move = line.split(/\s+/)[1]
        if (move && move !== '(none)') onMove(move)
      }
    }
    worker.addEventListener('message', handler)
    worker.postMessage('stop')
    worker.postMessage(`position fen ${fen}`)
    worker.postMessage(`go depth ${opponent.depth}`)
    return () => worker.removeEventListener('message', handler)
  }, [fen, shouldMove, opponent, onMove])

  useEffect(() => () => workerRef.current?.terminate(), [])
}
