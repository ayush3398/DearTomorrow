import LetterCard from './LetterCard'

export default function Archive({ letters }) {
  const sorted = [...letters].sort((a, b) => a.deliverOn.localeCompare(b.deliverOn))
  return <ol className="space-y-6 border-l border-line">{sorted.map((l) => <LetterCard key={l.id} {...l} />)}</ol>
}
