import { useEffect } from 'react'
import './report.css'
import { CoverPage, TocPage, IntroductionSection } from './sections/CoverAndIntro'
import { CppEngineSection } from './sections/CppEngine'
import { WasmSection, ReactSection } from './sections/WasmAndFrontend'
import {
  RenderingSection,
  WorkflowSection,
  TestingSection,
  ChallengesSection,
  ConclusionSection,
  ReferencesSection,
} from './sections/RestSections'

export function ProjectReport() {
  useEffect(() => {
    const prevHtml = document.documentElement.style.overflow
    const prevBody = document.body.style.overflow
    const prevRoot = document.getElementById('root')

    document.documentElement.style.overflow = 'auto'
    document.body.style.overflow = 'auto'
    document.body.style.background = '#ebe4d6'
    if (prevRoot) {
      prevRoot.style.height = 'auto'
      prevRoot.style.overflow = 'visible'
    }
    document.title = 'In The Sky — Chess 3D · Project Report'

    return () => {
      document.documentElement.style.overflow = prevHtml
      document.body.style.overflow = prevBody
      document.body.style.background = ''
      if (prevRoot) {
        prevRoot.style.height = ''
        prevRoot.style.overflow = ''
      }
      document.title = 'Chess 3D'
    }
  }, [])

  return (
    <div className="report-root">
      <div className="report-toolbar no-print">
        <div className="report-toolbar__brand">
          <span className="report-toolbar__kicker">In The Sky</span>
          <span className="report-toolbar__title">Project Report</span>
        </div>
        <div className="report-toolbar__actions">
          <a className="rp-btn" href="#/">
            ← Back to game
          </a>
          <button
            type="button"
            className="rp-btn rp-btn--primary"
            onClick={() => window.print()}
            title="Print dialog → Destination: Save as PDF · Paper: A4 · Margins: None · Background graphics: On"
          >
            Download / Export PDF
          </button>
        </div>
      </div>

      <div className="report-shell">
        <CoverPage />
        <TocPage />
        <IntroductionSection />
        <CppEngineSection />
        <WasmSection />
        <ReactSection />
        <RenderingSection />
        <WorkflowSection />
        <TestingSection />
        <ChallengesSection />
        <ConclusionSection />
        <ReferencesSection />
      </div>
    </div>
  )
}
