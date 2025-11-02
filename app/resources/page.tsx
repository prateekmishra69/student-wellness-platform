import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Heart, Search, Filter, BookOpen, Star, Clock, Tag } from "lucide-react"
import Link from "next/link"
import { redirect } from "next/navigation"

export default async function ResourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; search?: string; type?: string }>
}) {
  const supabase = await createClient()
  const params = await searchParams

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Get resource categories
  const { data: categories } = await supabase.from("resource_categories").select("*").order("name")

  // Build query for resources
  let query = supabase
    .from("health_resources")
    .select(`
      *,
      resource_categories (name, color, icon)
    `)
    .eq("is_published", true)
    .order("created_at", { ascending: false })

  // Apply filters
  if (params.category) {
    query = query.eq("category_id", params.category)
  }

  if (params.search) {
    query = query.or(`title.ilike.%${params.search}%,description.ilike.%${params.search}%,tags.cs.{${params.search}}`)
  }

  if (params.type) {
    query = query.eq("resource_type", params.type)
  }

  const { data: resources } = await query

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

  const resourceTypes = [
    { value: "article", label: "Articles" },
    { value: "video", label: "Videos" },
    { value: "pdf", label: "PDFs" },
    { value: "external_link", label: "External Links" },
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
          <h1 className="text-3xl font-bold mb-2">Health & Wellness Resources</h1>
          <p className="text-muted-foreground text-lg">
            Explore our comprehensive collection of health resources, articles, and guides.
          </p>
        </div>

        {/* Featured Resources */}
        {featuredResources && featuredResources.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center gap-2 mb-6">
              <Star className="h-5 w-5 text-yellow-500" />
              <h2 className="text-2xl font-bold">Featured Resources</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {featuredResources.map((resource) => (
                <Card key={resource.id} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                  <CardHeader>
                    <div className="flex items-center gap-3 mb-2">
                      <Badge
                        variant="secondary"
                        className="text-xs"
                        style={{ backgroundColor: `${resource.resource_categories?.color}20` }}
                      >
                        {resource.resource_categories?.name}
                      </Badge>
                      <Star className="h-4 w-4 text-yellow-500" />
                    </div>
                    <CardTitle className="text-lg line-clamp-2">{resource.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="line-clamp-3 mb-4">{resource.description}</CardDescription>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-xs capitalize">
                        {resource.resource_type.replace("_", " ")}
                      </Badge>
                      <Link href={`/resources/${resource.id}`}>
                        <Button size="sm">Read More</Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Search and Filters */}
        <div className="mb-8">
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Search & Filter Resources
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form method="GET" className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      name="search"
                      placeholder="Search resources..."
                      defaultValue={params.search}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select name="category" defaultValue={params.category || "all"}>
                  {" "}
                  {/* Updated default value */}
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem> {/* Updated value */}
                    {categories?.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select name="type" defaultValue={params.type || "all"}>
                  {" "}
                  {/* Updated default value */}
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem> {/* Updated value */}
                    {resourceTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button type="submit">
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Resource Categories */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold mb-4">Browse by Category</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories?.map((category) => (
              <Link key={category.id} href={`/resources?category=${category.id}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer border-0 shadow-md text-center">
                  <CardContent className="p-4">
                    <div
                      className="w-12 h-12 rounded-lg mx-auto mb-2 flex items-center justify-center"
                      style={{ backgroundColor: `${category.color}20` }}
                    >
                      <BookOpen className="h-6 w-6" style={{ color: category.color }} />
                    </div>
                    <p className="font-medium text-sm">{category.name}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        {/* Resources Grid */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">
              {params.search ? `Search Results for "${params.search}"` : "All Resources"}
            </h2>
            <p className="text-muted-foreground">{resources?.length || 0} resources found</p>
          </div>

          {resources && resources.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {resources.map((resource) => (
                <Card key={resource.id} className="border-0 shadow-md hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge
                        variant="secondary"
                        className="text-xs"
                        style={{ backgroundColor: `${resource.resource_categories?.color}20` }}
                      >
                        {resource.resource_categories?.name}
                      </Badge>
                      <Badge variant="outline" className="text-xs capitalize">
                        {resource.resource_type.replace("_", " ")}
                      </Badge>
                      {resource.is_featured && <Star className="h-4 w-4 text-yellow-500" />}
                    </div>
                    <CardTitle className="text-lg line-clamp-2">{resource.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="line-clamp-3 mb-4">{resource.description}</CardDescription>
                    {resource.tags && resource.tags.length > 0 && (
                      <div className="flex items-center gap-1 mb-4 flex-wrap">
                        <Tag className="h-3 w-3 text-muted-foreground" />
                        {resource.tags.slice(0, 3).map((tag, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {resource.tags.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{resource.tags.length - 3}
                          </Badge>
                        )}
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {new Date(resource.created_at).toLocaleDateString()}
                      </div>
                      <Link href={`/resources/${resource.id}`}>
                        <Button size="sm">Read More</Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border-0 shadow-md">
              <CardContent className="text-center py-12">
                <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-lg font-semibold mb-2">No resources found</h3>
                <p className="text-muted-foreground mb-4">Try adjusting your search criteria or browse by category.</p>
                <Link href="/resources">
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
