import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { BarChart3, Users, BookOpen, Activity, TrendingUp, Calendar } from "lucide-react"

export const dynamic = "force-dynamic"

export default async function AnalyticsPage() {
  try {
    const supabase = createServerClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      redirect("/auth/login")
    }

    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single()

    if (profile?.role !== "admin") {
      redirect("/dashboard")
    }

    // Fetch analytics data
    const [
      { data: totalUsers },
      { data: totalResources },
      { data: totalPrograms },
      { data: recentActivity },
      { data: resourceViews },
      { data: programEnrollments },
      { data: supportRequests },
    ] = await Promise.all([
      supabase.from("profiles").select("id", { count: "exact" }),
      supabase.from("health_resources").select("id", { count: "exact" }),
      supabase.from("wellness_programs").select("id", { count: "exact" }),
      supabase.from("usage_analytics").select("*").order("created_at", { ascending: false }).limit(10),
      supabase
        .from("usage_analytics")
        .select("resource_id, health_resources(title)")
        .eq("action", "resource_view")
        .not("resource_id", "is", null),
      supabase
        .from("usage_analytics")
        .select("program_id, wellness_programs(title)")
        .eq("action", "program_enroll")
        .not("program_id", "is", null),
      supabase.from("support_requests").select("status"),
    ])

    // Process data for charts
    const resourceViewCounts =
      resourceViews?.reduce((acc: any, view: any) => {
        const title = view.health_resources?.title || "Unknown"
        acc[title] = (acc[title] || 0) + 1
        return acc
      }, {}) || {}

    const programEnrollmentCounts =
      programEnrollments?.reduce((acc: any, enrollment: any) => {
        const title = enrollment.wellness_programs?.title || "Unknown"
        acc[title] = (acc[title] || 0) + 1
        return acc
      }, {}) || {}

    const supportRequestCounts =
      supportRequests?.reduce((acc: any, request: any) => {
        acc[request.status] = (acc[request.status] || 0) + 1
        return acc
      }, {}) || {}

    return (
      <div className="container mx-auto p-6 space-y-8">
        <div className="flex items-center gap-3">
          <BarChart3 className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold text-foreground">Usage Analytics</h1>
            <p className="text-muted-foreground">Monitor platform usage and student engagement</p>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalUsers?.length || 0}</div>
              <p className="text-xs text-muted-foreground">Registered students</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Health Resources</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalResources?.length || 0}</div>
              <p className="text-xs text-muted-foreground">Available resources</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Wellness Programs</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalPrograms?.length || 0}</div>
              <p className="text-xs text-muted-foreground">Active programs</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Recent Activity</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{recentActivity?.length || 0}</div>
              <p className="text-xs text-muted-foreground">Last 24 hours</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="resources" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="resources">Resource Usage</TabsTrigger>
            <TabsTrigger value="programs">Program Enrollment</TabsTrigger>
            <TabsTrigger value="support">Support Requests</TabsTrigger>
            <TabsTrigger value="activity">Recent Activity</TabsTrigger>
          </TabsList>

          <TabsContent value="resources" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Most Viewed Resources</CardTitle>
                <CardDescription>Resources with the highest view counts</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(resourceViewCounts)
                  .sort(([, a], [, b]) => (b as number) - (a as number))
                  .slice(0, 10)
                  .map(([title, count]) => (
                    <div key={title} className="flex items-center justify-between">
                      <span className="text-sm font-medium truncate flex-1">{title}</span>
                      <div className="flex items-center gap-2">
                        <Progress value={(count as number) * 10} className="w-20" />
                        <Badge variant="secondary">{count}</Badge>
                      </div>
                    </div>
                  ))}
                {Object.keys(resourceViewCounts).length === 0 && (
                  <p className="text-muted-foreground text-center py-8">No resource views recorded yet</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="programs" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Program Enrollment Stats</CardTitle>
                <CardDescription>Most popular wellness programs</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(programEnrollmentCounts)
                  .sort(([, a], [, b]) => (b as number) - (a as number))
                  .slice(0, 10)
                  .map(([title, count]) => (
                    <div key={title} className="flex items-center justify-between">
                      <span className="text-sm font-medium truncate flex-1">{title}</span>
                      <div className="flex items-center gap-2">
                        <Progress value={(count as number) * 15} className="w-20" />
                        <Badge variant="secondary">{count}</Badge>
                      </div>
                    </div>
                  ))}
                {Object.keys(programEnrollmentCounts).length === 0 && (
                  <p className="text-muted-foreground text-center py-8">No program enrollments recorded yet</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="support" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Support Request Status</CardTitle>
                <CardDescription>Current status of student support requests</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(supportRequestCounts).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between">
                    <span className="text-sm font-medium capitalize">{status.replace("_", " ")}</span>
                    <div className="flex items-center gap-2">
                      <Progress value={(count as number) * 20} className="w-20" />
                      <Badge
                        variant={
                          status === "pending" ? "destructive" : status === "in_progress" ? "default" : "secondary"
                        }
                      >
                        {count}
                      </Badge>
                    </div>
                  </div>
                ))}
                {Object.keys(supportRequestCounts).length === 0 && (
                  <p className="text-muted-foreground text-center py-8">No support requests recorded yet</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activity" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Platform Activity</CardTitle>
                <CardDescription>Latest user interactions and system events</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivity?.map((activity: any) => (
                    <div key={activity.id} className="flex items-center gap-3 p-3 rounded-lg border">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <div className="flex-1">
                        <p className="text-sm font-medium capitalize">{activity.action.replace("_", " ")}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(activity.created_at).toLocaleString()}
                        </p>
                      </div>
                      <Badge variant="outline">{activity.metadata?.category || "General"}</Badge>
                    </div>
                  ))}
                  {!recentActivity?.length && (
                    <p className="text-muted-foreground text-center py-8">No recent activity recorded</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    )
  } catch (error) {
    console.error("Analytics page error:", error)
    redirect("/auth/login")
  }
}
