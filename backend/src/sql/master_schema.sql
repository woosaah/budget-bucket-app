-- Master Database Schema (budget_master)
-- This database stores user authentication and database access mappings

-- Create the database (run this separately as superuser)
-- CREATE DATABASE budget_master;

-- Connect to budget_master before running below:

-- Users table: stores all user authentication data
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255), -- NULL for OAuth users
  google_id VARCHAR(255) UNIQUE, -- NULL for local auth users
  display_name VARCHAR(255) NOT NULL,
  avatar_url TEXT,
  auth_provider VARCHAR(20) NOT NULL CHECK (auth_provider IN ('local', 'google')),
  database_name VARCHAR(100) NOT NULL, -- e.g., budget_user_1
  is_active BOOLEAN DEFAULT true,
  email_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP
);

-- User database access table: allows users to access multiple databases
CREATE TABLE IF NOT EXISTS user_database_access (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  database_name VARCHAR(100) NOT NULL,
  access_level VARCHAR(20) NOT NULL CHECK (access_level IN ('owner', 'admin', 'member')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, database_name)
);

-- User sessions table: stores refresh tokens
CREATE TABLE IF NOT EXISTS user_sessions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  refresh_token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ip_address VARCHAR(45), -- IPv4 or IPv6
  user_agent TEXT
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_google_id ON users(google_id);
CREATE INDEX IF NOT EXISTS idx_users_database_name ON users(database_name);
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_refresh_token ON user_sessions(refresh_token);
CREATE INDEX IF NOT EXISTS idx_user_sessions_expires_at ON user_sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_user_database_access_user_id ON user_database_access(user_id);
CREATE INDEX IF NOT EXISTS idx_user_database_access_database_name ON user_database_access(database_name);

-- Cleanup expired sessions (run periodically)
-- DELETE FROM user_sessions WHERE expires_at < NOW();
