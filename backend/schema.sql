-- PolicyNest Database Schema
-- Run against the `policynest` database

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password TEXT NOT NULL,
  plain_password TEXT,
  phone VARCHAR(30),
  address TEXT,
  role VARCHAR(50) NOT NULL DEFAULT 'customer',
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS agents (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(30),
  password TEXT NOT NULL,
  plain_password TEXT,
  role VARCHAR(50) NOT NULL DEFAULT 'agent',
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS policies (
  id VARCHAR(100) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  premium VARCHAR(100) NOT NULL,
  coverage VARCHAR(100) NOT NULL,
  badge VARCHAR(100) DEFAULT 'NEW',
  badge_color TEXT DEFAULT 'bg-rose-950/80 text-rose-400 border-rose-800/50',
  image_url TEXT,
  features TEXT[] DEFAULT '{}',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS policy_applications (
  id SERIAL PRIMARY KEY,
  application_id VARCHAR(50) UNIQUE NOT NULL,
  customer_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  customer_name VARCHAR(150) NOT NULL,
  customer_email VARCHAR(255) NOT NULL,
  policy_id VARCHAR(100) NOT NULL,
  policy_title VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  premium VARCHAR(100) NOT NULL,
  coverage VARCHAR(100) NOT NULL,
  nominee_name VARCHAR(150) NOT NULL,
  nominee_relation VARCHAR(50) NOT NULL,
  tenure_years VARCHAR(20) NOT NULL DEFAULT '1',
  status VARCHAR(50) NOT NULL DEFAULT 'Pending Approval',
  claim_status VARCHAR(80) NOT NULL DEFAULT 'Active - Eligible for Claim',
  claim_amount VARCHAR(100),
  claim_reason TEXT,
  claimed_by_role VARCHAR(30),
  claimed_by_name VARCHAR(150),
  claimed_at TIMESTAMP,
  applied_date VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
