import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Heart, ArrowLeft, ExternalLink, Download, Calendar, Tag, Star, Eye } from "lucide-react"
import Link from "next/link"
import { redirect, notFound } from "next/navigation"
import { analytics } from "@/lib/analytics"

export default async function ResourceDetailPage({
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

  // Get the resource
  const { data: resource } = await supabase
    .from("health_resources")
    .select(`
      *,
      resource_categories (name, color, icon),
      profiles (full_name)
    `)
    .eq("id", id)
    .eq("is_published", true)
    .single()

  if (!resource) {
    notFound()
  }

  // Track resource view using the analytics library
  await analytics.trackResourceView(resource.id, {
    resource_title: resource.title,
    resource_category: resource.resource_categories?.name,
    resource_type: resource.resource_type,
  })

  // Get related resources
  const { data: relatedResources } = await supabase
    .from("health_resources")
    .select(`
      *,
      resource_categories (name, color, icon)
    `)
    .eq("category_id", resource.category_id)
    .eq("is_published", true)
    .neq("id", resource.id)
    .limit(3)

  const renderContent = () => {
    if (resource.resource_type === "external_link" && resource.resource_url) {
      return (
        <div className="space-y-6">
          <div className="prose prose-lg max-w-none">
            <p>{resource.content}</p>
          </div>
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <ExternalLink className="h-8 w-8 text-primary" />
                <div className="flex-1">
                  <h3 className="font-semibold mb-1">External Resource</h3>
                  <p className="text-sm text-muted-foreground mb-3">This resource is hosted on an external website.</p>
                  <Link href={resource.resource_url} target="_blank" rel="noopener noreferrer">
                    <Button>
                      Visit Resource
                      <ExternalLink className="h-4 w-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (resource.resource_type === "pdf" && resource.resource_url) {
      return (
        <div className="space-y-6">
          <div className="prose prose-lg max-w-none">
            <p>{resource.content}</p>
          </div>
          <Card className="border-accent/20 bg-accent/5">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <Download className="h-8 w-8 text-accent" />
                <div className="flex-1">
                  <h3 className="font-semibold mb-1">PDF Resource</h3>
                  <p className="text-sm text-muted-foreground mb-3">Download this resource as a PDF document.</p>
                  <Link href={resource.resource_url} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline">
                      Download PDF
                      <Download className="h-4 w-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (resource.resource_type === "video" && resource.resource_url) {
      return (
        <div className="space-y-6">
          <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
            <div className="text-center">
              <Eye className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground mb-4">Video content would be embedded here</p>
              <Link href={resource.resource_url} target="_blank" rel="noopener noreferrer">
                <Button>
                  Watch Video
                  <ExternalLink className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
          <div className="prose prose-lg max-w-none">
            <p>{resource.content}</p>
          </div>
        </div>
      )
    }

    // Default article content
    return (
      <div className="prose prose-lg max-w-none">
        {resource.content.split("\n\n").map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
    )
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
            <Link href="/resources">
              <Button variant="ghost">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Resources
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
                <div className="flex items-center gap-3 mb-4">
                  <Badge
                    variant="secondary"
                    className="text-sm"
                    style={{ backgroundColor: `${resource.resource_categories?.color}20` }}
                  >
                    {resource.resource_categories?.name}
                  </Badge>
                  <Badge variant="outline" className="text-sm capitalize">
                    {resource.resource_type.replace("_", " ")}
                  </Badge>
                  {resource.is_featured && (
                    <Badge variant="secondary" className="text-sm bg-yellow-100 text-yellow-800">
                      <Star className="h-3 w-3 mr-1" />
                      Featured
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-3xl font-bold text-balance leading-tight">{resource.title}</CardTitle>
                <CardDescription className="text-lg leading-relaxed">{resource.description}</CardDescription>
                <div className="flex items-center gap-4 pt-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {new Date(resource.created_at).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </div>
                  {resource.profiles?.full_name && <div>By {resource.profiles.full_name}</div>}
                </div>
              </CardHeader>
              <CardContent className="prose-container">{renderContent()}</CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Tags */}
            {resource.tags && resource.tags.length > 0 && (
              <Card className="border-0 shadow-md">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Tag className="h-5 w-5" />
                    Tags
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {resource.tags.map((tag, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Category Info */}
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle className="text-lg">Category</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${resource.resource_categories?.color}20` }}
                  >
                    <Heart className="h-5 w-5" style={{ color: resource.resource_categories?.color }} />
                  </div>
                  <div>
                    <p className="font-medium">{resource.resource_categories?.name}</p>
                    <Link href={`/resources?category=${resource.category_id}`}>
                      <Button variant="link" className="p-0 h-auto text-sm">
                        View more in this category
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Related Resources */}
            {relatedResources && relatedResources.length > 0 && (
              <Card className="border-0 shadow-md">
                <CardHeader>
                  <CardTitle className="text-lg">Related Resources</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {relatedResources.map((related) => (
                    <div key={related.id} className="border-b border-border pb-4 last:border-b-0 last:pb-0">
                      <Link href={`/resources/${related.id}`}>
                        <h4 className="font-medium text-sm line-clamp-2 hover:text-primary transition-colors mb-1">
                          {related.title}
                        </h4>
                      </Link>
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{related.description}</p>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {related.resource_categories?.name}
                        </Badge>
                        {related.is_featured && <Star className="h-3 w-3 text-yellow-500" />}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Quick Actions */}
            <Card className="border-0 shadow-md bg-primary/5">
              <CardHeader>
                <CardTitle className="text-lg">Need More Help?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href="/support">
                  <Button className="w-full">Get Support</Button>
                </Link>
                <Link href="/programs">
                  <Button variant="outline" className="w-full bg-transparent">
                    Join Programs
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
