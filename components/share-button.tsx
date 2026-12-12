"use client"

import { Button } from "@/components/ui/button"
import { Share2 } from "lucide-react"
import { useState } from "react"
import { toast } from "@/hooks/use-toast"

interface ShareButtonProps {
  url: string
  title: string
  text: string
  size?: "sm" | "default" | "lg"
}

export function ShareButton({ url, title, text, size = "default" }: ShareButtonProps) {
  const [isSharing, setIsSharing] = useState(false)

  const handleShare = async () => {
    setIsSharing(true)

    try {
      if (navigator.share) {
        await navigator.share({
          title,
          text,
          url,
        })
      } else {
        // Fallback to clipboard
        await navigator.clipboard.writeText(url)
        toast({
          title: "Link copied!",
          description: "The link has been copied to your clipboard.",
        })
      }
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") {
        // Fallback to clipboard if share fails
        try {
          await navigator.clipboard.writeText(url)
          toast({
            title: "Link copied!",
            description: "The link has been copied to your clipboard.",
          })
        } catch (clipboardError) {
          toast({
            title: "Share failed",
            description: "Unable to share or copy the link.",
            variant: "destructive",
          })
        }
      }
    } finally {
      setIsSharing(false)
    }
  }

  return (
    <Button variant="ghost" size={size} onClick={handleShare} disabled={isSharing} className="gap-2">
      <Share2 className="h-4 w-4" />
      {size !== "sm" && "Share"}
    </Button>
  )
}
