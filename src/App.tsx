import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Chess, type PieceSymbol, type Square } from 'chess.js'
import ChessPiece from './components/ChessPiece'
import { opponents } from './data/opponents'
import { useChessEngine } from './engine/useChessEngine'
import './App.css'

type Stats = { played: number; wins: number; losses: number; draws: number }
type TimeControl = 'none' | '5' | '10' | '15'

const pieceLabels: Record<PieceSymbol, { short: string; name: string }> = {
  k: { short: 'K', name: 'Król · Mikołaj' },
  q: { short: 'H', name: 'Hetman · Anioł' },
  b: { short: 'G', name: 'Goniec · Renifer' },
  r: { short: 'W', name: 'Wieża · Bałwan' },
  n: { short: 'S', name: 'Skoczek · Dziadek do orzechów' },
  p: { short: 'P', name: 'Pion · Elf' },
}

function formatTime(seconds: number) {
  const safe = Math.max(0, Math.ceil(seconds))
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`
}

export default function App() {
  const [game, setGame] = useState(() => new Chess())
  const [selected, setSelected] = useState<Square | null>(null)
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null)
  const [flipped, setFlipped] = useState(false)
  const [playerColor, setPlayerColor] = useState<'w' | 'b'>(() => (localStorage.getItem('cc-player-color') as 'w' | 'b') || 'w')
  const [opponentId, setOpponentId] = useState(() => localStorage.getItem('cc-opponent') || 'elf')
  const opponent = opponents.find((item) => item.id === opponentId) || opponents[0]
  const [timeControl, setTimeControl] = useState<TimeControl>(() => (localStorage.getItem('cc-time') as TimeControl) || 'none')
  const [music, setMusic] = useState(() => localStorage.getItem('cc-music') === 'true')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [opponentsOpen, setOpponentsOpen] = useState(false)
  const [resultOpen, setResultOpen] = useState(false)
  const [promotion, setPromotion] = useState<{ from: Square; to: Square } | null>(null)
  const [stats, setStats] = useState<Stats>(() => {
    try { return JSON.parse(localStorage.getItem('cc-stats') || '') as Stats } catch { return { played: 0, wins: 0, losses: 0, draws: 0 } }
  })
  const [clocks, setClocks] = useState({ w: timeControl === 'none' ? 0 : Number(timeControl) * 60, b: timeControl === 'none' ? 0 : Number(timeControl) * 60 })
  const clockRef = useRef({ w: clocks.w, b: clocks.b })
  const recordedRef = useRef(false)

  const botTurn = game.turn() !== playerColor && !game.isGameOver()

  const refreshGame = useCallback((next: Chess) => setGame(new Chess(next.fen(), { skipValidation: true })), [])

  const makeMove = useCallback((from: Square, to: Square, promotionType: PieceSymbol = 'q') => {
    if (game.isGameOver() || promotion) return false
    try {
      const move = game.move({ from, to, promotion: promotionType })
      if (!move) return false
      setLastMove({ from: move.from, to: move.to })
      setSelected(null)
      refreshGame(game)
      return true
    } catch {
      return false
    }
  }, [game, promotion, refreshGame])

  const handleBotMove = useCallback((uciMove: string) => {
    if (game.isGameOver()) return
    const from = uciMove.slice(0, 2) as Square
    const to = uciMove.slice(2, 4) as Square
    const promoted = uciMove[4] as PieceSymbol | undefined
    makeMove(from, to, promoted || 'q')
  }, [game, makeMove])

  useChessEngine(game.fen(), botTurn, opponent, handleBotMove)

  useEffect(() => {
    if (!botTurn) return
    const fallback = window.setTimeout(() => {
      if (game.isGameOver()) return
      const moves = game.moves({ verbose: true })
      if (!moves.length) return
      const captures = moves.filter((move) => move.isCapture())
      const pool = captures.length && opponent.elo >= 900 ? captures : moves
      const move = pool[Math.floor(Math.random() * pool.length)]
      makeMove(move.from, move.to, move.promotion || 'q')
    }, opponent.timeMs)
    return () => window.clearTimeout(fallback)
  }, [botTurn, game, opponent, makeMove])

  useEffect(() => {
    clockRef.current = clocks
  }, [clocks])

  useEffect(() => {
    if (timeControl === 'none' || game.isGameOver()) return
    const timer = window.setInterval(() => {
      const turn = game.turn()
      setClocks((current) => {
        if (current[turn] <= 0) return current
        return { ...current, [turn]: current[turn] - 1 }
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [game, timeControl])

  useEffect(() => {
    if (!game.isGameOver()) { recordedRef.current = false; return }
    if (recordedRef.current) return
    recordedRef.current = true
    const draw = game.isDraw()
    const winner = draw ? null : game.turn() === 'w' ? 'b' : 'w'
    setStats((current) => {
      const next = { ...current, played: current.played + 1 }
      if (draw) next.draws++
      else if (winner === playerColor) next.wins++
      else next.losses++
      localStorage.setItem('cc-stats', JSON.stringify(next))
      return next
    })
    setResultOpen(true)
  }, [game, playerColor])

  useEffect(() => {
    localStorage.setItem('cc-player-color', playerColor)
  }, [playerColor])
  useEffect(() => localStorage.setItem('cc-opponent', opponentId), [opponentId])
  useEffect(() => localStorage.setItem('cc-music', String(music)), [music])
  useEffect(() => localStorage.setItem('cc-time', timeControl), [timeControl])

  const board = useMemo(() => {
    const values = game.board()
    const squares: { square: Square; piece: ReturnType<Chess['get']> | null }[] = []
    values.forEach((row, rowIndex) => row.forEach((piece, colIndex) => {
      const file = 'abcdefgh'[flipped ? 7 - colIndex : colIndex]
      const rank = flipped ? rowIndex + 1 : 8 - rowIndex
      squares.push({ square: `${file}${rank}` as Square, piece })
    }))
    if (flipped) return squares.slice().reverse()
    return squares
  }, [game, flipped])

  const legalMoves = useMemo(() => selected ? game.moves({ square: selected, verbose: true }) : [], [game, selected])
  const checkedKing = useMemo(() => {
    if (!game.isCheck()) return null
    const king = game.findPiece({ type: 'k', color: game.turn() })[0]
    return king || null
  }, [game])

  const handleSquare = (square: Square) => {
    if (game.isGameOver() || game.turn() !== playerColor) return
    const piece = game.get(square)
    if (selected) {
      const move = game.moves({ square: selected, verbose: true }).find((item) => item.to === square)
      if (move) {
        if (move.promotion) setPromotion({ from: selected, to: square })
        else makeMove(selected, square)
        return
      }
    }
    if (piece?.color === playerColor) setSelected(square)
    else setSelected(null)
  }

  const resetGame = (newOpponent = opponentId, newColor = playerColor) => {
    setGame(new Chess())
    setSelected(null)
    setLastMove(null)
    setResultOpen(false)
    recordedRef.current = false
    setOpponentId(newOpponent)
    setPlayerColor(newColor)
    setFlipped(newColor === 'b')
    const seconds = timeControl === 'none' ? 0 : Number(timeControl) * 60
    setClocks({ w: seconds, b: seconds })
  }

  const confirmNew = () => {
    if (!game.isGameOver() && game.history().length && !window.confirm('Rozpocząć nową partię? Obecna rozgrywka zostanie utracona.')) return
    resetGame()
  }

  const undo = () => {
    if (!game.history().length) return
    game.undo()
    if (game.turn() !== playerColor) game.undo()
    setLastMove(null)
    setSelected(null)
    refreshGame(game)
  }

  const status = game.isCheckmate() ? 'Szach-mat' : game.isStalemate() ? 'Pat' : game.isDraw() ? 'Remis' : game.isCheck() ? 'Szach' : botTurn ? 'Przeciwnik analizuje' : 'Twoja kolej'
  const history = game.history()

  return (
    <div className="app-shell">
      <div className="snow" aria-hidden="true">{Array.from({ length: 22 }, (_, index) => <i key={index} />)}</div>
      <header className="topbar">
        <button className="brand" onClick={() => setOpponentsOpen(true)} aria-label="Otwórz wybor przeciwnika">
          <span className="brand-star">✦</span>
          <span><b>Christmas</b> <em>Chess</em></span>
        </button>
        <div className="header-actions">
          <button className={`icon-button ${music ? 'active' : ''}`} onClick={() => setMusic(!music)} title={music ? 'Wyłącz muzykę' : 'Włącz muzykę'}>{music ? '♪' : '♩'}</button>
          <button className="icon-button" onClick={() => setOpponentsOpen(true)} title="Przeciwnicy">◉</button>
          <button className="icon-button" onClick={() => setSettingsOpen(true)} title="Ustawienia">⚙</button>
        </div>
      </header>

      <main className="game-layout">
        <section className="board-column">
          <div className="board-status"><span className={game.isCheck() ? 'status-dot danger' : 'status-dot'} />{status}</div>
          <div className="board-wrap">
            <div className="board" role="grid" aria-label="Szachownica">
              {board.map(({ square, piece }) => {
                const file = square[0]
                const rank = square[1]
                const row = 8 - Number(rank)
                const col = 'abcdefgh'.indexOf(file)
                const legal = legalMoves.find((move) => move.to === square)
                const isSelected = selected === square
                const isLast = lastMove?.from === square || lastMove?.to === square
                return (
                  <button
                    key={square}
                    className={`square ${(row + col) % 2 === 0 ? 'light' : 'dark'} ${isSelected ? 'selected' : ''} ${isLast ? 'last' : ''} ${checkedKing === square ? 'check' : ''}`}
                    onClick={() => handleSquare(square)}
                    draggable={!!piece}
                    onDragStart={(event) => {
                      if (piece?.color === playerColor) { setSelected(square); event.dataTransfer.effectAllowed = 'move' }
                      else event.preventDefault()
                    }}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => { event.preventDefault(); if (selected) handleSquare(square) }}
                    role="gridcell"
                    aria-label={`Pole ${square}`}
                  >
                    {col === 0 && <span className="coord rank">{rank}</span>}
                    {row === 7 && <span className="coord file">{file}</span>}
                    {legal && <span className={piece ? 'legal capture' : 'legal'} />}
                    {piece && (
                      <>
                        <ChessPiece type={piece.type} color={piece.color} />
                        <span
                          className={`piece-badge ${piece.color === 'w' ? 'white-piece' : 'black-piece'}`}
                          title={`${pieceLabels[piece.type].name}`}
                          aria-label={pieceLabels[piece.type].name}
                        >
                          {pieceLabels[piece.type].short}
                        </span>
                      </>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
          <div className="player-bar">
            <div>
              <span className="player-avatar">{playerColor === 'w' ? '🎅' : '🎄'}</span>
              <div><strong>Ty</strong><small>{playerColor === 'w' ? 'Białe bierki' : 'Czarne bierki'}</small></div>
            </div>
            <div className="color-choice">
              <button className={playerColor === 'w' ? 'active' : ''} onClick={() => resetGame(opponentId, 'w')}>Białe</button>
              <button className={playerColor === 'b' ? 'active' : ''} onClick={() => resetGame(opponentId, 'b')}>Czarne</button>
            </div>
          </div>
        </section>

        <aside className="game-panel">
          <button className="opponent-profile" onClick={() => setOpponentsOpen(true)}>
            <div className="opponent-avatar" style={{ borderColor: opponent.accent }}><span>{opponent.id === 'santa' ? '🎅' : opponent.id === 'snowman' ? '☃' : opponent.id === 'reindeer' ? '🦌' : '🧝'}</span></div>
            <div><small>Przeciwnik</small><strong>{opponent.name}</strong><span>{opponent.elo} ELO</span></div>
          </button>
          {timeControl !== 'none' && <div className="clocks"><div className={game.turn() === 'w' ? 'running' : ''}><b>Białe</b><strong>{formatTime(clocks.w)}</strong></div><div className={game.turn() === 'b' ? 'running' : ''}><b>Czarne</b><strong>{formatTime(clocks.b)}</strong></div></div>}
          <blockquote>„{opponent.quote}”</blockquote>
          <div className="history-header"><span>Historia ruchów</span><small>{history.length} posunięć</small></div>
          <div className="move-history">
            {Array.from({ length: Math.ceil(history.length / 2) }, (_, index) => (
              <div className="move-row" key={index}><b>{index + 1}.</b><span>{history[index * 2]}</span><span>{history[index * 2 + 1] || ''}</span></div>
            ))}
            {!history.length && <p className="empty-history">Rozgrywka dopiero się zaczyna</p>}
          </div>
          <div className="game-controls">
            <button onClick={undo} disabled={!history.length}>↶ Cofnij</button>
            <button onClick={() => setFlipped((value) => !value)}>⟳ Obróć</button>
            <button className="primary" onClick={confirmNew}>Nowa gra</button>
          </div>
        </aside>
      </main>

      {settingsOpen && (
        <div className="modal-backdrop" onMouseDown={() => setSettingsOpen(false)}>
          <section className="modal settings-modal" onMouseDown={(event) => event.stopPropagation()}>
            <button className="modal-close" onClick={() => setSettingsOpen(false)}>×</button>
            <h2>Ustawienia</h2>
            <label>Limit czasu
              <select value={timeControl} onChange={(event) => { const value = event.target.value as TimeControl; setTimeControl(value); resetGame(opponentId, playerColor) }}>
                <option value="none">Bez limitu</option><option value="5">5 + 0</option><option value="10">10 + 0</option><option value="15">15 + 10</option>
              </select>
            </label>
            <label><span>Muzyka</span><input type="checkbox" checked={music} onChange={(event) => setMusic(event.target.checked)} /></label>
            <div className="stats-card"><h3>Twoje statystyki</h3><div><span><b>{stats.played}</b>Partie</span><span><b>{stats.wins}</b>Wygrane</span><span><b>{stats.losses}</b>Porażki</span><span><b>{stats.draws}</b>Remisy</span></div></div>
          </section>
        </div>
      )}

      {opponentsOpen && (
        <div className="modal-backdrop" onMouseDown={() => setOpponentsOpen(false)}>
          <section className="modal opponent-modal" onMouseDown={(event) => event.stopPropagation()}>
            <button className="modal-close" onClick={() => setOpponentsOpen(false)}>×</button>
            <h2>Wybierz przeciwnika</h2>
            <div className="opponent-grid">
              {opponents.map((item) => (
                <article key={item.id} className={item.id === opponentId ? 'chosen' : ''} onClick={() => resetGame(item.id, playerColor)}>
                  <div className="card-avatar" style={{ background: item.accent }}><span>{item.id === 'santa' ? '🎅' : item.id === 'snowman' ? '☃' : item.id === 'reindeer' ? '🦌' : '🧝'}</span></div>
                  <h3>{item.name}</h3><strong>{item.elo} ELO</strong><p>{item.description}</p><button>Zagraj z nim</button>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {promotion && (
        <div className="modal-backdrop"><section className="modal promotion-modal"><h2>Promocja pionka</h2><div>{(['q', 'r', 'b', 'n'] as PieceSymbol[]).map((type) => <button key={type} onClick={() => { makeMove(promotion.from, promotion.to, type); setPromotion(null) }}><ChessPiece type={type} color={playerColor} /></button>)}</div></section></div>
      )}

      {resultOpen && (
        <div className="modal-backdrop"><section className="modal result-modal"><div className="result-stars">✦ ✧ ✦</div><h2>{game.isDraw() ? 'Świąteczny pokój na szachownicy!' : game.turn() === playerColor ? 'Tym razem wygrała zima.' : 'Udało Ci się! Mikołaj jest pod wrażeniem!'}</h2><p>{game.isCheckmate() ? 'Szach-mat' : 'Remis'} · {history.length} ruchów</p><button className="primary" onClick={() => resetGame()}>Zagraj ponownie</button><button onClick={() => { setResultOpen(false); setOpponentsOpen(true) }}>Wybierz przeciwnika</button></section></div>
      )}
    </div>
  )
}
