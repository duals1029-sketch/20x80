# Overview

This is a web application called "Project 20x80" that appears to be designed for intergenerational communication through letters and topic-based discussions. The platform allows users to write and share letters on various topics, facilitating meaningful connections between different generations (likely referring to people in their 20s and 80s, hence the name). The application uses a simple web interface to display topics and enable letter exchanges between users.

# User Preferences

Preferred communication style: Simple, everyday language.
User preference: Korean language interface and content.
User interest: Logo integration and letter writing interface design.

# System Architecture

## Backend Architecture
- **Framework**: Express.js server with Node.js runtime
- **Template Engine**: EJS for server-side rendering of HTML pages
- **Database Layer**: SQLite3 database with direct SQL queries (no ORM)
- **Static Assets**: Public folder serving CSS and other static files
- **Error Handling**: Global error middleware for 500 errors and 404 handling

## Database Schema
- **users table**: Stores user accounts with username, hashed passwords, generation info, and timestamps
- **topics table**: Contains discussion topics with titles and descriptions, pre-populated with sample data
- **letters table**: Handles letter exchanges between users (partially implemented)

## Frontend Architecture
- **Rendering**: Server-side rendering using EJS templates
- **Styling**: CSS with modern design patterns including gradients, backdrop filters, and responsive design
- **Layout**: Sticky header with gradient background and card-based content layout

## Authentication Design
- Password hashing system planned (password_hash field in users table)
- Generation-based user categorization for intergenerational matching
- Session management not yet implemented

## Data Flow
- Main route queries topics from database and passes to EJS template
- Database initialization includes automatic sample data seeding
- Error boundaries for database connection and query failures

# External Dependencies

## Core Dependencies
- **express**: Web framework for Node.js (version ^5.1.0)
- **sqlite3**: Database engine for local data storage (version ^5.1.7)
- **ejs**: Template engine for server-side HTML rendering (version ^3.1.10)

## Database
- **SQLite**: File-based database stored as './project_20x80.db'
- No external database services required

## Infrastructure
- Designed for containerized deployment (binds to 0.0.0.0)
- No external APIs or third-party services currently integrated
- Self-contained application with local file storage