import { CheckCircle, ArrowRight, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

interface PaymentSuccessPageProps {
  params: { school_name: string }
  searchParams: { ref?: string }
}

export default function PaymentSuccessPage({ params, searchParams }: PaymentSuccessPageProps) {
  const { school_name } = params
  const { ref } = searchParams

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-2xl mx-auto text-center">
          <div className="mb-8">
            <CheckCircle className="h-24 w-24 text-success mx-auto mb-6" />
            <h1 className="text-3xl font-bold mb-4">Payment Successful!</h1>
            <p className="text-lg text-muted-foreground mb-6">
              Your registration for the Wisdom Care Foundation Mathematics Scholarship Quiz has been confirmed.
            </p>
          </div>

          <div className="bg-card border rounded-lg p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">What's Next?</h2>
            <div className="space-y-4 text-left">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-accent mt-0.5" />
                <div>
                  <p className="font-medium">Check Your Email</p>
                  <p className="text-sm text-muted-foreground">
                    Your Participation ID and quiz instructions have been sent to your registered email address.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ArrowRight className="h-5 w-5 text-accent mt-0.5" />
                <div>
                  <p className="font-medium">Quiz Access</p>
                  <p className="text-sm text-muted-foreground">
                    You'll receive quiz access details 24 hours before the competition starts.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {ref && (
            <div className="bg-muted/50 rounded-lg p-4 mb-8">
              <p className="text-sm text-muted-foreground">
                Transaction Reference: <span className="font-mono font-medium">{ref}</span>
              </p>
            </div>
          )}

          <div className="space-y-4">
            <Link href={`/quiz/${school_name}/leaderboard`}>
              <Button size="lg" className="w-full sm:w-auto">
                View Leaderboard
              </Button>
            </Link>
            <Link href="/">
              <Button variant="outline" size="lg" className="w-full sm:w-auto bg-transparent">
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
