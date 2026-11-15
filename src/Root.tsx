import { useEffect, useState } from 'react'
import App from './App'
import { ProjectReport } from './report/ProjectReport'

function isReportHash(hash: string) {
  return hash === '#/report' || hash.startsWith('#/report/')
}

export function Root() {
  const [report, setReport] = useState(() => isReportHash(window.location.hash))

  useEffect(() => {
    const sync = () => setReport(isReportHash(window.location.hash))
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  return report ? <ProjectReport /> : <App />
}
