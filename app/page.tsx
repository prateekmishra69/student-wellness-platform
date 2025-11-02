import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Heart, Brain, Dumbbell, Apple, Moon, Users, ArrowRight, Star, CheckCircle } from "lucide-react"

export default function HomePage() {
  const features = [
    {
      icon: Brain,
      title: "Mental Health Support",
      description: "Access counseling resources, stress management tools, and mindfulness programs.",
      color: "text-purple-600",
    },
    {
      icon: Dumbbell,
      title: "Fitness Programs",
      description: "Join campus fitness classes, workout challenges, and personal training sessions.",
      color: "text-green-600",
    },
    {
      icon: Apple,
      title: "Nutrition Guidance",
      description: "Get meal plans, healthy recipes, and nutritional counseling tailored for students.",
      color: "text-orange-600",
    },
    {
      icon: Moon,
      title: "Sleep & Recovery",
      description: "Learn sleep hygiene techniques and stress recovery methods for better rest.",
      color: "text-blue-600",
    },
    {
      icon: Users,
      title: "Community Support",
      description: "Connect with peers, join support groups, and build healthy relationships.",
      color: "text-pink-600",
    },
    {
      icon: Heart,
      title: "Holistic Wellness",
      description: "Comprehensive approach to physical, mental, and emotional well-being.",
      color: "text-red-600",
    },
  ]

  const stats = [
    { number: "2,500+", label: "Active Students" },
    { number: "150+", label: "Wellness Resources" },
    { number: "50+", label: "Programs Available" },
    { number: "24/7", label: "Support Access" },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-primary">WellnessHub</h1>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/auth/sign-up">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-4xl mx-auto">
          <Badge variant="secondary" className="mb-6">
            <Star className="h-4 w-4 mr-2" />
            Trusted by 2,500+ Students
          </Badge>
          <h1 className="text-5xl md:text-6xl font-bold text-balance mb-6">
            Your Complete Platform for <span className="text-primary">Student Wellness</span>
          </h1>
          <p className="text-xl text-muted-foreground text-balance mb-8 leading-relaxed">
            Access comprehensive health resources, join wellness programs, and get the support you need to thrive during
            your academic journey.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/sign-up">
              <Button size="lg" className="text-lg px-8">
                Start Your Wellness Journey
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button size="lg" variant="outline" className="text-lg px-8 bg-transparent">
                Sign In to Continue
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-primary mb-2">{stat.number}</div>
              <div className="text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Everything You Need for <span className="text-primary">Complete Wellness</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
            Comprehensive resources and programs designed specifically for student life and academic success.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <div className={`w-12 h-12 rounded-lg bg-muted flex items-center justify-center mb-4`}>
                  <feature.icon className={`h-6 w-6 ${feature.color}`} />
                </div>
                <CardTitle className="text-xl">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base leading-relaxed">{feature.description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary/5 border-y">
        <div className="container mx-auto px-4 py-20 text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to Prioritize Your Wellness?</h2>
            <p className="text-xl text-muted-foreground mb-8 text-balance">
              Join thousands of students who are already taking control of their health and well-being with WellnessHub.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth/sign-up">
                <Button size="lg" className="text-lg px-8">
                  Create Free Account
                  <CheckCircle className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted/30 border-t">
        <div className="container mx-auto px-4 py-12">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center gap-2 mb-4 md:mb-0">
              <Heart className="h-6 w-6 text-primary" />
              <span className="text-lg font-semibold">WellnessHub</span>
            </div>
            <p className="text-muted-foreground text-center">
              © 2024 WellnessHub. Supporting student wellness and academic success.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
