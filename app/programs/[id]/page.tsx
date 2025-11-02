import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Heart, ArrowLeft, Calendar, Users, Clock, CheckCircle, AlertCircle } from "lucide-react"
import Link from "next/link"
import { redirect, notFound } from "next/navigation"
import { EnrollButton } from "@/components/enroll-button"

export default async function ProgramDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const supabase = await createClient()
  const { id } = await params

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get the program
  const { data: program } = await supabase
    .from("wellness_programs")
    .select(`
      *,
      profiles (full_name)
    `)
    .eq("id", id)
    .single()

  if (!program) {
    notFound()
  }

  // Check if user is enrolled
  const { data: enrollment } = await supabase
    .from("program_enrollments")
    .select("*")
    .eq("program_id", program.id)
    .eq("student_id", data.user.id)
    .single()

  // Get enrollment count
  const { count: enrollmentCount } = await supabase
    .from("program_enrollments")
    .select("*", { count: "exact", head: true })
    .eq("program_id", program.id)

  // Get similar programs
  const { data: similarPrograms } = await supabase
    .from("wellness_programs")
    .select("*")
    .eq("program_type", program.program_type)
    .eq("is_active", true)
    .neq("id", program.id)
    .limit(3)

  const startDate = new Date(program.start_date)
  const endDate = new Date(program.end_date)
  const isUpcoming = startDate > new Date()
  const isActive = startDate <= new Date() && endDate >= new Date()
  const isEnded = endDate < new Date()
  const spotsRemaining = program.max_participants - (enrollmentCount || 0)

  const programTypeColors = {
    mental_health: { color: "text-purple-600", bg: "bg-purple-100" },
    fitness: { color: "text-green-600", bg: "bg-green-100" },
    nutrition: { color: "text-orange-600", bg: "bg-orange-100" },
    stress_management: { color: "text-blue-600", bg: "bg-blue-100" },
  }

  const typeColor = programTypeColors[program.program_type as keyof typeof programTypeColors] || {
    color: "text-gray-600",
    bg: "bg-gray-100",
  }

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
            <Link href="/programs">
              <Button variant="ghost">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Programs
              </Button>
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
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3">
            <Card className="border-0 shadow-lg">
              <CardHeader className="pb-6">
                <div className="flex items-center gap-3 mb-4 flex-wrap">
                  <Badge variant="secondary" className={`text-sm ${typeColor.bg} ${typeColor.color}`}>
                    {program.program_type.replace("_", " ").toUpperCase()}
                  </Badge>
                  <Badge variant="outline" className="text-sm">
                    {program.duration_weeks} weeks
                  </Badge>
                  <Badge variant="outline" className="text-sm capitalize">
                    {program.difficulty_level}
                  </Badge>
                  {enrollment && (
                    <Badge variant="default" className="text-sm">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Enrolled
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-3xl font-bold text-balance leading-tight">{program.title}</CardTitle>
                <CardDescription className="text-lg leading-relaxed">{program.description}</CardDescription>
                <div className="flex items-center gap-6 pt-4 text-sm text-muted-foreground flex-wrap">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {startDate.toLocaleDateString()} - {endDate.toLocaleDateString()}
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {enrollmentCount || 0} / {program.max_participants} enrolled
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {isUpcoming ? "Upcoming" : isActive ? "Active" : "Ended"}
                  </div>
                  {program.profiles?.full_name && <div>Created by {program.profiles.full_name}</div>}
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Program Status Alert */}
                {isEnded && (
                  <Card className="border-destructive/20 bg-destructive/5">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 text-destructive">
                        <AlertCircle className="h-5 w-5" />
                        <span className="font-medium">This program has ended</span>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {spotsRemaining <= 5 && spotsRemaining > 0 && !enrollment && (
                  <Card className="border-orange-200 bg-orange-50">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 text-orange-700">
                        <AlertCircle className="h-5 w-5" />
                        <span className="font-medium">Only {spotsRemaining} spots remaining!</span>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Enrollment Progress */}
                {enrollment && (
                  <Card className="border-green-200 bg-green-50">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-green-800">
                        <CheckCircle className="h-5 w-5" />
                        Your Progress
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span>Program Completion</span>
                          <span>{enrollment.progress_percentage}%</span>
                        </div>
                        <Progress value={enrollment.progress_percentage} className="h-3" />
                        <div className="text-sm text-muted-foreground">
                          Enrolled on {new Date(enrollment.enrolled_at).toLocaleDateString()}
                          {enrollment.completed_at && (
                            <span> • Completed on {new Date(enrollment.completed_at).toLocaleDateString()}</span>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Program Details */}
                <div className="prose prose-lg max-w-none">
                  <h3>About This Program</h3>
                  <p>
                    This {program.duration_weeks}-week {program.program_type.replace("_", " ")} program is designed for{" "}
                    {program.difficulty_level} level participants. Join a community of like-minded individuals working
                    towards better health and wellness.
                  </p>

                  <h3>What You'll Learn</h3>
                  <ul>
                    <li>Evidence-based strategies for {program.program_type.replace("_", " ")}</li>
                    <li>Practical tools and techniques you can use daily</li>
                    <li>How to build sustainable healthy habits</li>
                    <li>Connect with peers on similar wellness journeys</li>
                  </ul>

                  <h3>Program Structure</h3>
                  <p>
                    The program runs for {program.duration_weeks} weeks with weekly check-ins, resources, and
                    activities. You'll have access to:
                  </p>
                  <ul>
                    <li>Weekly educational content and resources</li>
                    <li>Interactive activities and challenges</li>
                    <li>Peer support and community discussions</li>
                    <li>Progress tracking and milestone celebrations</li>
                  </ul>

                  <h3>Requirements</h3>
                  <ul>
                    <li>Commitment to participate for the full {program.duration_weeks} weeks</li>
                    <li>
                      {program.difficulty_level === "beginner"
                        ? "No prior experience needed"
                        : `${program.difficulty_level} level experience recommended`}
                    </li>
                    <li>Access to basic wellness resources (varies by program type)</li>
                    <li>Willingness to engage with the community</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Enrollment Card */}
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle className="text-lg">
                  {enrollment ? "You're Enrolled!" : isEnded ? "Program Ended" : "Join This Program"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Duration:</span>
                    <span>{program.duration_weeks} weeks</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Difficulty:</span>
                    <span className="capitalize">{program.difficulty_level}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Enrolled:</span>
                    <span>
                      {enrollmentCount} / {program.max_participants}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Status:</span>
                    <span className={isActive ? "text-green-600" : isUpcoming ? "text-blue-600" : "text-red-600"}>
                      {isUpcoming ? "Upcoming" : isActive ? "Active" : "Ended"}
                    </span>
                  </div>
                </div>

                {!isEnded && (
                  <div className="pt-2">
                    {enrollment ? (
                      <div className="space-y-2">
                        <Button className="w-full" disabled>
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Enrolled
                        </Button>
                        <p className="text-xs text-center text-muted-foreground">
                          You're all set! Check your dashboard for updates.
                        </p>
                      </div>
                    ) : spotsRemaining > 0 ? (
                      <EnrollButton programId={program.id} userId={data.user.id} />
                    ) : (
                      <div className="space-y-2">
                        <Button className="w-full" disabled>
                          Program Full
                        </Button>
                        <p className="text-xs text-center text-muted-foreground">
                          This program has reached maximum capacity.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Program Stats */}
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle className="text-lg">Program Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Enrollment Rate</span>
                  <span className="text-sm font-medium">
                    {Math.round(((enrollmentCount || 0) / program.max_participants) * 100)}%
                  </span>
                </div>
                <Progress value={((enrollmentCount || 0) / program.max_participants) * 100} className="h-2" />
                <div className="text-xs text-muted-foreground">
                  {spotsRemaining} of {program.max_participants} spots remaining
                </div>
              </CardContent>
            </Card>

            {/* Similar Programs */}
            {similarPrograms && similarPrograms.length > 0 && (
              <Card className="border-0 shadow-md">
                <CardHeader>
                  <CardTitle className="text-lg">Similar Programs</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {similarPrograms.map((similar) => (
                    <div key={similar.id} className="border-b border-border pb-4 last:border-b-0 last:pb-0">
                      <Link href={`/programs/${similar.id}`}>
                        <h4 className="font-medium text-sm line-clamp-2 hover:text-primary transition-colors mb-1">
                          {similar.title}
                        </h4>
                      </Link>
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{similar.description}</p>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {similar.duration_weeks} weeks
                        </Badge>
                        <Badge variant="outline" className="text-xs capitalize">
                          {similar.difficulty_level}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Support */}
            <Card className="border-0 shadow-md bg-primary/5">
              <CardHeader>
                <CardTitle className="text-lg">Need Help?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Have questions about this program? Our wellness team is here to help.
                </p>
                <Link href="/support">
                  <Button variant="outline" className="w-full bg-transparent">
                    Contact Support
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
