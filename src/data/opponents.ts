export type OpponentId = 'elf' | 'reindeer' | 'snowman' | 'santa'

export type Opponent = {
  id: OpponentId
  name: string
  elo: number
  quote: string
  description: string
  accent: string
  depth: number
  timeMs: number
  skill: number
}

export const opponents: Opponent[] = [
  { id: 'elf', name: 'Elf', elo: 330, quote: 'Ups! Mam nadzieję, że nie zbijesz moich pionków!', description: 'Wesoły i przyjazny przeciwnik. Podejmuje proste decyzje i lubi zaskakujące błędy.', accent: '#8D5A50', depth: 3, timeMs: 250, skill: 2 },
  { id: 'reindeer', name: 'Renifer', elo: 900, quote: 'Gotowy na mały wyścig?', description: 'Spokojny i sprytny. Chroni bierki i zauważa proste zagrożenia.', accent: '#8A674A', depth: 7, timeMs: 500, skill: 5 },
  { id: 'snowman', name: 'Bałwan', elo: 1500, quote: 'Nie tak łatwo mnie roztopić na szachownicy!', description: 'Opanowany taktyk, który sprawnie łączy kombinacje i lepszą ocenę pozycji.', accent: '#657F87', depth: 10, timeMs: 900, skill: 10 },
  { id: 'santa', name: 'Święty Mikołaj', elo: 2100, quote: 'Ho, ho, ho! Zobaczymy, czy zasłużyłeś na zwycięstwo!', description: 'Doświadczony mistrz szachownicy. Bierze pod uwagę taktykę i długoplanową strategię.', accent: '#9E4145', depth: 14, timeMs: 1500, skill: 16 },
]
