import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Home, ArrowLeft } from "lucide-react"
import Image from "next/image"

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardContent className="p-8 text-center">
          {/* Company Logo */}
          <div className="mb-6">
            <Image
              src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS080N9McvjV9009O4tyKgT9zPThKNu-uWE_RVZ5ZUhsO9df_j-DD6OJg2b&s=10"
              alt="Wisdom Technologies Logo"
              width={120}
              height={60}
              className="mx-auto"
              priority
            />
          </div>

          {/* 404 Error */}
          <div className="mb-6">
            <p className="text-gray-600 mb-6">
              Sorry, we couldn't find the page you're looking for. The page might have been moved, deleted, or you
              entered the wrong URL.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button asChild className="w-full">
              <Link href="/programs">
                <Home className="h-4 w-4 mr-2" />
                Go to Programs
              </Link>
            </Button>

            <Button variant="outline" asChild className="w-full bg-transparent">
              <Link href="javascript:history.back()">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Go Back
              </Link>
            </Button>
          </div>

          {/* Help Text */}
<div className="mt-6 pt-6 border-t border-gray-200">
  <p className="text-sm text-gray-500">
    Need help?{" "}
    <Button asChild variant="link" className="p-0 h-auto font-medium text-blue-600 hover:underline">
      <a
        href={`mailto:care@wisdomdigitaltech.com?subject=Support%20Request%20-%20Wisdom%20Care%20Foundation&body=${encodeURIComponent(`
Hello Wisdom Care Foundation Support,

I need assistance with the following issue:

---------------------------------------
Type here...
---------------------------------------


Thank you,
[Your Name]
        `)}`}
      >
        Contact Us
      </a>
    </Button>
  </p>
</div>
        </CardContent>
      </Card>
    </div>
  )
}
