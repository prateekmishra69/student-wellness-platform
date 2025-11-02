import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Heart, BookOpen, Calendar, TrendingUp, MessageCircle, Star, Clock, Shield } from "lucide-react"
import Link from "next/link"

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get user profile
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", data.user.id).single()

  // Get featured resources
  const { data: featuredResources } = await supabase
    .from("health_resources")
    .select(`
      *,
      resource_categories (name, color, icon)
    `)
    .eq("is_featured", true)
    .eq("is_published", true)
    .limit(3)

  // Get active programs
  const { data: activePrograms } = await supabase
    .from("wellness_programs")
    .select("*")
    .eq("is_active", true)
    .gte("end_date", new Date().toISOString().split("T")[0])
    .limit(4)

  // Get user's enrollments
  const { data: enrollments } = await supabase
    .from("program_enrollments")
    .select(`
      *,
      wellness_programs (title, program_type, end_date)
    `)
    .eq("student_id", data.user.id)

  const quickActions = [
    {
      icon: MessageCircle,
      title: "Get Support",
      description: "Connect with counselors",
      href: "/support",
      color: "text-purple-600",
    },
    {
      icon: BookOpen,
      title: "Browse Resources",
      description: "Explore health articles",
      href: "/resources",
      color: "text-blue-600",
    },
    {
      icon: Calendar,
      title: "Join Programs",
      description: "Enroll in wellness programs",
      href: "/programs",
      color: "text-green-600",
    },
    {
      icon: TrendingUp,
      title: "Track Progress",
      description: "View your wellness journey",
      href: "/progress",
      color: "text-orange-600",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-primary">WellnessHub</h1>
          </div>
          <div className="flex items-center gap-4">
            {profile?.role === "admin" && (
              <Link href="/admin">
                <Button variant="outline" size="sm">
                  <Shield className="h-4 w-4 mr-2" />
                  Admin
                </Button>
              </Link>
            )}
            <span className="text-sm text-muted-foreground">Welcome, {profile?.full_name || "Student"}</span>
            <form action="/auth/signout" method="post">
              <Button variant="ghost" type="submit">
                Sign Out
              </Button>
            </form>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Welcome back, {profile?.full_name?.split(" ")[0] || "Student"}!</h1>
          <p className="text-muted-foreground text-lg">
            Here's your wellness dashboard. Let's continue your journey to better health.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {quickActions.map((action, index) => (
            <Link key={index} href={action.href}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer border-0 shadow-md">
                <CardHeader className="pb-3">
                  <div className={`w-10 h-10 rounded-lg bg-muted flex items-center justify-center mb-2`}>
                    <action.icon className={`h-5 w-5 ${action.color}`} />
                  </div>
                  <CardTitle className="text-lg">{action.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>{action.description}</CardDescription>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Featured Resources */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Featured Resources</h2>
                <Link href="/resources">
                  <Button variant="outline">View All</Button>
                </Link>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                {featuredResources?.map((resource) => (
                  <Card key={resource.id} className="border-0 shadow-md hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-center gap-3 mb-2">
                        <Badge variant="secondary" className="text-xs">
                          {resource.resource_categories?.name}
                        </Badge>
                        <Star className="h-4 w-4 text-yellow-500" />
                      </div>
                      <CardTitle className="text-lg line-clamp-2">{resource.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="line-clamp-3 mb-4">{resource.description}</CardDescription>
                      <Link href={`/resources/${resource.id}`}>
                        <Button variant="outline" size="sm">
                          Read More
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Active Programs */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Available Programs</h2>
                <Link href="/programs">
                  <Button variant="outline">View All</Button>
                </Link>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                {activePrograms?.map((program) => (
                  <Card key={program.id} className="border-0 shadow-md hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="secondary" className="text-xs capitalize">
                          {program.program_type.replace("_", " ")}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {program.duration_weeks} weeks
                        </Badge>
                      </div>
                      <CardTitle className="text-lg">{program.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="line-clamp-3 mb-4">{program.description}</CardDescription>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          Ends {new Date(program.end_date).toLocaleDateString()}
                        </div>
                        <Link href={`/programs/${program.id}`}>
                          <Button size="sm">Join Program</Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* My Progress */}
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  My Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Programs Enrolled</span>
                    <span>{enrollments?.length || 0}</span>
                  </div>
                  <Progress value={(enrollments?.length || 0) * 25} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Resources Accessed</span>
                    <span>12</span>
                  </div>
                  <Progress value={60} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Wellness Score</span>
                    <span>85%</span>
                  </div>
                  <Progress value={85} className="h-2" />
                </div>
              </CardContent>
            </Card>

            {/* My Enrollments */}
            {enrollments && enrollments.length > 0 && (
              <Card className="border-0 shadow-md">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-blue-600" />
                    My Programs
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {enrollments.slice(0, 3).map((enrollment) => (
                    <div key={enrollment.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div>
                        <p className="font-medium text-sm line-clamp-1">{enrollment.wellness_programs?.title}</p>
                        <p className="text-xs text-muted-foreground capitalize">
                          {enrollment.wellness_programs?.program_type.replace("_", " ")}
                        </p>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {enrollment.progress_percentage}%
                      </Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Quick Support */}
            <Card className="border-0 shadow-md bg-primary/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5 text-primary" />
                  Need Support?
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">Our wellness team is here to help you 24/7.</p>
                <Link href="/support">
                  <Button className="w-full">Get Help Now</Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
