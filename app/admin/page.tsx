import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Users, BookOpen, Calendar, MessageCircle, TrendingUp, Settings, Plus, Shield } from "lucide-react"
import Link from "next/link"

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Check if user is admin
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", data.user.id).single()

  if (!profile || profile.role !== "admin") {
    redirect("/dashboard")
  }

  // Get dashboard statistics
  const [
    { count: totalUsers },
    { count: totalResources },
    { count: totalPrograms },
    { count: pendingSupport },
    { data: recentUsers },
    { data: recentResources },
    { data: recentPrograms },
    { data: recentSupport },
  ] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase.from("health_resources").select("*", { count: "exact", head: true }),
    supabase.from("wellness_programs").select("*", { count: "exact", head: true }),
    supabase.from("support_requests").select("*", { count: "exact", head: true }).eq("status", "open"),
    supabase.from("profiles").select("*").order("created_at", { ascending: false }).limit(5),
    supabase
      .from("health_resources")
      .select(`
      *,
      resource_categories (name, color)
    `)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase.from("wellness_programs").select("*").order("created_at", { ascending: false }).limit(5),
    supabase
      .from("support_requests")
      .select(`
      *,
      profiles (full_name, email)
    `)
      .order("created_at", { ascending: false })
      .limit(5),
  ])

  const stats = [
    {
      title: "Total Users",
      value: totalUsers || 0,
      icon: Users,
      color: "text-blue-600",
      href: "/admin/users",
    },
    {
      title: "Health Resources",
      value: totalResources || 0,
      icon: BookOpen,
      color: "text-green-600",
      href: "/admin/resources",
    },
    {
      title: "Wellness Programs",
      value: totalPrograms || 0,
      icon: Calendar,
      color: "text-purple-600",
      href: "/admin/programs",
    },
    {
      title: "Pending Support",
      value: pendingSupport || 0,
      icon: MessageCircle,
      color: "text-orange-600",
      href: "/admin/support",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-primary">Admin Dashboard</h1>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost">Student View</Button>
            </Link>
            <span className="text-sm text-muted-foreground">Welcome, {profile?.full_name}</span>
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
          <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground text-lg">
            Manage wellness resources, programs, and support the student community.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <Link key={index} href={stat.href}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer border-0 shadow-md">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="resources">Resources</TabsTrigger>
            <TabsTrigger value="programs">Programs</TabsTrigger>
            <TabsTrigger value="support">Support</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Recent Users */}
              <Card className="border-0 shadow-md">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Recent Users</CardTitle>
                    <CardDescription>Latest student registrations</CardDescription>
                  </div>
                  <Link href="/admin/users">
                    <Button variant="outline" size="sm">
                      View All
                    </Button>
                  </Link>
                </CardHeader>
                <CardContent className="space-y-3">
                  {recentUsers?.map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div>
                        <p className="font-medium text-sm">{user.full_name}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {user.university || "No University"}
                      </Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Recent Resources */}
              <Card className="border-0 shadow-md">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Recent Resources</CardTitle>
                    <CardDescription>Latest health resources added</CardDescription>
                  </div>
                  <Link href="/admin/resources">
                    <Button variant="outline" size="sm">
                      View All
                    </Button>
                  </Link>
                </CardHeader>
                <CardContent className="space-y-3">
                  {recentResources?.map((resource) => (
                    <div key={resource.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div>
                        <p className="font-medium text-sm line-clamp-1">{resource.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {resource.resource_categories?.name || "Uncategorized"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {resource.is_featured && (
                          <Badge variant="secondary" className="text-xs">
                            Featured
                          </Badge>
                        )}
                        <Badge variant={resource.is_published ? "default" : "outline"} className="text-xs">
                          {resource.is_published ? "Published" : "Draft"}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Recent Programs */}
              <Card className="border-0 shadow-md">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Recent Programs</CardTitle>
                    <CardDescription>Latest wellness programs</CardDescription>
                  </div>
                  <Link href="/admin/programs">
                    <Button variant="outline" size="sm">
                      View All
                    </Button>
                  </Link>
                </CardHeader>
                <CardContent className="space-y-3">
                  {recentPrograms?.map((program) => (
                    <div key={program.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div>
                        <p className="font-medium text-sm line-clamp-1">{program.title}</p>
                        <p className="text-xs text-muted-foreground capitalize">
                          {program.program_type.replace("_", " ")} • {program.duration_weeks} weeks
                        </p>
                      </div>
                      <Badge variant={program.is_active ? "default" : "outline"} className="text-xs">
                        {program.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Recent Support Requests */}
              <Card className="border-0 shadow-md">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Recent Support</CardTitle>
                    <CardDescription>Latest support requests</CardDescription>
                  </div>
                  <Link href="/admin/support">
                    <Button variant="outline" size="sm">
                      View All
                    </Button>
                  </Link>
                </CardHeader>
                <CardContent className="space-y-3">
                  {recentSupport?.map((request) => (
                    <div key={request.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div>
                        <p className="font-medium text-sm line-clamp-1">{request.subject}</p>
                        <p className="text-xs text-muted-foreground">
                          {request.profiles?.full_name} • {request.category}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={request.priority === "urgent" ? "destructive" : "secondary"}
                          className="text-xs"
                        >
                          {request.priority}
                        </Badge>
                        <Badge variant={request.status === "open" ? "default" : "outline"} className="text-xs">
                          {request.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="users">
            <Card className="border-0 shadow-md">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>User Management</CardTitle>
                  <CardDescription>Manage student accounts and profiles</CardDescription>
                </div>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add User
                </Button>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>User management interface will be implemented here.</p>
                  <p className="text-sm">View, edit, and manage student accounts.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="resources">
            <Card className="border-0 shadow-md">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Resource Management</CardTitle>
                  <CardDescription>Manage health and wellness resources</CardDescription>
                </div>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Resource
                </Button>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Resource management interface will be implemented here.</p>
                  <p className="text-sm">Create, edit, and organize health resources.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="programs">
            <Card className="border-0 shadow-md">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Program Management</CardTitle>
                  <CardDescription>Manage wellness programs and enrollments</CardDescription>
                </div>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Program
                </Button>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Program management interface will be implemented here.</p>
                  <p className="text-sm">Create and manage wellness programs.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="support">
            <Card className="border-0 shadow-md">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Support Management</CardTitle>
                  <CardDescription>Handle student support requests</CardDescription>
                </div>
                <Badge variant="secondary">{pendingSupport} Pending</Badge>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Support management interface will be implemented here.</p>
                  <p className="text-sm">Review and respond to student support requests.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Quick Actions */}
        <div className="mt-8">
          <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button variant="outline" className="h-auto p-4 flex flex-col items-center gap-2 bg-transparent">
              <Plus className="h-5 w-5" />
              <span>Add Resource</span>
            </Button>
            <Button variant="outline" className="h-auto p-4 flex flex-col items-center gap-2 bg-transparent">
              <Calendar className="h-5 w-5" />
              <span>Create Program</span>
            </Button>
            <Link href="/admin/analytics">
              <Button variant="outline" className="h-auto p-4 flex flex-col items-center gap-2 bg-transparent w-full">
                <TrendingUp className="h-5 w-5" />
                <span>View Analytics</span>
              </Button>
            </Link>
            <Button variant="outline" className="h-auto p-4 flex flex-col items-center gap-2 bg-transparent">
              <Settings className="h-5 w-5" />
              <span>Settings</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
