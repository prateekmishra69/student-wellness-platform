import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Heart, MessageCircle, Clock, AlertCircle } from "lucide-react"
import Link from "next/link"
import { redirect } from "next/navigation"
import { SupportRequestForm } from "@/components/support-request-form"

export default async function SupportPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get user's support requests
  const { data: supportRequests } = await supabase
    .from("support_requests")
    .select("*")
    .eq("student_id", data.user.id)
    .order("created_at", { ascending: false })

  const supportCategories = [
    {
      value: "mental_health",
      label: "Mental Health",
      description: "Counseling, stress, anxiety, depression support",
      color: "text-purple-600",
      bg: "bg-purple-100",
    },
    {
      value: "physical_health",
      label: "Physical Health",
      description: "Medical concerns, fitness, injury prevention",
      color: "text-green-600",
      bg: "bg-green-100",
    },
    {
      value: "nutrition",
      label: "Nutrition",
      description: "Diet planning, eating disorders, nutrition counseling",
      color: "text-orange-600",
      bg: "bg-orange-100",
    },
    {
      value: "general",
      label: "General Support",
      description: "Academic stress, life balance, general wellness",
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open":
        return "bg-blue-100 text-blue-800"
      case "in_progress":
        return "bg-yellow-100 text-yellow-800"
      case "resolved":
        return "bg-green-100 text-green-800"
      case "closed":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "bg-red-100 text-red-800"
      case "high":
        return "bg-orange-100 text-orange-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "low":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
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
          <h1 className="text-3xl font-bold mb-2">Get Support</h1>
          <p className="text-muted-foreground text-lg">
            Our wellness team is here to help you 24/7. Reach out for any health or wellness concerns.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Support Request Form */}
          <div className="lg:col-span-2">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5" />
                  Submit a Support Request
                </CardTitle>
                <CardDescription>Tell us how we can help you. Our team will respond within 24 hours.</CardDescription>
              </CardHeader>
              <CardContent>
                <SupportRequestForm userId={data.user.id} />
              </CardContent>
            </Card>

            {/* My Support Requests */}
            {supportRequests && supportRequests.length > 0 && (
              <Card className="border-0 shadow-lg mt-8">
                <CardHeader>
                  <CardTitle>My Support Requests</CardTitle>
                  <CardDescription>Track the status of your previous requests</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {supportRequests.map((request) => (
                    <div key={request.id} className="border border-border rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium line-clamp-1">{request.subject}</h4>
                        <div className="flex items-center gap-2 ml-4">
                          <Badge className={`text-xs ${getPriorityColor(request.priority)}`}>{request.priority}</Badge>
                          <Badge className={`text-xs ${getStatusColor(request.status)}`}>{request.status}</Badge>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{request.message}</p>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <div className="flex items-center gap-4">
                          <span className="capitalize">{request.category.replace("_", " ")}</span>
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(request.created_at).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Support Categories */}
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle className="text-lg">Support Categories</CardTitle>
                <CardDescription>Choose the category that best fits your needs</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {supportCategories.map((category) => (
                  <div key={category.value} className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${category.bg}`}>
                      <MessageCircle className={`h-4 w-4 ${category.color}`} />
                    </div>
                    <div>
                      <h4 className="font-medium text-sm">{category.label}</h4>
                      <p className="text-xs text-muted-foreground">{category.description}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Emergency Support */}
            <Card className="border-destructive/20 bg-destructive/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-destructive">
                  <AlertCircle className="h-5 w-5" />
                  Emergency Support
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  If you're experiencing a mental health emergency or crisis, please contact:
                </p>
                <div className="space-y-2 text-sm">
                  <div>
                    <strong>Crisis Hotline:</strong> 988
                  </div>
                  <div>
                    <strong>Campus Security:</strong> (555) 123-4567
                  </div>
                  <div>
                    <strong>Emergency Services:</strong> 911
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Resources */}
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle className="text-lg">Quick Resources</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href="/resources?category=mental_health">
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    Mental Health Resources
                  </Button>
                </Link>
                <Link href="/programs?type=stress_management">
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    Stress Management Programs
                  </Button>
                </Link>
                <Link href="/resources?category=nutrition">
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    Nutrition Guidance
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
