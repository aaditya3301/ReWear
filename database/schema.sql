-- ReWear Database Schema
-- Run this in your Supabase SQL editor
-- Safe version that handles existing tables

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create storage bucket for item images
INSERT INTO storage.buckets (id, name, public)
VALUES ('item-images', 'item-images', true);

-- Set up RLS policies for the bucket
CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING (bucket_id = 'item-images');
CREATE POLICY "Authenticated users can upload" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'item-images' AND auth.role() = 'authenticated');
CREATE POLICY "Users can update own objects" ON storage.objects FOR UPDATE USING (bucket_id = 'item-images' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can delete own objects" ON storage.objects FOR DELETE USING (bucket_id = 'item-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Drop existing tables if they exist (in correct order to handle dependencies)
DROP TABLE IF EXISTS public.reports CASCADE;
DROP TABLE IF EXISTS public.item_likes CASCADE;
DROP TABLE IF EXISTS public.point_transactions CASCADE;
DROP TABLE IF EXISTS public.swaps CASCADE;
DROP TABLE IF EXISTS public.items CASCADE;
DROP TABLE IF EXISTS public.categories CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- Drop existing functions and triggers if they exist
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
DROP TRIGGER IF EXISTS update_items_updated_at ON public.items;
DROP TRIGGER IF EXISTS update_swaps_updated_at ON public.swaps;
DROP FUNCTION IF EXISTS public.handle_new_user();
DROP FUNCTION IF EXISTS increment_item_views(UUID);
DROP FUNCTION IF EXISTS update_updated_at_column();

-- Users table (extends Supabase auth.users)
CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    location TEXT,
    bio TEXT,
    points_balance INTEGER DEFAULT 0,
    sustainability_score INTEGER DEFAULT 0,
    total_swaps INTEGER DEFAULT 0,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Categories table
CREATE TABLE public.categories (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    icon_name TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Items table
CREATE TABLE public.items (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    category_id UUID REFERENCES categories(id),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    size TEXT,
    condition TEXT NOT NULL,
    location TEXT,
    points_value INTEGER NOT NULL,
    image_urls TEXT[], -- Array of image URLs
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'swapped', 'rejected')),
    is_swappable BOOLEAN DEFAULT true,
    views_count INTEGER DEFAULT 0,
    likes_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Swaps table
CREATE TABLE public.swaps (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    requester_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    item_id UUID REFERENCES items(id) ON DELETE CASCADE,
    offered_item_id UUID REFERENCES items(id) ON DELETE CASCADE,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'completed')),
    message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Point transactions table
CREATE TABLE public.point_transactions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    item_id UUID REFERENCES items(id) ON DELETE SET NULL,
    points INTEGER NOT NULL,
    transaction_type TEXT CHECK (transaction_type IN ('earned', 'spent', 'bonus')),
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Likes table
CREATE TABLE public.item_likes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    item_id UUID REFERENCES items(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, item_id)
);

