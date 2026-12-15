import type { PieceSymbol } from 'chess.js'

type Props = { type: PieceSymbol; color: 'w' | 'b'; small?: boolean }
const roleNames: Record<PieceSymbol, string> = { k: 'Mikołaj', q: 'Anioł', b: 'Renifer', r: 'Bałwan', n: 'Dziadek do orzechów', p: 'Elf' }

export default function ChessPiece({ type, color, small = false }: Props) {
  const dark = color === 'b'
  const cloth = dark ? '#684A48' : '#A94A4E'
  const cloth2 = dark ? '#3F5E50' : '#F1E4C8'
  const gold = dark ? '#B78C56' : '#D2B16E'
  const skin = dark ? '#D4A17C' : '#F1CDAA'

  return (
    <svg viewBox="0 0 80 80" role="img" aria-label={`${dark ? 'Czarny' : 'Biały'} ${roleNames[type]}`} className={small ? 'chess-piece small' : 'chess-piece'}>
      {type === 'k' && <>
        <ellipse cx="40" cy="68" rx="24" ry="7" fill="#55483D" opacity=".16" />
        <path d="M18 67c2-20 9-29 22-29s20 9 22 29z" fill={cloth} stroke="#55483D" strokeWidth="1.4" />
        <path d="M31 41c2-8 16-8 18 0l-3 10H34z" fill={skin} />
        <path d="M25 31c1-13 29-13 30 0-3 15-27 15-30 0z" fill="#FAF7EC" stroke="#55483D" strokeWidth="1" />
        <path d="M27 25c0-10 26-10 26 0v7H27z" fill={cloth} />
        <circle cx="53" cy="20" r="5" fill="#F6F1E4" /><path d="M28 25c7 4 17 4 24 0" fill="none" stroke="#D7BE81" strokeWidth="2" />
      </>}
      {type === 'q' && <>
        <ellipse cx="40" cy="68" rx="23" ry="7" fill="#55483D" opacity=".16" />
        <path d="M25 64c0-15 5-29 15-29s15 14 15 29z" fill={dark ? '#F1E6D1' : '#FBF8EF'} stroke="#55483D" strokeWidth="1.2" />
        <path d="M18 64c5-16 11-25 18-31-10 2-17 10-18 31zm44 0C57 48 51 40 44 33c10 2 17 10 18 31z" fill={dark ? '#DDD8C5' : '#FFFDF7'} stroke="#55483D" strokeWidth="1.2" />
        <circle cx="40" cy="34" r="8" fill={skin} /><circle cx="40" cy="16" r="10" fill="none" stroke={gold} strokeWidth="2" /><circle cx="40" cy="16" r="4" fill={gold} />
      </>}
      {type === 'b' && <>
        <ellipse cx="40" cy="68" rx="23" ry="7" fill="#55483D" opacity=".16" /><path d="M18 64c4-21 12-32 22-32s18 11 22 32z" fill="#7A563E" stroke="#55483D" strokeWidth="1.3" />
        <path d="M29 38c1-16 21-16 22 0-2 13-20 13-22 0z" fill="#A77958" stroke="#55483D" strokeWidth="1.2" />
        <path d="M24 28c-5-8-2-15 4-20m28 20c5-8 2-15-4-20M31 24c-2-9 1-14 6-16m12 16c2-9-1-14-6-16" fill="none" stroke="#8A694B" strokeWidth="3" strokeLinecap="round" />
        <path d="M22 48c12 5 24 5 36 0" fill="none" stroke={dark ? '#9E4145' : '#C34B50'} strokeWidth="5" /><circle cx="34" cy="35" r="2" fill="#55483D" /><circle cx="46" cy="35" r="2" fill="#55483D" />
      </>}
      {type === 'r' && <>
        <ellipse cx="40" cy="68" rx="24" ry="7" fill="#55483D" opacity=".16" /><circle cx="40" cy="52" r="20" fill="#F7F7ED" stroke="#55483D" strokeWidth="1.3" /><circle cx="40" cy="31" r="14" fill="#FAFAF2" stroke="#55483D" strokeWidth="1.3" /><circle cx="40" cy="16" r="9" fill="#FFFDF7" stroke="#55483D" strokeWidth="1.3" />
        <circle cx="40" cy="15" r="2" fill={dark ? '#526C59' : '#E3B65D'} /><path d="M31 20c4 3 14 3 18 0" fill="none" stroke={cloth} strokeWidth="3" /><path d="M33 31c5-4 9-4 14 0" fill="none" stroke={cloth} strokeWidth="3" /><path d="M40 33l10 4-10 3-10-3z" fill="#D66B3A" />
        <path d="M24 48c10 5 22 5 32 0" fill="none" stroke={dark ? '#4B5F55' : '#A94A4E'} strokeWidth="5" />
      </>}
      {type === 'n' && <>
        <ellipse cx="40" cy="68" rx="23" ry="7" fill="#55483D" opacity=".16" /><path d="M18 67c3-19 10-30 22-30s19 11 22 30z" fill={cloth} stroke="#55483D" strokeWidth="1.3" /><path d="M25 28c2-12 30-12 30 0v12H25z" fill={cloth2} stroke="#55483D" strokeWidth="1.2" />
        <path d="M31 16c5-7 13-7 18 0l-2 12H33z" fill={dark ? '#526C59' : '#55483D'} /><path d="M34 29c2 8 10 10 13 3" fill="none" stroke={skin} strokeWidth="5" /><path d="M27 44c9 5 17 5 26 0" fill="none" stroke={gold} strokeWidth="3" /><circle cx="50" cy="25" r="2" fill="#F5F0E3" />
      </>}
      {type === 'p' && <>
        <ellipse cx="40" cy="68" rx="20" ry="6" fill="#55483D" opacity=".16" /><path d="M24 66c2-13 7-21 16-21s14 8 16 21z" fill={dark ? '#526C59' : '#A94A4E'} stroke="#55483D" strokeWidth="1.2" />
        <circle cx="40" cy="38" r="12" fill={skin} stroke="#55483D" strokeWidth="1.2" /><path d="M29 31c2-12 20-12 22 0-7 5-15 5-22 0z" fill={dark ? '#526C59' : '#A94A4E'} stroke="#55483D" strokeWidth="1.1" /><circle cx="52" cy="25" r="5" fill={dark ? '#7D5A57' : '#F6F1E4'} /><circle cx="35" cy="39" r="1.5" fill="#55483D" /><circle cx="45" cy="39" r="1.5" fill="#55483D" />
      </>}
    </svg>
  )
}
