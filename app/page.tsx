import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, Trophy, Shield, Calculator, GraduationCap } from "lucide-react"
import Link from "next/link"

export default async function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-8 w-8 text-accent" />
              <span className="text-xl font-bold text-foreground">Wisdom Care Foundation</span>
            </div>
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/about" className="text-muted-foreground hover:text-foreground transition-colors">
                About
              </Link>
              <Link href="/programs" className="text-muted-foreground hover:text-foreground transition-colors">
                Programs
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <Badge variant="secondary" className="mb-6">
            <Trophy className="h-4 w-4 mr-2" />
            ₦400,000 Total Prize Pool
          </Badge>

          <h1 className="text-4xl md:text-6xl font-bold text-balance mb-6">
            Mathematics Scholarship
            <span className="text-accent block">Competition 2025</span>
          </h1>

          <p className="text-xl text-muted-foreground text-balance mb-8 max-w-2xl mx-auto">
            Academic excellence meets opportunity. Join Nigeria's premier mathematics scholarship competition for
            university students and compete for life-changing prizes.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild className="text-lg px-8">
              <Link href="/programs">
                View Available Programs
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="text-lg px-8 bg-transparent">
              <Link href="/about">Learn More</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Prize Breakdown */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Prize Distribution</h2>
            <p className="text-muted-foreground text-lg">
              ₦400,000 total prize pool distributed among the top 4 winners
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <Card className="text-center border-2 border-accent/20">
              <CardHeader>
                <div className="mx-auto w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mb-2">
                  <Trophy className="h-6 w-6 text-accent" />
                </div>
                <CardTitle className="text-2xl">1st Place</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-accent mb-2">₦250,000</div>
                <p className="text-sm text-muted-foreground">Champion Prize</p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-2">
                  <Trophy className="h-6 w-6 text-muted-foreground" />
                </div>
                <CardTitle className="text-2xl">2nd Place</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold mb-2">₦75,000</div>
                <p className="text-sm text-muted-foreground">Runner-up Prize</p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-2">
                  <Trophy className="h-6 w-6 text-muted-foreground" />
                </div>
                <CardTitle className="text-2xl">3rd Place</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold mb-2">₦50,000</div>
                <p className="text-sm text-muted-foreground">Third Prize</p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-2">
                  <Trophy className="h-6 w-6 text-muted-foreground" />
                </div>
                <CardTitle className="text-2xl">4th Place</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold mb-2">₦25,000</div>
                <p className="text-sm text-muted-foreground">Fourth Prize</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose Our Platform?</h2>
            <p className="text-muted-foreground text-lg">
              Built with fairness, security, and academic excellence in mind
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="mx-auto w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mb-4">
                <Shield className="h-8 w-8 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Secure & Fair</h3>
              <p className="text-muted-foreground">
                Advanced anti-cheat system with tab-switching detection and violation tracking
              </p>
            </div>

            <div className="text-center">
              <div className="mx-auto w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mb-4">
                <Calculator className="h-8 w-8 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Precise Scoring</h3>
              <p className="text-muted-foreground">
                Mathematical precision with 3-decimal accuracy for transparent and fair results
              </p>
            </div>

            <div className="text-center">
              <div className="mx-auto w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mb-4">
                <Trophy className="h-8 w-8 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Life-Changing Prizes</h3>
              <p className="text-muted-foreground">
                ₦400,000 total prize pool to support your academic journey and future goals
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12 px-4">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <GraduationCap className="h-6 w-6 text-accent" />
                <span className="text-lg font-bold">Wisdom Care Foundation</span>
              </div>
              <p className="text-muted-foreground mb-4">
                The humanitarian arm of Wisdom Technologies, dedicated to supporting academic excellence and providing
                opportunities for Nigerian students.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <div className="space-y-2">
                <Link href="/about" className="block text-muted-foreground hover:text-foreground transition-colors">
                  About Us
                </Link>
                <Link href="/programs" className="block text-muted-foreground hover:text-foreground transition-colors">
                  Programs
                </Link>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <div className="space-y-2">
                <p className="text-muted-foreground">care@wisdomdigitaltech.com</p>
                <p className="text-muted-foreground">Technical Support Available</p>
              </div>
            </div>
          </div>

          <div className="border-t border-border mt-8 pt-8 text-center text-muted-foreground">
            <p>&copy; 2025 Wisdom Care Foundation. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
