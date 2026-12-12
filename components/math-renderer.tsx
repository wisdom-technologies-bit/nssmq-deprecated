"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

interface MathRendererProps {
  latex: string
  className?: string
  inline?: boolean
}

export function MathRenderer({ latex, className, inline = false }: MathRendererProps) {
  const mathRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const renderMath = async () => {
      if (typeof window !== "undefined" && mathRef.current) {
        try {
          // Try to use KaTeX if available
          const katex = (window as any).katex
          if (katex) {
            katex.render(latex, mathRef.current, {
              throwOnError: false,
              displayMode: !inline,
            })
            return
          }

          // Fallback to MathJax if available
          const MathJax = (window as any).MathJax
          if (MathJax) {
            mathRef.current.innerHTML = inline ? `\$$${latex}\$$` : `$$${latex}$$`
            await MathJax.typesetPromise([mathRef.current])
            return
          }

          // Final fallback - display raw LaTeX
          mathRef.current.innerHTML = inline ? `\$$${latex}\$$` : `$$${latex}$$`
        } catch (error) {
          console.error("Math rendering error:", error)
          // Fallback to raw LaTeX display
          if (mathRef.current) {
            mathRef.current.innerHTML = inline ? `\$$${latex}\$$` : `$$${latex}$$`
          }
        }
      }
    }

    // Load KaTeX if not already loaded
    if (typeof window !== "undefined" && !(window as any).katex) {
      const link = document.createElement("link")
      link.rel = "stylesheet"
      link.href = "https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css"
      document.head.appendChild(link)

      const script = document.createElement("script")
      script.src = "https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js"
      script.onload = renderMath
      document.head.appendChild(script)
    } else {
      renderMath()
    }
  }, [latex, inline])

  return <div ref={mathRef} className={cn("math-renderer", inline ? "inline-block" : "block", className)} />
}
