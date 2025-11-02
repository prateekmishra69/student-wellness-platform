import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Heart, Calendar, Users, Clock, Filter, Star, CheckCircle, ArrowRight } from "lucide-react"
import Link from "next/link"
import { redirect } from "next/navigation"

export default async function ProgramsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; difficulty?: string }>
}) {
  const supabase = await createClient()
  const params = await searchParams

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Build query for programs
  let query = supabase
    .from("wellness_programs")
    .select("*")
    .eq("is_active", true)
    .gte("end_date", new Date().toISOString().split("T")[0])
    .order("start_date", { ascending: true })

  // Apply filters
  if (params.type) {
    query = query.eq("program_type", params.type)
  }

  if (params.difficulty) {
    query = query.eq("difficulty_level", params.difficulty)
  }

  const { data: programs } = await query

  // Get user's enrollments
  const { data: enrollments } = await supabase
    .from("program_enrollments")
    .select(`
      *,
      wellness_programs (title, program_type, end_date)
    `)
    .eq("student_id", data.user.id)

  // Get featured programs
  const { data: featuredPrograms } = await supabase
    .from("wellness_programs")
    .select("*")
    .eq("is_active", true)
    .gte("end_date", new Date().toISOString().split("T")[0])
    .order("created_at", { ascending: false })
    .limit(3)

  const enrolledProgramIds = new Set(enrollments?.map((e) => e.program_id) || [])

  const programTypes = [
    { value: "mental_health", label: "Mental Health", color: "text-purple-600", bg: "bg-purple-100" },
    { value: "fitness", label: "Fitness", color: "text-green-600", bg: "bg-green-100" },
    { value: "nutrition", label: "Nutrition", color: "text-orange-600", bg: "bg-orange-100" },
    { value: "stress_management", label: "Stress Management", color: "text-blue-600", bg: "bg-blue-100" },
  ]

  const difficultyLevels = [
    { value: "beginner", label: "Beginner" },
    { value: "intermediate", label: "Intermediate" },
    { value: "advanced", label: "Advanced" },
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
            <Link href="/dashboard">
              <Button variant="ghost">Dashboard</Button>
            </Link>
            <form action="/auth/signout" method="post">
              <Button variant="ghost" type="submit">
                Sign Out
              </Button>
            </form>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Wellness Programs</h1>
          <p className="text-muted-foreground text-lg">
            Join structured programs designed to improve your physical and mental well-being.
          </p>
        </div>

        {/* My Enrollments */}
        {enrollments && enrollments.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center gap-2 mb-6">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <h2 className="text-2xl font-bold">My Programs</h2>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {enrollments.map((enrollment) => (
                <Card key={enrollment.id} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="secondary" className="text-xs capitalize">
                        {enrollment.wellness_programs?.program_type.replace("_", " ")}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {enrollment.progress_percentage}% Complete
                      </Badge>
                    </div>
                    <CardTitle className="text-lg line-clamp-2">{enrollment.wellness_programs?.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <Progress value={enrollment.progress_percentage} className="h-2" />
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          Ends {new Date(enrollment.wellness_programs?.end_date || "").toLocaleDateString()}
                        </div>
                        <Link href={`/programs/${enrollment.program_id}`}>
                          <Button size="sm">Continue</Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Featured Programs */}
        {featuredPrograms && featuredPrograms.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center gap-2 mb-6">
              <Star className="h-5 w-5 text-yellow-500" />
              <h2 className="text-2xl font-bold">Featured Programs</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {featuredPrograms.slice(0, 3).map((program) => (
                <Card key={program.id} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                  <CardHeader>
                    <div className="flex items-center gap-3 mb-2">
                      <Badge variant="secondary" className="text-xs capitalize">
                        {program.program_type.replace("_", " ")}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {program.duration_weeks} weeks
                      </Badge>
                      <Star className="h-4 w-4 text-yellow-500" />
                    </div>
                    <CardTitle className="text-lg line-clamp-2">{program.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="line-clamp-3 mb-4">{program.description}</CardDescription>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          {program.max_participants} max
                        </div>
                        <Badge variant="outline" className="text-xs capitalize">
                          {program.difficulty_level}
                        </Badge>
                      </div>
                      <Link href={`/programs/${program.id}`}>
                        <Button size="sm">{enrolledProgramIds.has(program.id) ? "View" : "Join"}</Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Program Categories */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold mb-4">Browse by Category</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {programTypes.map((type) => (
              <Link key={type.value} href={`/programs?type=${type.value}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer border-0 shadow-md text-center">
                  <CardContent className="p-4">
                    <div className={`w-12 h-12 rounded-lg mx-auto mb-2 flex items-center justify-center ${type.bg}`}>
                      <Calendar className={`h-6 w-6 ${type.color}`} />
                    </div>
                    <p className="font-medium text-sm">{type.label}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="mb-8">
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filter Programs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <label className="text-sm font-medium mb-2 block">Program Type</label>
                  <div className="flex flex-wrap gap-2">
                    <Link href="/programs">
                      <Badge variant={!params.type ? "default" : "outline"} className="cursor-pointer">
                        All Types
                      </Badge>
                    </Link>
                    {programTypes.map((type) => (
                      <Link key={type.value} href={`/programs?type=${type.value}`}>
                        <Badge variant={params.type === type.value ? "default" : "outline"} className="cursor-pointer">
                          {type.label}
                        </Badge>
                      </Link>
                    ))}
                  </div>
                </div>
                <div className="flex-1">
                  <label className="text-sm font-medium mb-2 block">Difficulty Level</label>
                  <div className="flex flex-wrap gap-2">
                    <Link href="/programs">
                      <Badge variant={!params.difficulty ? "default" : "outline"} className="cursor-pointer">
                        All Levels
                      </Badge>
                    </Link>
                    {difficultyLevels.map((level) => (
                      <Link key={level.value} href={`/programs?difficulty=${level.value}`}>
                        <Badge
                          variant={params.difficulty === level.value ? "default" : "outline"}
                          className="cursor-pointer"
                        >
                          {level.label}
                        </Badge>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Programs Grid */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">
              {params.type ? `${programTypes.find((t) => t.value === params.type)?.label} Programs` : "All Programs"}
            </h2>
            <p className="text-muted-foreground">{programs?.length || 0} programs available</p>
          </div>

          {programs && programs.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {programs.map((program) => {
                const isEnrolled = enrolledProgramIds.has(program.id)
                const startDate = new Date(program.start_date)
                const endDate = new Date(program.end_date)
                const isUpcoming = startDate > new Date()
                const isActive = startDate <= new Date() && endDate >= new Date()

                return (
                  <Card key={program.id} className="border-0 shadow-md hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <Badge variant="secondary" className="text-xs capitalize">
                          {program.program_type.replace("_", " ")}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {program.duration_weeks} weeks
                        </Badge>
                        <Badge variant="outline" className="text-xs capitalize">
                          {program.difficulty_level}
                        </Badge>
                        {isEnrolled && (
                          <Badge variant="default" className="text-xs">
                            Enrolled
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="text-lg line-clamp-2">{program.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="line-clamp-3 mb-4">{program.description}</CardDescription>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <Users className="h-4 w-4" />
                            Max {program.max_participants} participants
                          </div>
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <Clock className="h-4 w-4" />
                            {isUpcoming ? "Upcoming" : isActive ? "Active" : "Ended"}
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <div className="text-muted-foreground">
                            {startDate.toLocaleDateString()} - {endDate.toLocaleDateString()}
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-muted-foreground">
                            {isUpcoming
                              ? `Starts ${startDate.toLocaleDateString()}`
                              : `Ends ${endDate.toLocaleDateString()}`}
                          </div>
                          <Link href={`/programs/${program.id}`}>
                            <Button size="sm">
                              {isEnrolled ? "View Program" : "Learn More"}
                              <ArrowRight className="h-4 w-4 ml-1" />
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          ) : (
            <Card className="border-0 shadow-md">
              <CardContent className="text-center py-12">
                <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-semibold mb-2">No programs found</h3>
                <p className="text-muted-foreground mb-4">
                  Try adjusting your filters or check back later for new programs.
                </p>
                <Link href="/programs">
                  <Button variant="outline">Clear Filters</Button>
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
