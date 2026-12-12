import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  ArrowLeft,
  Users,
  Clock,
  Shield,
  Calculator,
  GraduationCap,
  Heart,
  Target,
  Award,
  BookOpen,
  Lightbulb,
  Globe,
  Mail,
  ArrowRight,
} from "lucide-react"
import Link from "next/link"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "About Us | WCF Mathematics Scholarship Competition 2025",
  description:
    "Learn about Wisdom Care Foundation and our mission to support academic excellence through mathematics scholarship competitions for Nigerian university students.",
  openGraph: {
    title: "About Us | WCF Mathematics Scholarship Competition 2025",
    description:
      "Learn about Wisdom Care Foundation and our mission to support academic excellence through mathematics scholarship competitions for Nigerian university students.",
    url: "/about",
  },
}

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Home
                </Link>
              </Button>
              <div className="flex items-center gap-2">
                <GraduationCap className="h-8 w-8 text-accent" />
                <span className="text-xl font-bold text-foreground">About WCF</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <Badge variant="secondary" className="mb-6">
            <Heart className="h-4 w-4 mr-2" />
            Empowering Academic Excellence
          </Badge>

          <h1 className="text-4xl md:text-5xl font-bold text-balance mb-6">
            About Wisdom Care
            <span className="text-accent block">Foundation</span>
          </h1>

          <p className="text-xl text-muted-foreground text-balance mb-8 max-w-3xl mx-auto">
            The humanitarian arm of Wisdom Technologies, dedicated to fostering academic excellence and creating
            life-changing opportunities for Nigerian university students through innovative scholarship programs.
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            <Card className="border-2 border-accent/20">
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center">
                    <Target className="h-6 w-6 text-accent" />
                  </div>
                  <CardTitle className="text-2xl">Our Mission</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  To democratize access to quality education by providing merit-based scholarship opportunities that
                  recognize and reward academic excellence in mathematics. We believe that financial constraints should
                  never be a barrier to educational advancement, and we are committed to identifying and supporting the
                  brightest minds across Nigerian universities.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center">
                    <Lightbulb className="h-6 w-6 text-accent" />
                  </div>
                  <CardTitle className="text-2xl">Our Vision</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  To become Nigeria's leading platform for academic excellence recognition, fostering a generation of
                  mathematically proficient graduates who will drive innovation and technological advancement across
                  various sectors. We envision a future where every talented student has the opportunity to pursue their
                  academic dreams without financial limitations.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Our Story</h2>
            <p className="text-muted-foreground text-lg">From humble beginnings to transforming lives across Nigeria</p>
          </div>

          <div className="prose prose-lg max-w-none text-muted-foreground">
            <p className="text-lg leading-relaxed mb-6">
              Wisdom Care Foundation was established in 2024 as the humanitarian arm of Wisdom Technologies, a leading
              technology company committed to leveraging innovation for social good. Our founders recognized that
              Nigeria's educational landscape was filled with brilliant minds whose potential was being limited by
              financial constraints rather than intellectual capacity.
            </p>

            <p className="text-lg leading-relaxed mb-6">
              The idea for our mathematics scholarship competition emerged from extensive research showing that
              mathematical proficiency is a critical predictor of success in STEM fields, yet many talented students
              lack the resources to fully develop their mathematical abilities. We saw an opportunity to bridge this gap
              by creating a platform that not only identifies mathematical talent but also provides substantial
              financial support to nurture it.
            </p>

            <p className="text-lg leading-relaxed mb-6">
              Our inaugural competition in 2025 represents the culmination of months of careful planning, stakeholder
              engagement, and technology development. We have invested heavily in creating a secure, fair, and
              transparent platform that ensures every participant has an equal opportunity to demonstrate their
              mathematical prowess.
            </p>

            <p className="text-lg leading-relaxed mb-6">
              What sets us apart is our commitment to using cutting-edge technology to ensure fairness and integrity.
              Our anti-cheat systems, precise scoring algorithms, and comprehensive monitoring capabilities represent
              the gold standard in online academic competitions. We believe that maintaining the highest standards of
              academic integrity is essential to preserving the value and credibility of our scholarship program.
            </p>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Our Core Values</h2>
            <p className="text-muted-foreground text-lg">The principles that guide everything we do</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mb-4">
                  <Award className="h-8 w-8 text-accent" />
                </div>
                <CardTitle className="text-xl">Excellence</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm">
                  We maintain the highest standards in everything we do, from our technology platform to our evaluation
                  processes, ensuring that excellence is recognized and rewarded.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mb-4">
                  <Shield className="h-8 w-8 text-accent" />
                </div>
                <CardTitle className="text-xl">Integrity</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm">
                  Fairness and transparency are at the core of our operations. We employ advanced anti-cheat systems and
                  maintain complete transparency in our scoring and evaluation processes.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mb-4">
                  <Users className="h-8 w-8 text-accent" />
                </div>
                <CardTitle className="text-xl">Inclusivity</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm">
                  We believe that talent exists everywhere, regardless of background or circumstances. Our programs are
                  designed to be accessible to students from all walks of life.
                </p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="mx-auto w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mb-4">
                  <Globe className="h-8 w-8 text-accent" />
                </div>
                <CardTitle className="text-xl">Impact</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm">
                  Every initiative we undertake is designed to create meaningful, lasting impact on the lives of
                  students and the broader educational ecosystem in Nigeria.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Competition Details */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Mathematics?</h2>
            <p className="text-muted-foreground text-lg">The foundation of innovation and technological advancement</p>
          </div>

          <div className="prose prose-lg max-w-none text-muted-foreground">
            <p className="text-lg leading-relaxed mb-6">
              Mathematics is often called the language of the universe, and for good reason. It forms the foundation of
              virtually every technological advancement, from the algorithms that power our smartphones to the complex
              calculations that enable space exploration. In an increasingly digital world, mathematical literacy is not
              just an academic pursuit—it's a critical life skill.
            </p>

            <p className="text-lg leading-relaxed mb-6">
              Nigeria's economic future depends heavily on our ability to produce graduates who are mathematically
              proficient and capable of driving innovation in fields such as engineering, computer science, finance, and
              data analytics. By focusing our scholarship program on mathematics, we are investing in the human capital
              that will power Nigeria's technological transformation.
            </p>

            <p className="text-lg leading-relaxed mb-6">
              Our competition is designed to test not just computational ability, but also problem-solving skills,
              logical reasoning, and mathematical creativity. We believe that students who excel in these areas have the
              potential to become the innovators, researchers, and leaders who will shape Nigeria's future.
            </p>
          </div>
        </div>
      </section>

      {/* Technology & Security */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Technology & Security</h2>
            <p className="text-muted-foreground text-lg">Ensuring fairness through advanced technology</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center">
                    <Shield className="h-6 w-6 text-accent" />
                  </div>
                  <CardTitle>Anti-Cheat System</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Our sophisticated anti-cheat system monitors tab switching, detects unusual behavior patterns, and
                  maintains detailed violation logs to ensure complete fairness for all participants.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center">
                    <Calculator className="h-6 w-6 text-accent" />
                  </div>
                  <CardTitle>Precise Scoring</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Our scoring algorithm provides mathematical precision with 3-decimal accuracy, ensuring transparent
                  and fair results that accurately reflect each participant's performance.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center">
                    <Clock className="h-6 w-6 text-accent" />
                  </div>
                  <CardTitle>Real-Time Monitoring</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Our platform provides real-time monitoring of all competition activities, ensuring immediate response
                  to any issues and maintaining the integrity of the examination process.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Impact & Future */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Our Impact & Future Plans</h2>
            <p className="text-muted-foreground text-lg">Building a sustainable ecosystem for academic excellence</p>
          </div>

          <div className="prose prose-lg max-w-none text-muted-foreground">
            <p className="text-lg leading-relaxed mb-6">
              Since our inception, we have been committed to creating measurable impact in the lives of Nigerian
              students. Our 2025 competition represents just the beginning of what we hope will become an annual
              tradition that grows in scope and impact with each passing year.
            </p>

            <p className="text-lg leading-relaxed mb-6">
              Looking ahead, we have ambitious plans to expand our program beyond mathematics to include other STEM
              subjects, create mentorship programs that connect scholarship recipients with industry professionals, and
              establish partnerships with leading universities and technology companies to provide additional
              opportunities for our scholars.
            </p>

            <p className="text-lg leading-relaxed mb-6">
              We are also exploring the possibility of creating a comprehensive educational platform that provides free
              access to high-quality mathematical resources, practice materials, and learning tools for students across
              Nigeria. Our goal is to create an ecosystem where academic excellence is not just recognized but actively
              cultivated and supported.
            </p>

            <p className="text-lg leading-relaxed mb-6">
              We believe that by investing in education today, we are building the foundation for Nigeria's
              technological and economic prosperity tomorrow. Every scholarship we award, every student we support, and
              every barrier we remove brings us closer to realizing our vision of a Nigeria where talent and hard work
              are the only prerequisites for academic and professional success.
            </p>
          </div>
        </div>
      </section>

      {/* Contact & Support */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Get in Touch</h2>
            <p className="text-muted-foreground text-lg">We're here to support you on your academic journey</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5 text-accent" />
                  Email Support
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  For general inquiries, technical support, or questions about our scholarship programs:
                </p>
                <p className="font-medium">care@wisdomdigitaltech.com</p>
                <p className="text-sm text-muted-foreground mt-2">
                  We typically respond within 24 hours during business days.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-accent" />
                  Academic Support
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Need help with competition rules, registration, or academic questions?
                </p>
                <div className="space-y-2">
                  <Button variant="outline" size="sm" asChild className="w-full justify-start bg-transparent">
                    <Link href="/programs">View Available Programs</Link>
                  </Button>
                  <Button variant="outline" size="sm" asChild className="w-full justify-start bg-transparent">
                    <Link href="/quiz/sample-university/rules">Competition Rules</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to Begin Your Journey?</h2>
          <p className="text-xl text-muted-foreground mb-8">
            Join thousands of students competing for ₦400,000 in scholarship prizes. Your academic excellence deserves
            recognition and reward.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild className="text-lg px-8">
              <Link href="/programs">
                View Available Programs
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="text-lg px-8 bg-transparent">
              <Link href="mailto:care@wisdomdigitaltech.com">Contact Us</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
