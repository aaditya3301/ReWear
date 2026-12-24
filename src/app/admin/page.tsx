"use client"

import { useState, useEffect } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { createClient } from "@/lib/supabase/client"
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
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CheckCircle, XCircle, AlertTriangle, Users, Package, Flag, Eye } from "lucide-react"

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true
    createClient().auth.getUser().then(({ data }) => {
      if (active) {
        setIsAuthenticated(data.user?.app_metadata?.role === 'admin')
        setIsLoading(false)
      }
    }).catch(() => { if (active) setIsLoading(false) })
    return () => { active = false }
  }, [])

  const handleLogout = async () => {
    await createClient().auth.signOut()
    setIsAuthenticated(false)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <p>Sign in with an authorized administrator account.</p>
  }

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
                <BreadcrumbPage>Admin Panel</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <div className="ml-auto">
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleLogout}
            >
              Logout
            </Button>
          </div>
        </header>

        <div className="flex flex-1 flex-col gap-6 p-6">
          {/* Admin Stats */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending Reviews</CardTitle>
                <AlertTriangle className="h-4 w-4 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">23</div>
                <p className="text-xs text-muted-foreground">Items awaiting approval</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1,234</div>
                <p className="text-xs text-muted-foreground">Registered users</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Listed Items</CardTitle>
                <Package className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">5,678</div>
                <p className="text-xs text-muted-foreground">Active listings</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Reported Items</CardTitle>
                <Flag className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">7</div>
                <p className="text-xs text-muted-foreground">Needs attention</p>
              </CardContent>
            </Card>
          </div>

          {/* Admin Tabs */}
          <Tabs defaultValue="pending" className="space-y-4">
            <TabsList>
              <TabsTrigger value="pending">Pending Reviews</TabsTrigger>
              <TabsTrigger value="reported">Reported Items</TabsTrigger>
              <TabsTrigger value="users">User Management</TabsTrigger>
            </TabsList>

            <TabsContent value="pending" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Items Pending Approval</CardTitle>
                  <CardDescription>Review and approve new item listings</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Array.from({ length: 5 }).map((_, i) => {
                      const items = [
                        { title: "Vintage Leather Jacket", user: "Sarah M.", submitted: "2 hours ago", category: "Outerwear" },
                        { title: "Designer Sneakers", user: "Mike R.", submitted: "4 hours ago", category: "Shoes" },
                        { title: "Summer Dress", user: "Emma L.", submitted: "6 hours ago", category: "Dresses" },
                        { title: "Winter Coat", user: "John D.", submitted: "8 hours ago", category: "Outerwear" },
                        { title: "Silk Scarf", user: "Anna P.", submitted: "1 day ago", category: "Accessories" }
                      ];
                      const item = items[i % items.length];
                      
                      return (
                        <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-muted/30 rounded"></div>
                            <div>
                              <h3 className="font-medium">{item.title}</h3>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Avatar className="h-4 w-4">
                                  <AvatarFallback className="text-xs">{item.user.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                                </Avatar>
                                <span>{item.user}</span>
                                <span>•</span>
                                <span>{item.submitted}</span>
                              </div>
                              <Badge variant="outline" className="mt-1">{item.category}</Badge>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline">
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Button>
                            <Button size="sm" variant="outline" className="text-green-600 hover:text-green-700">
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Approve
                            </Button>
                            <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700">
                              <XCircle className="h-4 w-4 mr-1" />
                              Reject
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="reported" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Reported Items</CardTitle>
                  <CardDescription>Items flagged by the community</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, i) => {
                      const reports = [
                        { title: "Fake Designer Bag", reporter: "User123", reason: "Counterfeit item", severity: "High" },
                        { title: "Damaged Shoes", reporter: "BuyerABC", reason: "Condition misrepresented", severity: "Medium" },
                        { title: "Inappropriate Content", reporter: "Community", reason: "Offensive description", severity: "High" }
                      ];
                      const report = reports[i % reports.length];
                      
                      return (
                        <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-muted/30 rounded"></div>
                            <div>
                              <h3 className="font-medium">{report.title}</h3>
                              <p className="text-sm text-muted-foreground">Reported by {report.reporter}</p>
                              <p className="text-sm font-medium text-red-600">Reason: {report.reason}</p>
                              <Badge variant={report.severity === "High" ? "destructive" : "secondary"} className="mt-1">
                                {report.severity}
                              </Badge>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline">
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Button>
                            <Button size="sm" variant="outline" className="text-green-600 hover:text-green-700">
                              Dismiss
                            </Button>
                            <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700">
                              Remove Item
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="users" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>User Management</CardTitle>
                  <CardDescription>Manage user accounts and permissions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Array.from({ length: 4 }).map((_, i) => {
                      const users = [
                        { name: "Sarah Miller", email: "sarah@example.com", status: "Active", swaps: 15, reports: 0 },
                        { name: "Mike Rodriguez", email: "mike@example.com", status: "Active", swaps: 8, reports: 1 },
                        { name: "Emma Johnson", email: "emma@example.com", status: "Suspended", swaps: 3, reports: 3 },
                        { name: "John Davis", email: "john@example.com", status: "Active", swaps: 22, reports: 0 }
                      ];
                      const user = users[i % users.length];
                      
                      return (
                        <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex items-center gap-4">
                            <Avatar>
                              <AvatarFallback>{user.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                            </Avatar>
                            <div>
                              <h3 className="font-medium">{user.name}</h3>
                              <p className="text-sm text-muted-foreground">{user.email}</p>
                              <div className="flex gap-2 mt-1">
                                <Badge variant={user.status === "Active" ? "default" : "destructive"}>
                                  {user.status}
                                </Badge>
                                <span className="text-xs text-muted-foreground">
                                  {user.swaps} swaps • {user.reports} reports
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline">
                              View Profile
                            </Button>
                            {user.status === "Active" ? (
                              <Button size="sm" variant="destructive">
                                Suspend
                              </Button>
                            ) : (
                              <Button size="sm" variant="outline" className="text-green-600 hover:text-green-700">
                                Activate
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
