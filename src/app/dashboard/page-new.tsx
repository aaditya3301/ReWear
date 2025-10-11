import { AppSidebar } from "@/components/app-sidebar"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Coins, Package, ArrowUpDown, TrendingUp, ShirtIcon, Star } from "lucide-react"
import { getCurrentUser } from "@/lib/auth-actions"
import { db } from "@/lib/database"
import { redirect } from "next/navigation"
import { Footer } from "@/components/Footer"

export default async function DashboardPage() {
  const user = await getCurrentUser()
  
  if (!user) {
    redirect('/auth/login')
  }

  // Fetch user's data from database
  const [userItems, userProfile] = await Promise.all([
    db.getUserItems(user.id),
    db.getProfile(user.id).catch(() => null)
  ])

  const activeItems = userItems.filter(item => item.status === 'active')
  const pendingItems = userItems.filter(item => item.status === 'pending')
  const swappedItems = userItems.filter(item => item.status === 'swapped')

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink href="#">
                  ReWear
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem>
                <BreadcrumbPage>Dashboard</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>
        
        <div className="flex flex-1 flex-col gap-6 p-6">
          {/* Welcome Message */}
          <div className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 rounded-lg p-6">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Welcome back, {userProfile?.full_name || user.email?.split('@')[0]}!
            </h1>
            <p className="text-muted-foreground mt-1">
              Here's what's happening with your items and swaps
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Points Balance</CardTitle>
                <Coins className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{userProfile?.points_balance || 0}</div>
                <p className="text-xs text-muted-foreground">Available for redemption</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Listed Items</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{userItems.length}</div>
                <p className="text-xs text-muted-foreground">
                  {pendingItems.length} pending approval
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Swaps</CardTitle>
                <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{userProfile?.total_swaps || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {swappedItems.length} items swapped
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Sustainability Score</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{userProfile?.sustainability_score || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {userProfile?.sustainability_score && userProfile.sustainability_score > 80 ? 'Eco Warrior' : 
                   userProfile?.sustainability_score && userProfile.sustainability_score > 60 ? 'Green Champion' : 
                   'Getting Started'} level
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Recent Items */}
            <Card>
              <CardHeader>
                <CardTitle>Your Recent Items</CardTitle>
                <CardDescription>Items you've listed recently</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {userItems.slice(0, 5).map((item) => (
                  <div key={item.id} className="flex items-center space-x-4">
                    <Avatar>
                      <AvatarImage src={item.image_urls[0]} alt={item.title} />
                      <AvatarFallback><ShirtIcon className="h-4 w-4" /></AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium leading-none">{item.title}</p>
                      <Badge variant={
                        item.status === "active" ? "default" : 
                        item.status === "pending" ? "secondary" : "outline"
                      }>
                        {item.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-500" />
                      <span className="text-sm font-medium">{item.points_value} pts</span>
                    </div>
                  </div>
                ))}
                {userItems.length === 0 && (
                  <div className="text-center py-4 text-muted-foreground">
                    <p>No items listed yet</p>
                    <Button className="mt-2" size="sm">List Your First Item</Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common tasks to get you started</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button className="w-full justify-start" size="lg">
                  <Package className="mr-2 h-4 w-4" />
                  List a New Item
                </Button>
                <Button variant="outline" className="w-full justify-start" size="lg">
                  <ArrowUpDown className="mr-2 h-4 w-4" />
                  Browse Items to Swap
                </Button>
                <Button variant="outline" className="w-full justify-start" size="lg">
                  <Coins className="mr-2 h-4 w-4" />
                  Redeem Points
                </Button>
                <Button variant="outline" className="w-full justify-start" size="lg">
                  <TrendingUp className="mr-2 h-4 w-4" />
                  View My Impact
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Your latest swaps and interactions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {userItems.slice(0, 3).map((item) => (
                  <div key={item.id} className="flex items-start space-x-4">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <p className="text-sm">
                        <span className="font-medium">Item listed:</span> {item.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(item.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
                {userItems.length === 0 && (
                  <p className="text-center text-muted-foreground py-4">
                    No recent activity. Start by listing your first item!
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </SidebarInset>
      <Footer/>
    </SidebarProvider>
  )
}
