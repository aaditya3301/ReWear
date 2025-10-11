'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ImageUpload } from "./image-upload"
import { uploadImages } from "@/lib/storage"
import { createStorageBucketItem } from "@/lib/storage-bucket-actions"
import { useRouter } from 'next/navigation'
import { Category, db } from "@/lib/database"

export function ItemListingForm() {
  const [categories, setCategories] = useState<Category[]>([])
  const [images, setImages] = useState<File[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    loadCategories()
  }, [])

  const loadCategories = async () => {
    try {
      const data = await db.getCategories()
      setCategories(data)
    } catch (err) {
      console.error('Failed to load categories:', err)
      setError('Failed to load categories')
    }
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    
    if (images.length === 0) {
      setError('Please upload at least one image')
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      // First upload images to get URLs
      const imageUrls = await uploadImages(images)
      
      // Get form data using the ref
      if (!formRef.current) {
        throw new Error('Form not found')
      }
      
      const formData = new FormData(formRef.current)
      
      const title = formData.get('title') as string
      const description = formData.get('description') as string
      const category_id = formData.get('category_id') as string
      const size = formData.get('size') as string
      const condition = formData.get('condition') as string
      const location = formData.get('location') as string || 'Not specified'
      const points_value = parseInt(formData.get('points_value') as string) || 0

      // Validate required fields
      if (!title || !category_id || !size || !condition) {
        throw new Error('Please fill in all required fields')
      }

      // Create item data
      const itemData = {
        title,
        description,
        category_id,
        size,
        condition,
        location,
        points_value,
        image_urls: imageUrls,
        status: 'active' as const,
        is_swappable: true
      }

      // Create item in storage bucket
      const result = await createStorageBucketItem(itemData)
      
      if (!result.success) {
        throw new Error(result.error)
      }
      
      // Redirect to dashboard to show success
      router.push('/dashboard')
    } catch (err) {
      console.error('Error creating item:', err)
      setError(err instanceof Error ? err.message : 'Failed to create item')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>List a New Item</CardTitle>
        <CardDescription>
          Share your unused clothing with the community and earn points for sustainable fashion
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-4 text-sm text-red-600 bg-red-50 rounded-md border border-red-200">
              {error}
            </div>
          )}

          {/* Image Upload */}
          <div className="space-y-2">
            <Label>Item Images</Label>
            <ImageUpload
              onImagesChange={setImages}
              maxImages={4}
            />
            <p className="text-sm text-muted-foreground">
              Upload up to 4 photos. First photo will be the main image.
            </p>
          </div>

          {/* Basic Info */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="title">Item Title *</Label>
              <Input 
                id="title" 
                name="title"
                placeholder="e.g., Vintage Denim Jacket" 
                required 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category_id">Category *</Label>
              <Select name="category_id" required>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea 
              id="description" 
              name="description"
              placeholder="Describe the item, its condition, and any special features..."
              className="min-h-[100px]"
              required
            />
          </div>

          {/* Item Details */}
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="size">Size *</Label>
              <Select name="size" required>
                <SelectTrigger>
                  <SelectValue placeholder="Select size" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="xs">XS</SelectItem>
                  <SelectItem value="s">S</SelectItem>
                  <SelectItem value="m">M</SelectItem>
                  <SelectItem value="l">L</SelectItem>
                  <SelectItem value="xl">XL</SelectItem>
                  <SelectItem value="xxl">XXL</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="condition">Condition *</Label>
              <Select name="condition" required>
                <SelectTrigger>
                  <SelectValue placeholder="Select condition" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">New with tags</SelectItem>
                  <SelectItem value="like-new">Like new</SelectItem>
                  <SelectItem value="excellent">Excellent</SelectItem>
                  <SelectItem value="good">Good</SelectItem>
                  <SelectItem value="fair">Fair</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input 
                id="location" 
                name="location"
                placeholder="City, State"
              />
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label htmlFor="tags">Tags</Label>
            <Input 
              id="tags" 
              name="tags"
              placeholder="e.g., vintage, summer, cotton (separate with commas)"
            />
            <p className="text-sm text-muted-foreground">
              Add tags to help others find your item
            </p>
          </div>

          {/* Points Value */}
          <div className="space-y-2">
            <Label htmlFor="points_value">Suggested Points Value</Label>
            <Input 
              id="points_value" 
              name="points_value"
              type="number" 
              placeholder="150"
              className="max-w-32"
              defaultValue={0}
            />
            <p className="text-sm text-muted-foreground">
              Suggested value based on category and condition. Users can also propose swaps.
            </p>
          </div>

          {/* Submit */}
          <div className="flex gap-4 pt-4">
            <Button 
              type="submit" 
              className="flex-1"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating Item...' : 'Submit for Review'}
            </Button>
            <Button 
              variant="outline" 
              className="flex-1"
              type="button"
              disabled={isSubmitting}
            >
              Save as Draft
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
