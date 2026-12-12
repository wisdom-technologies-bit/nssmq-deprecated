"use client"

import { useEffect, useRef } from "react"
import katex from "katex"
import "katex/dist/katex.min.css"

interface LaTeXRendererProps {
  content: string
}

/**
 * Automatically detects LaTeX expressions in text:
 * - Inline math: $...$
 * - Display math: $$...$$
 * 
 * Example:
 *  "Find $x$ if $x^2 = 9$" → renders both text + inline math
 */
export default function LaTeXRenderer({ content }: LaTeXRendererProps) {
  const ref = useRef<HTMLDivElement>(null)

  // Helper to split content into text + LaTeX segments
  function parseLaTeX(text: string) {
    const regex = /(\$\$[^$]+\$\$|\$[^$]+\$)/g
    const parts: { type: "text" | "math"; content: string; displayMode?: boolean }[] = []

    let lastIndex = 0
    let match

    while ((match = regex.exec(text)) !== null) {
      // Push preceding plain text
      if (match.index > lastIndex) {
        parts.push({ type: "text", content: text.slice(lastIndex, match.index) })
      }

      const latex = match[0]
      const displayMode = latex.startsWith("$$")
      parts.push({
        type: "math",
        content: latex.replace(/\$\$/g, "").replace(/\$/g, "").trim(),
        displayMode,
      })

      lastIndex = regex.lastIndex
    }

    // Push remaining text after the last LaTeX match
    if (lastIndex < text.length) {
      parts.push({ type: "text", content: text.slice(lastIndex) })
    }

    return parts
  }

  useEffect(() => {
    if (!ref.current) return
    ref.current.innerHTML = ""

    const segments = parseLaTeX(content)

    segments.forEach(({ type, content, displayMode }) => {
      const span = document.createElement("span")

      if (type === "text") {
        span.textContent = content
      } else {
        try {
          katex.render(content, span, {
            throwOnError: false,
            displayMode,
          })
        } catch (error) {
          console.error("KaTeX render error:", error)
          span.textContent = content
        }
      }

      ref.current?.appendChild(span)
    })
  }, [content])

  return <div ref={ref} className="overflow-x-auto" />
}
