-- Reclaimo BioEnergy Pvt. Ltd. — Production MySQL 8.0 Schema
-- Compatible with Hostinger Cloud, AWS RDS MySQL, and DigitalOcean Managed MySQL

CREATE DATABASE IF NOT EXISTS reclaimo_bioenergy CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE reclaimo_bioenergy;

CREATE TABLE admin_users (
  id VARCHAR(32) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE kitchens (
  id VARCHAR(32) PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  owner_name VARCHAR(120) NOT NULL,
  location VARCHAR(255) NOT NULL,
  contact VARCHAR(40) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  gst VARCHAR(32),
  fssai VARCHAR(32),
  current_rate DECIMAL(8,2) DEFAULT 35.00,
  category VARCHAR(100) DEFAULT 'Partner Restaurant',
  status ENUM('Active','Pending','Suspended') DEFAULT 'Active',
  joined_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE partner_applications (
  id VARCHAR(32) PRIMARY KEY,
  restaurant_name VARCHAR(160) NOT NULL,
  owner_name VARCHAR(120) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  email VARCHAR(160),
  area VARCHAR(255) NOT NULL,
  monthly_volume VARCHAR(64),
  fssai_no VARCHAR(32),
  status ENUM('Pending','Approved','Rejected') DEFAULT 'Pending',
  reviewed_by VARCHAR(120),
  rejection_reason TEXT,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE pickups (
  id VARCHAR(32) PRIMARY KEY,
  kitchen_id VARCHAR(32),
  restaurant_name VARCHAR(160) NOT NULL,
  owner_name VARCHAR(120),
  mobile VARCHAR(40) NOT NULL,
  address VARCHAR(255) NOT NULL,
  pickup_date DATE NOT NULL,
  rate DECIMAL(8,2) DEFAULT 35.00,
  quantity DECIMAL(10,2) NOT NULL,
  status ENUM('Pending Approval','Scheduled','En Route','Testing','Completed','Rejected') DEFAULT 'Pending Approval',
  tracking_stage TINYINT DEFAULT 0,
  driver_name VARCHAR(120),
  tpc_reading VARCHAR(32),
  remarks TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE invoices (
  id VARCHAR(32) PRIMARY KEY,
  pickup_id VARCHAR(32) NOT NULL,
  kitchen_id VARCHAR(32) NOT NULL,
  restaurant_name VARCHAR(160) NOT NULL,
  invoice_date VARCHAR(32) NOT NULL,
  quantity DECIMAL(10,2) NOT NULL,
  rate DECIMAL(8,2) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  payment_status VARCHAR(64) DEFAULT 'Pending Payout',
  razorpay_ref VARCHAR(120),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE certificates (
  id VARCHAR(48) PRIMARY KEY,
  cert_type VARCHAR(120) NOT NULL,
  kitchen_id VARCHAR(32) NOT NULL,
  restaurant_name VARCHAR(160) NOT NULL,
  location VARCHAR(255) NOT NULL,
  period_label VARCHAR(80) NOT NULL,
  issue_date VARCHAR(32) NOT NULL,
  liters_diverted DECIMAL(10,2) NOT NULL,
  co2_saved_kg DECIMAL(10,2) NOT NULL,
  status VARCHAR(64) DEFAULT 'Verified & Active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE employees (
  id VARCHAR(32) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  role VARCHAR(80) NOT NULL,
  zone VARCHAR(120) NOT NULL,
  vehicle VARCHAR(64),
  phone VARCHAR(40),
  status VARCHAR(32) DEFAULT 'Active'
);

CREATE TABLE contact_queries (
  id VARCHAR(32) PRIMARY KEY,
  sender_from VARCHAR(160) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  subject VARCHAR(255),
  message TEXT NOT NULL,
  status VARCHAR(32) DEFAULT 'Open',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE sheet_sync_logs (
  id VARCHAR(40) PRIMARY KEY,
  sheet_name VARCHAR(80) NOT NULL,
  record_id VARCHAR(48) NOT NULL,
  sync_status VARCHAR(48) NOT NULL,
  details TEXT,
  payload_json JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE message_logs (
  id VARCHAR(40) PRIMARY KEY,
  channel VARCHAR(48) NOT NULL,
  recipient VARCHAR(160) NOT NULL,
  subject VARCHAR(255),
  message TEXT NOT NULL,
  delivery_status VARCHAR(48) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
