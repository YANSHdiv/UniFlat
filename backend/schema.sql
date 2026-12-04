-- UniFlat Database Schema
-- Run this against your PostgreSQL database to create all tables.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  university_id VARCHAR(50) UNIQUE,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  gender VARCHAR(10) CHECK (gender IN ('male', 'female', 'other')) NOT NULL,
  bio TEXT DEFAULT '',
  avatar_url TEXT DEFAULT '',
  is_verified BOOLEAN DEFAULT FALSE,
  verification_token VARCHAR(255),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  description TEXT DEFAULT '',
  rent_price NUMERIC(10, 2) NOT NULL CHECK (rent_price >= 0),
  address TEXT DEFAULT '',
  gender_pref VARCHAR(10) CHECK (gender_pref IN ('male', 'female', 'any')) DEFAULT 'any',
  num_rooms INTEGER DEFAULT 1 CHECK (num_rooms >= 1),
  move_in_date DATE,
  listing_type VARCHAR(20) CHECK (listing_type IN ('flat', 'flatmate_request')) DEFAULT 'flat',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE listing_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  public_id VARCHAR(255) DEFAULT '',
  position INTEGER DEFAULT 0,
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE brokers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) DEFAULT '',
  email VARCHAR(255) DEFAULT '',
  area VARCHAR(200) DEFAULT '',
  rating NUMERIC(2, 1) DEFAULT 0
);

CREATE TABLE saved_listings (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  saved_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, listing_id)
);

-- Performance indexes
CREATE INDEX idx_listings_owner ON listings(owner_id);
CREATE INDEX idx_listings_active ON listings(is_active) WHERE is_active = TRUE;
CREATE INDEX idx_listings_type ON listings(listing_type);
CREATE INDEX idx_listings_gender_pref ON listings(gender_pref);
CREATE INDEX idx_listing_images_listing ON listing_images(listing_id);
CREATE INDEX idx_saved_listings_user ON saved_listings(user_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_verification_token ON users(verification_token) WHERE verification_token IS NOT NULL;
