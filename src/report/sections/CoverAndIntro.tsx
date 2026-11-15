import { ArchitectureDiagram } from '../Diagrams'
import { ReportPage } from '../ReportPage'

export function CoverPage() {
  const squares = Array.from({ length: 64 }, (_, i) => {
    const rank = Math.floor(i / 8)
    const file = i % 8
    return (rank + file) % 2 === 1
  })

  return (
    <ReportPage id="cover" cover>
      <div className="rp-cover">
        <div className="rp-cover__sky">
          <span className="rp-cover__deco" style={{ top: '6%', left: '4%', color: '#ff4b4b', transform: 'rotate(-16deg)' }}>
            ♞
          </span>
          <span className="rp-cover__deco" style={{ top: '10%', right: '5%', color: '#2f5bff', transform: 'rotate(12deg)' }}>
            ♜
          </span>
          <span
            className="rp-cover__deco"
            style={{ bottom: '18%', left: '7%', color: '#3ddc97', transform: 'rotate(10deg)', fontSize: '3.2rem' }}
          >
            ♝
          </span>
          <span
            className="rp-cover__deco"
            style={{ bottom: '14%', right: '8%', color: '#ffe14d', transform: 'rotate(-10deg)', fontSize: '3.2rem' }}
          >
            ♟
          </span>

          <p className="rp-cover__kicker">IN THE SKY</p>
          <h1 className="rp-cover__title">CHESS</h1>
          <p className="rp-cover__sub">PROJECT REPORT · PROGRAMMING FUNDAMENTALS</p>

          <div className="rp-cover__board" aria-hidden>
            {squares.map((dark, i) => (
              <div key={i} className="rp-cover__sq" style={{ background: dark ? '#8b6344' : '#e8dcc8' }} />
            ))}
          </div>
        </div>

        <div className="rp-cover__meta">
          <div>
            <h2 className="rp-cover__project">In The Sky — Chess 3D</h2>
            <p className="rp-cover__tagline">A 3D Chess Application Powered by a C++ Chess Engine</p>
          </div>

          <dl className="rp-meta-grid">
            <div className="rp-meta-item">
              <dt>Course</dt>
              <dd>Programming Fundamentals</dd>
            </div>
            <div className="rp-meta-item">
              <dt>Submitted to</dt>
              <dd>Miss Hafiza Ayesha</dd>
            </div>
            <div className="rp-meta-item">
              <dt>Submitted by</dt>
              <dd>
                Mubeen Khan (26F-AI-008)
                <br />
                Zoraiz Rashid (26F-AI-018)
                <br />
                Ahtisham (26F-AI-053)
                <br />
                Muhammad Yousuf (26F-AI-025)
              </dd>
            </div>
            <div className="rp-meta-item">
              <dt>University</dt>
              <dd>Dawood University of Engineering and Technology</dd>
            </div>
            <div className="rp-meta-item">
              <dt>Submission date</dt>
              <dd>15 November 2026</dd>
            </div>
            <div className="rp-meta-item">
              <dt>Technical stack</dt>
              <dd>C++17 · Emscripten/WASM · React · R3F</dd>
            </div>
          </dl>
        </div>
      </div>
    </ReportPage>
  )
}

