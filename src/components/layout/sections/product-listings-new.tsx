"use client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, Star, MapPin, Clock } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { db, type Item } from "@/lib/database";

export const ProductListingsSection = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const data = await db.getItems(8); // Get 8 items for display
        setItems(data);
      } catch (error) {
        console.error('Error fetching items:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchItems();
  }, []);

  if (loading) {
    return (
      <section id="listings" className="container py-16 sm:py-24 bg-gradient-to-br from-green-50/50 via-blue-50/30 to-purple-50/30 dark:from-green-900/10 dark:via-blue-900/5 dark:to-purple-900/10">
        <div className="text-center mb-16">
          <div className="inline-block">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-green-600 via-blue-600 to-purple-600 bg-clip-text text-transparent">
              Latest Listings
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-green-600 to-blue-600 mx-auto rounded-full"></div>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mt-6">
            Fresh items from our community members - find your next favorite piece
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i} className="border-0 shadow-lg overflow-hidden bg-white/80 backdrop-blur-sm">
              <div className="relative overflow-hidden">
                <div className="w-full h-56 bg-muted/30 animate-pulse"></div>
              </div>
              <CardContent className="p-6">
                <div className="space-y-3">
                  <div className="h-4 bg-muted/30 rounded animate-pulse"></div>
                  <div className="h-3 bg-muted/30 rounded animate-pulse"></div>
                  <div className="h-8 bg-muted/30 rounded animate-pulse"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section id="listings" className="container py-16 sm:py-24 bg-gradient-to-br from-green-50/50 via-blue-50/30 to-purple-50/30 dark:from-green-900/10 dark:via-blue-900/5 dark:to-purple-900/10">
      <div className="text-center mb-16">
        <div className="inline-block">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-green-600 via-blue-600 to-purple-600 bg-clip-text text-transparent">
            Latest Listings
          </h2>
          <div className="w-24 h-1 bg-gradient-to-r from-green-600 to-blue-600 mx-auto rounded-full"></div>
        </div>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mt-6">
          Fresh items from our community members - find your next favorite piece
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {items.map((item, index) => (
          <div
            key={item.id}
            className="group cursor-pointer transition-all duration-500 hover:-translate-y-4"
            style={{
              animationDelay: `${index * 100}ms`,
              animation: `slideInUp 0.8s ease-out forwards`,
            }}
          >
            <Card className="border-0 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:scale-105 overflow-hidden bg-white/80 backdrop-blur-sm hover:bg-white/90 dark:bg-gray-900/80 dark:hover:bg-gray-900/90">
              <div className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-green-500/20 via-blue-500/20 to-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10"></div>
                <Image
                  src={item.image_urls[0] || "/hero-image-light.jpeg"}
                  alt={item.title}
                  width={400}
                  height={300}
                  className="w-full h-56 object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute top-4 right-4 z-20">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="w-10 h-10 p-0 rounded-full bg-white/90 hover:bg-white shadow-lg backdrop-blur-sm transform hover:scale-110 transition-all duration-300"
                  >
                    <Heart className="w-5 h-5 text-red-500 hover:fill-current transition-all" />
                  </Button>
                </div>
                <div className="absolute top-4 left-4 z-20">
                  <Badge variant="secondary" className="bg-green-600 text-white shadow-lg backdrop-blur-sm">
                    {item.condition}
                  </Badge>
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-black/20 to-transparent"></div>
              </div>
              
              <CardContent className="p-6 space-y-4">
                <div>
                  <h3 className="font-bold text-xl line-clamp-1 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-green-600 group-hover:to-blue-600 group-hover:bg-clip-text transition-all duration-300">
                    {item.title}
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
                    <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded-full">{item.category?.name || 'Unknown'}</span>
                    <span>•</span>
                    <span className="font-medium">Size {item.size}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-green-600" />
                    <span>{item.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-600" />
                    <span>{new Date(item.created_at).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-800">
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-yellow-500 fill-current" />
                    <span className="font-bold text-lg bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                      {item.points_value} pts
                    </span>
                  </div>
                  <Button
                    size="sm"
                    className={`transform hover:scale-110 transition-all duration-300 shadow-lg ${
                      item.is_swappable
                        ? "bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
                        : "bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                    }`}
                  >
                    {item.is_swappable ? "Swap Now" : "Redeem"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        ))}
      </div>

      {items.length === 0 && !loading && (
        <div className="text-center py-12">
          <p className="text-lg text-muted-foreground">No items available at the moment.</p>
          <p className="text-sm text-muted-foreground mt-2">Be the first to list an item!</p>
        </div>
      )}

      <div className="text-center mt-16">
        <Button
          size="lg"
          variant="outline"
          className="transform hover:scale-105 transition-all duration-300 border-2 hover:border-green-500 hover:text-green-600 shadow-lg hover:shadow-xl px-8 py-3"
        >
          View All Listings
        </Button>
      </div>
    </section>
  );
};
