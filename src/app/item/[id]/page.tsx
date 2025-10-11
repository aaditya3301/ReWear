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
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Textarea } from "@/components/ui/textarea"
import { Heart, MessageCircle, Coins, MapPin, Calendar, Star, Flag, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function ItemDetailPage() {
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
                <BreadcrumbLink href="/items-feed">
                  Items Feed
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem>
                <BreadcrumbPage>Vintage Leather Jacket</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>

        <div className="flex flex-1 flex-col gap-6 p-6">
          <Link href="/items-feed">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Feed
            </Button>
          </Link>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Image Gallery */}
            <div className="space-y-4">
              <div className="aspect-square bg-muted/30 rounded-lg relative">
                <Badge className="absolute top-4 right-4 bg-white/90 text-black">
                  Excellent Condition
                </Badge>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="aspect-square bg-muted/20 rounded border-2 border-transparent hover:border-primary cursor-pointer"></div>
                ))}
              </div>
            </div>

            {/* Item Details */}
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl font-bold">Vintage Leather Jacket</h1>
                <div className="flex items-center gap-4 mt-2">
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>SM</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">Sarah Miller</p>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                        <span>4.9 (23 reviews)</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>New York City</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Coins className="h-5 w-5 text-yellow-600" />
                  <span className="text-2xl font-bold">250 Points</span>
                </div>
                <div className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-muted-foreground" />
                  <span>24 likes</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Size</p>
                  <p className="font-medium">Medium</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Category</p>
                  <p className="font-medium">Outerwear</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Type</p>
                  <p className="font-medium">Vintage</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Posted</p>
                  <p className="font-medium">2 days ago</p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Description</h3>
                <p className="text-muted-foreground">
                  Beautiful vintage leather jacket in excellent condition. Made from genuine leather with a classic design. 
                  Perfect for fall and winter. Only worn a few times. No stains, tears, or significant wear. 
                  Originally bought from a boutique store for $300.
                </p>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Tags</h3>
                <div className="flex gap-2 flex-wrap">
                  {["vintage", "leather", "jacket", "classic", "fall", "winter"].map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex gap-4">
                <Button className="flex-1">
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Propose Swap
                </Button>
                <Button variant="outline" className="flex-1">
                  <Coins className="h-4 w-4 mr-2" />
                  Redeem for 250 pts
                </Button>
              </div>

              <div className="flex justify-between">
                <Button variant="ghost" size="sm">
                  <Heart className="h-4 w-4 mr-2" />
                  Add to Favorites
                </Button>
                <Button variant="ghost" size="sm">
                  <Flag className="h-4 w-4 mr-2" />
                  Report Item
                </Button>
              </div>
            </div>
          </div>

          {/* Seller Info & Reviews */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>About the Seller</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback>SM</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold">Sarah Miller</h3>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      <span>Member since March 2024</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm">
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      <span>4.9 rating • 23 reviews</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold">45</p>
                    <p className="text-sm text-muted-foreground">Items Listed</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">32</p>
                    <p className="text-sm text-muted-foreground">Swaps Done</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">1,200</p>
                    <p className="text-sm text-muted-foreground">Points Earned</p>
                  </div>
                </div>
                <Button variant="outline" className="w-full">
                  View Profile
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Send a Message</CardTitle>
                <CardDescription>Ask questions or propose a swap</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea placeholder="Hi! I'm interested in your leather jacket..." />
                <Button className="w-full">Send Message</Button>
              </CardContent>
            </Card>
          </div>

          {/* Similar Items */}
          <Card>
            <CardHeader>
              <CardTitle>Similar Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="space-y-2">
                    <div className="aspect-square bg-muted/30 rounded"></div>
                    <h4 className="font-medium">Denim Jacket</h4>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Size M</span>
                      <span className="font-medium">180 pts</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}