-- Reports table
CREATE TABLE public.reports (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    reporter_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    item_id UUID REFERENCES items(id) ON DELETE CASCADE,
    reason TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Storage bucket table for user-uploaded items
CREATE TABLE public.storage_bucket (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    category_id UUID REFERENCES categories(id),
    size TEXT,
    condition TEXT NOT NULL,
    location TEXT,
    points_value INTEGER NOT NULL,
    image_urls TEXT[], -- Array of image URLs
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'swapped', 'rejected')),
    is_swappable BOOLEAN DEFAULT true,
    views_count INTEGER DEFAULT 0,
    likes_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default categories (only if they don't exist)
INSERT INTO public.categories (name, description, icon_name) 
SELECT 'Casual', 'Everyday wear and casual clothing', 'shirt'
WHERE NOT EXISTS (SELECT 1 FROM public.categories WHERE name = 'Casual');

INSERT INTO public.categories (name, description, icon_name) 
SELECT 'Formal', 'Professional and formal attire', 'tie'
WHERE NOT EXISTS (SELECT 1 FROM public.categories WHERE name = 'Formal');

INSERT INTO public.categories (name, description, icon_name) 
SELECT 'Sportswear', 'Athletic and fitness clothing', 'dumbbell'
WHERE NOT EXISTS (SELECT 1 FROM public.categories WHERE name = 'Sportswear');

INSERT INTO public.categories (name, description, icon_name) 
SELECT 'Accessories', 'Bags, jewelry, and accessories', 'watch'
WHERE NOT EXISTS (SELECT 1 FROM public.categories WHERE name = 'Accessories');

INSERT INTO public.categories (name, description, icon_name) 
SELECT 'Shoes', 'All types of footwear', 'footprints'
WHERE NOT EXISTS (SELECT 1 FROM public.categories WHERE name = 'Shoes');

INSERT INTO public.categories (name, description, icon_name) 
SELECT 'Outerwear', 'Jackets, coats, and outerwear', 'coat'
WHERE NOT EXISTS (SELECT 1 FROM public.categories WHERE name = 'Outerwear');

-- Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.swaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.point_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.item_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.storage_bucket ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
DROP POLICY IF EXISTS "Anyone can view active items" ON public.items;
DROP POLICY IF EXISTS "Users can insert own items" ON public.items;
DROP POLICY IF EXISTS "Users can update own items" ON public.items;
DROP POLICY IF EXISTS "Users can delete own items" ON public.items;
DROP POLICY IF EXISTS "Users can view their swaps" ON public.swaps;
DROP POLICY IF EXISTS "Users can create swaps" ON public.swaps;
DROP POLICY IF EXISTS "Users can update their swaps" ON public.swaps;
DROP POLICY IF EXISTS "Users can view own transactions" ON public.point_transactions;
DROP POLICY IF EXISTS "Users can view all likes" ON public.item_likes;
DROP POLICY IF EXISTS "Users can manage own likes" ON public.item_likes;
DROP POLICY IF EXISTS "Users can view own reports" ON public.reports;
DROP POLICY IF EXISTS "Users can create reports" ON public.reports;

-- RLS Policies for profiles
CREATE POLICY "Users can view all profiles" ON public.profiles
    FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- RLS Policies for items
CREATE POLICY "Anyone can view active items" ON public.items
    FOR SELECT USING (status = 'active' OR user_id = auth.uid());

CREATE POLICY "Users can insert own items" ON public.items
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own items" ON public.items
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own items" ON public.items
    FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for swaps
CREATE POLICY "Users can view their swaps" ON public.swaps
    FOR SELECT USING (auth.uid() = requester_id OR auth.uid() = owner_id);

CREATE POLICY "Users can create swaps" ON public.swaps
    FOR INSERT WITH CHECK (auth.uid() = requester_id);

CREATE POLICY "Users can update their swaps" ON public.swaps
    FOR UPDATE USING (auth.uid() = requester_id OR auth.uid() = owner_id);

-- RLS Policies for point_transactions
CREATE POLICY "Users can view own transactions" ON public.point_transactions
    FOR SELECT USING (auth.uid() = user_id);

-- RLS Policies for item_likes
CREATE POLICY "Users can view all likes" ON public.item_likes
    FOR SELECT USING (true);

CREATE POLICY "Users can manage own likes" ON public.item_likes
    FOR ALL USING (auth.uid() = user_id);

-- RLS Policies for reports
CREATE POLICY "Users can view own reports" ON public.reports
    FOR SELECT USING (auth.uid() = reporter_id);

CREATE POLICY "Users can create reports" ON public.reports
    FOR INSERT WITH CHECK (auth.uid() = reporter_id);

-- RLS Policies for storage_bucket
CREATE POLICY "Users can view all storage bucket items" ON public.storage_bucket
    FOR SELECT USING (true);

CREATE POLICY "Users can insert own storage bucket items" ON public.storage_bucket
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own storage bucket items" ON public.storage_bucket
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own storage bucket items" ON public.storage_bucket
    FOR DELETE USING (auth.uid() = user_id);

-- Functions and Triggers
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, avatar_url)
    VALUES (new.id, new.email, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update item view count
CREATE OR REPLACE FUNCTION increment_item_views(item_uuid UUID)
RETURNS void AS $$
BEGIN
    UPDATE public.items
    SET views_count = views_count + 1
    WHERE id = item_uuid;
END;
$$ LANGUAGE plpgsql;

-- Function to update storage bucket item view count
CREATE OR REPLACE FUNCTION increment_storage_bucket_views(item_uuid UUID)
RETURNS void AS $$
BEGIN
    UPDATE public.storage_bucket
    SET views_count = views_count + 1
    WHERE id = item_uuid;
END;
$$ LANGUAGE plpgsql;

-- Function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers to update timestamps
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_items_updated_at BEFORE UPDATE ON public.items
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_swaps_updated_at BEFORE UPDATE ON public.swaps
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_storage_bucket_updated_at BEFORE UPDATE ON public.storage_bucket
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
