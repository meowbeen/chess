interface Props {
  moves: string[]
}

export function MoveHistory({ moves }: Props) {
  const rows: { number: number; white?: string; black?: string }[] = []
  for (let i = 0; i < moves.length; i += 2) {
    rows.push({
      number: i / 2 + 1,
      white: moves[i],
      black: moves[i + 1],
    })
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <h2 className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#8a7a64]">
        Moves
      </h2>
      <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border border-[#2e2820] bg-[#14110e]/40 pr-1">
        {rows.length === 0 ? (
          <p className="px-3 py-4 text-sm text-[#6d6254]">No moves yet</p>
        ) : (
          <ol className="divide-y divide-[#2a241c]">
            {rows.map((row) => (
              <li key={row.number} className="grid grid-cols-[2rem_1fr_1fr] gap-2 px-3 py-1.5 text-sm">
                <span className="text-[#6d6254]">{row.number}.</span>
                <span className="font-medium text-[#e8dcc8]">{row.white}</span>
                <span className="font-medium text-[#e8dcc8]">{row.black ?? ''}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  )
}
