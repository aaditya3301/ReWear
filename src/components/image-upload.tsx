'use client'

import { useState, useRef } from 'react'
import { Upload, X, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import Image from 'next/image'

interface ImageUploadProps {
  onImagesChange: (files: File[]) => void
  maxImages?: number
}

export function ImageUpload({ onImagesChange, maxImages = 4 }: ImageUploadProps) {
  const [images, setImages] = useState<File[]>([])
  const [previews, setPreviews] = useState<string[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    
    if (images.length + files.length > maxImages) {
      alert(`You can only upload up to ${maxImages} images`)
      return
    }

    const validFiles = files.filter(file => {
      if (!file.type.startsWith('image/')) {
        alert('Please select only image files')
        return false
      }
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        alert('Image size should be less than 5MB')
        return false
      }
      return true
    })

    if (validFiles.length > 0) {
      const newImages = [...images, ...validFiles]
      const newPreviews = [...previews]

      validFiles.forEach(file => {
        const reader = new FileReader()
        reader.onload = (e) => {
          newPreviews.push(e.target?.result as string)
          setPreviews([...newPreviews])
        }
        reader.readAsDataURL(file)
      })

      setImages(newImages)
      onImagesChange(newImages)
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index)
    const newPreviews = previews.filter((_, i) => i !== index)
    
    setImages(newImages)
    setPreviews(newPreviews)
    onImagesChange(newImages)
  }

  const triggerFileInput = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="space-y-2">
      <Label>Item Images</Label>
      <div className="grid grid-cols-4 gap-4">
        {Array.from({ length: maxImages }).map((_, i) => (
          <div
            key={i}
            className="aspect-square border-2 border-dashed border-muted-foreground/25 rounded-lg flex items-center justify-center hover:border-muted-foreground/50 transition-colors cursor-pointer relative overflow-hidden"
          >
            {previews[i] ? (
              <div className="relative w-full h-full group">
                <Image
                  src={previews[i]}
                  alt={`Preview ${i + 1}`}
                  fill
                  className="object-cover rounded-lg"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => removeImage(i)}
                    className="h-8 w-8 p-0"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : i === 0 && images.length === 0 ? (
              <div className="text-center" onClick={triggerFileInput}>
                <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Upload Photo</p>
              </div>
            ) : images.length > 0 && i === images.length ? (
              <div className="text-center" onClick={triggerFileInput}>
                <Plus className="h-8 w-8 text-muted-foreground" />
              </div>
            ) : (
              <Plus className="h-8 w-8 text-muted-foreground opacity-30" />
            )}
          </div>
        ))}
      </div>
      
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />
      
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={triggerFileInput}
          disabled={images.length >= maxImages}
        >
          <Upload className="h-4 w-4 mr-2" />
          Add Images
        </Button>
        {images.length > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setImages([])
              setPreviews([])
              onImagesChange([])
            }}
          >
            <X className="h-4 w-4 mr-2" />
            Clear All
          </Button>
        )}
      </div>
      
      <p className="text-sm text-muted-foreground">
        Upload up to {maxImages} photos (max 5MB each). First photo will be the main image.
      </p>
    </div>
  )
}
