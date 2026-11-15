interface Props {
  file: string
  language?: string
  children: string
}

/** Lightweight highlight for C++/TS excerpts used in the report. */
function highlight(code: string, language: string): string {
  const escaped = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

  if (language === 'text') return escaped

  const keywords =
    language === 'cpp'
      ? /\b(void|bool|int|const|return|if|else|for|while|class|struct|enum|public|private|true|false|static|auto|nullptr|using|namespace|std|string|vector|array|switch|case|break|default|new|delete)\b/g
      : /\b(const|let|var|function|async|await|return|if|else|for|while|import|from|export|type|interface|true|false|null|undefined|new|class|extends)\b/g

  const types =
    language === 'cpp'
      ? /\b(Color|PieceType|GameStatus|Piece|Move|UndoState|ChessEngine|std::string|std::vector|std::array)\b/g
      : /\b(Promise|WasmModule|PieceChar|LegalMove|PlayerColor|GameStatus|PromotionPiece)\b/g

  return escaped
    .replace(/(\/\/.*$)/gm, '<span class="tok-cm">$1</span>')
    .replace(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/g, '<span class="tok-str">$1</span>')
    .replace(/\b(\d+)\b/g, '<span class="tok-num">$1</span>')
    .replace(types, '<span class="tok-type">$1</span>')
    .replace(keywords, '<span class="tok-kw">$1</span>')
}

export function CodeBlock({ file, language = 'cpp', children }: Props) {
  const html = highlight(children.trimEnd(), language)

  return (
    <div className="rp-code">
      <div className="rp-code__bar">
        <span>{file}</span>
        <span>{language}</span>
      </div>
      <pre>
        <code dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
    </div>
  )
}
