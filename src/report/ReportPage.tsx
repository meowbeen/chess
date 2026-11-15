import type { ReactNode } from 'react'

export function PageFoot({ notation }: { notation: string }) {
  return (
    <footer className="rp-page-foot">
      <span className="rp-page-foot__title">In The Sky — Chess 3D</span>
      <span className="rp-page-foot__notation">{notation}</span>
      <span className="rp-page-foot__page" />
    </footer>
  )
}

/** One A4 sheet: body scrolls/fills, footer pinned to the bottom edge. */
export function ReportPage({
  id,
  notation,
  cover,
  children,
}: {
  id?: string
  notation?: string
  cover?: boolean
  children: ReactNode
}) {
  return (
    <section
      className={`report-page${cover ? ' report-page--cover' : ''}`}
      id={id}
    >
      <div className="rp-page-body">{children}</div>
      {!cover && notation != null ? <PageFoot notation={notation} /> : null}
    </section>
  )
}