export function TocPage() {
  const items = [
    { id: 'introduction', num: '01', label: 'Introduction & Project Overview' },
    { id: 'cpp-engine', num: '02', label: 'C++ Chess Engine — Core of the Application' },
    { id: 'wasm', num: '03', label: 'WebAssembly — Connecting C++ to the Web' },
    { id: 'react', num: '04', label: 'React Frontend — UI & Interaction' },
    { id: 'rendering', num: '05', label: '3D Rendering & Assets' },
    { id: 'workflow', num: '06', label: 'System Workflow' },
    { id: 'testing', num: '07', label: 'Testing & Validation' },
    { id: 'challenges', num: '08', label: 'Challenges & Learning Outcomes' },
    { id: 'conclusion', num: '09', label: 'Conclusion & Future Improvements' },
    { id: 'references', num: '10', label: 'References' },
  ]

  return (
    <ReportPage id="toc" notation="1. e4 …">
      <p className="rp-chapter-mark">
        <span className="rp-chapter-mark__piece">♟</span> Contents
      </p>
      <h1 className="rp-h1">Table of Contents</h1>
      <p className="rp-lead">
        This report follows the technical narrative of the product itself: C++ chess engine →
        WebAssembly → React frontend → 3D assets.
      </p>
      <ul className="rp-toc">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href="#/report"
              onClick={(e) => {
                e.preventDefault()
                document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
            >
              <span className="rp-toc__num">{item.num}</span>
              <span className="rp-toc__label">{item.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </ReportPage>
  )
}

export function IntroductionSection() {
  return (
    <>
      <ReportPage id="introduction" notation="1… e5">
        <p className="rp-chapter-mark">
          <span className="rp-chapter-mark__piece">♞</span> Chapter 01
        </p>
        <h1 className="rp-h1">Introduction &amp; Project Overview</h1>

        <p className="rp-lead">
          <em>In The Sky — Chess 3D</em> pairs a custom C++ rules engine with a browser-based
          3D interface. The engine compiles to WebAssembly so course-level C++ drives a polished
          React experience.
        </p>

        <h2 className="rp-h2">What the project is</h2>
        <p className="rp-p">
          Two humans can play locally, or one human can face Stockfish. Regardless of mode,{' '}
          <strong>every legality decision</strong> — legal moves, check, mate, stalemate, castling,
          en passant, promotion, and undo — lives in the C++ class <code>ChessEngine</code>. React
          Three Fiber draws the board; UI overlays talk to the engine through a thin TypeScript
          wrapper.
        </p>

        <h2 className="rp-h2">Why chess?</h2>
        <p className="rp-p">
          Chess forces precise modelling: sixty-four squares, six piece types, two colours, and
          interlocking special cases. Enums, structures, loops, and functions earn their keep, and
          a wrong legality check is immediately visible on the board.
        </p>

        <h2 className="rp-h2">Objectives</h2>
        <ul className="rp-list">
          <li>Implement a complete chess rules engine in C++17.</li>
          <li>Expose that engine to the browser via Emscripten / WebAssembly.</li>
          <li>Keep React free of duplicated chess legality logic.</li>
          <li>Visualise positions with a 3D board and Staunton-style pieces.</li>
          <li>Demonstrate Programming Fundamentals through an end-to-end system.</li>
        </ul>

        <h2 className="rp-h2">Problem statement</h2>
        <p className="rp-p">
          A chess UI alone is incomplete without a trustworthy rules layer. Encoding legality
          across pawns, sliding pieces, king safety, and special moves is the hard problem — solved
          in C++, then delivered through the web stack without duplicating rules in TypeScript.
        </p>
      </ReportPage>

      <ReportPage id="introduction-arch" notation="1… e5">
        <p className="rp-chapter-mark">
          <span className="rp-chapter-mark__piece">♞</span> Chapter 01 · continued
        </p>
        <h1 className="rp-h1">System Architecture</h1>
        <p className="rp-p">
          Source under <code>cpp/</code> defines the engine and Embind exports. <code>em++</code>{' '}
          emits <code>chess.js</code> / <code>chess.wasm</code>. Vite bundles them with React. At
          runtime <code>useGame</code> loads the module, calls <code>initializeGame()</code>, and
          refreshes a snapshot after every successful move. The 3D scene reads that snapshot.
        </p>

        <ArchitectureDiagram />

        <div className="rp-callout">
          <strong>Design invariant.</strong> Stockfish may suggest moves and evaluation in AI mode,
          but it is never the rules authority. FEN from the C++ engine is the bridge to Stockfish.
        </div>
      </ReportPage>
    </>
  )
}
