"use client"

import { useEffect, useState } from "react"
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
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Heart, MessageCircle, Coins, Filter, Search, Loader2 } from "lucide-react"
import { getStorageBucketItems } from "@/lib/storage-bucket-actions"
import { StorageBucketItem } from "@/lib/database"

export default function Page() {
  const [items, setItems] = useState<StorageBucketItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedSize, setSelectedSize] = useState("all")

  useEffect(() => {
    loadItems()
  }, [])

  const loadItems = async () => {
    try {
      const result = await getStorageBucketItems({ limit: 20, status: 'active' })
      if (result.success) {
        setItems(result.items || [])
      } else {
        setError(result.error || 'Failed to load items')
      }
    } catch (err) {
      setError('Failed to load items')
      console.error('Error loading items:', err)
    } finally {
      setLoading(false)
    }
  }

  // Filter items based on search term, category, and size
  const filteredItems = items.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         false
    
    const matchesCategory = selectedCategory === "all" || 
                           item.category?.name.toLowerCase() === selectedCategory.toLowerCase()
    
    const matchesSize = selectedSize === "all" || 
                       item.size.toLowerCase() === selectedSize.toLowerCase()
    
    return matchesSearch && matchesCategory && matchesSize
  })

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator
            orientation="vertical"
            className="mr-2 data-[orientation=vertical]:h-4"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink href="#">
                  ReWear
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem>
                <BreadcrumbPage>Items Feed</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>
        <div className="flex flex-1 flex-col gap-6 p-6">
          {/* Search and Filters */}
          <div className="flex gap-4 items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search items..." 
                className="pl-10" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="casual">Casual</SelectItem>
                <SelectItem value="formal">Formal</SelectItem>
                <SelectItem value="sportswear">Sportswear</SelectItem>
                <SelectItem value="accessories">Accessories</SelectItem>
                <SelectItem value="shoes">Shoes</SelectItem>
                <SelectItem value="outerwear">Outerwear</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedSize} onValueChange={setSelectedSize}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Size" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sizes</SelectItem>
                <SelectItem value="xs">XS</SelectItem>
                <SelectItem value="s">S</SelectItem>
                <SelectItem value="m">M</SelectItem>
                <SelectItem value="l">L</SelectItem>
                <SelectItem value="xl">XL</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon">
              <Filter className="h-4 w-4" />
            </Button>
          </div>

          {/* Items Grid */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {loading ? (
              <div className="col-span-full flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin" />
                <span className="ml-2">Loading items...</span>
              </div>
            ) : error ? (
              <div className="col-span-full text-center py-8">
                <p className="text-red-500">{error}</p>
                <Button variant="outline" onClick={loadItems} className="mt-2">
                  Try Again
                </Button>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="col-span-full text-center py-8">
                <p className="text-muted-foreground">No items found</p>
              </div>
            ) : (
              filteredItems.map((item) => (
                <Card key={item.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="aspect-square bg-muted/30 relative">
                    {item.image_urls && item.image_urls.length > 0 && (
                      <img 
                        src={item.image_urls[0]} 
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <Badge className="absolute top-2 right-2 bg-white/90 text-black">
                      {item.condition}
                    </Badge>
                  </div>
                  <CardContent className="p-4">
                    <div className="space-y-2">
                      <h3 className="font-semibold text-lg">{item.title}</h3>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          {item.user?.avatar_url ? (
                            <AvatarImage src={item.user.avatar_url} alt={item.user.full_name || 'User'} />
                          ) : null}
                          <AvatarFallback className="text-xs">
                            {item.user?.full_name ? 
                              item.user.full_name.split(' ').map(n => n[0]).join('').toUpperCase() : 
                              'U'
                            }
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm text-muted-foreground">
                          {item.user?.full_name || 'Anonymous'}
                        </span>
                        {item.location && (
                          <Badge variant="outline" className="text-xs">{item.location}</Badge>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Size: {item.size}</span>
                        <div className="flex items-center gap-1">
                          <Coins className="h-4 w-4 text-yellow-600" />
                          <span className="font-medium">{item.points_value}</span>
                        </div>
                      </div>
                      <div className="flex gap-2 pt-2">
                        <Button size="sm" className="flex-1">
                          Swap Request
                        </Button>
                        <Button size="sm" variant="outline" className="flex-1">
                          <Coins className="h-4 w-4 mr-1" />
                          Redeem
                        </Button>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t">
                        <Button variant="ghost" size="sm">
                          <Heart className="h-4 w-4 mr-1" />
                          {item.likes_count || 0}
                        </Button>
                        <Button variant="ghost" size="sm">
                          <MessageCircle className="h-4 w-4 mr-1" />
                          Message
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Load More */}
          <div className="flex justify-center pt-6">
            <Button variant="outline">Load More Items</Button>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
