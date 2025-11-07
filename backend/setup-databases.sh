#!/bin/bash

# Budget Bucket Backend - Database Setup Script
# Run this script after PostgreSQL is installed and running

echo "Setting up Budget Bucket databases..."

# Check if PostgreSQL is running
if ! pg_isready -q; then
  echo "Error: PostgreSQL is not running. Please start PostgreSQL first."
  exit 1
fi

# Get database credentials
read -p "PostgreSQL username (default: postgres): " DB_USER
DB_USER=${DB_USER:-postgres}

read -sp "PostgreSQL password: " DB_PASSWORD
echo

# Create master database
echo "Creating master database (budget_master)..."
PGPASSWORD=$DB_PASSWORD psql -U $DB_USER -c "CREATE DATABASE budget_master;" 2>/dev/null || echo "Master database already exists"

# Create template database
echo "Creating template database (budget_user_template)..."
PGPASSWORD=$DB_PASSWORD psql -U $DB_USER -c "CREATE DATABASE budget_user_template;" 2>/dev/null || echo "Template database already exists"

# Mark template database as a template
echo "Marking budget_user_template as a template..."
PGPASSWORD=$DB_PASSWORD psql -U $DB_USER -c "UPDATE pg_database SET datistemplate = TRUE WHERE datname = 'budget_user_template';"

# Run master schema
echo "Running master schema..."
PGPASSWORD=$DB_PASSWORD psql -U $DB_USER -d budget_master -f src/sql/master_schema.sql

# Run template schema
echo "Running template schema..."
PGPASSWORD=$DB_PASSWORD psql -U $DB_USER -d budget_user_template -f src/sql/template_schema.sql

# Seed template database
echo "Seeding template database..."
PGPASSWORD=$DB_PASSWORD psql -U $DB_USER -d budget_user_template -f src/sql/seed_data.sql

echo ""
echo "Database setup complete!"
echo ""
echo "Next steps:"
echo "1. Copy .env.example to .env"
echo "2. Update .env with your configuration"
echo "3. Generate JWT secrets: node -e \"console.log(require('crypto').randomBytes(64).toString('hex'))\""
echo "4. Run 'npm run dev' to start the server"
echo ""
