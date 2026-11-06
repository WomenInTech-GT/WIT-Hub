# WIT-Hub Database

## Overview

This directory contains the PostgreSQL database schema and setup instructions for the WIT-Hub project.

The database is designed to organize and manage four main types of content:

- **Opportunities** – Internships, scholarships, jobs, and other opportunities.
- **Events** – Upcoming events, workshops, and networking activities.
- **Programs** – Mentorship programs, educational programs, and community initiatives.
- **Resources** – Learning materials, guides, and other useful resources.

The database uses PostgreSQL as its relational database management system.

## Tech Stack

- **Database:** PostgreSQL 17
- **Containerization:** Docker
- **Database name:** `withub`
- **Local port:** `5432`

## Project Structure

- `schema.sql`: Defines the database structure, including tables, columns, data types, and constraints.
- `README.md`: Documents database setup and usage instructions.

## Database Schema

The database currently contains four main tables:

| Table | Description |
|---|---|
| `opportunities` | Stores internship, job, scholarship, and other opportunity information. |
| `events` | Stores event information, including event details and schedules. |
| `programs` | Stores information about programs and initiatives. |
| `resources` | Stores educational resources and useful materials. |

### Design Decisions

The initial schema follows these design decisions:

- **ID:** Uses `TEXT` identifiers.
- **Tags:** Uses PostgreSQL array types to support multiple tags per record.
- **Eligibility:** Uses array types to support multiple eligibility requirements.
- **Search:** Supports searching across all relevant content fields.

These decisions aim to provide a flexible structure for managing different types of content.

## Setup Instructions

### Prerequisites

Make sure you have installed:

- Docker Desktop
- PostgreSQL 17 (through Docker)

### 1. Start PostgreSQL

If you already have the `wit-hub-db` Docker container, start it with:

```bash
docker start wit-hub-db
```

For a fresh local setup, you can create a new PostgreSQL container:

```bash
docker run --name wit-hub-db \
  -e POSTGRES_DB=withub \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=your_password \
  -p 5432:5432 \
  -v wit-hub-postgres-data:/var/lib/postgresql/data \
  -d postgres:17
```

Replace `your_password` with your own local database password.

### 2. Initialize the Database

From the project root directory, execute:

```bash
docker exec -i wit-hub-db \
  psql -U postgres -d withub \
  < backend/database/schema.sql
```

This executes the SQL statements in `schema.sql` and initializes the database structure.

### 3. Verify the Database

Connect to PostgreSQL:

```bash
docker exec -it wit-hub-db \
  psql -U postgres -d withub
```

List all tables:

```sql
\dt
```

Inspect a specific table:

```sql
\d opportunities
```

Exit PostgreSQL:

```sql
\q
```

## Database Maintenance

To check whether the PostgreSQL container is running:

```bash
docker ps
```

To stop the database:

```bash
docker stop wit-hub-db
```

To start it again:

```bash
docker start wit-hub-db
```

**Note:** Stopping a container does not delete its data. Avoid removing the container or its associated volume unless you intentionally want to reset the local database.

## Development Notes

- Update `schema.sql` whenever the database structure changes.
- Keep database credentials out of GitHub.
- Use environment variables for database connection settings.
- Coordinate schema changes with the frontend and other backend contributors.
- The local database is intended for development and testing. It is not a shared production database.

## Current Status

- [x] PostgreSQL 17 environment initialized locally using Docker.
- [x] Database `withub` created.
- [x] Initial database schema implemented.
- [x] Four main content tables defined.
- [ ] Sample data insertion and testing.
- [ ] Backend application integration.
- [ ] Shared database deployment.

