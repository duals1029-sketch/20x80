# Overview

"Project 20x80" is a Korean-language web application designed for intergenerational communication through emotion-based letter exchanges. The platform bridges the generational gap between seniors (55+, nicknamed "마루" meaning peak/summit) and youth (18-35, nicknamed "미루" meaning growing tree) through authentic letter writing, voice technology, and offline services. The application emphasizes cultural sensitivity and emotional connections while providing advanced features like content filtering, camera OCR, and text-to-speech capabilities.

# User Preferences

Preferred communication style: Simple, everyday language.
User preference: Korean language interface and content.
User interest: Logo integration and letter writing interface design.
User request: 8 advanced features needed - camera OCR, content filtering, TTS, voice selection, address system, letter paper selection, offline letter service, print service.
Copyright year updated to 2025, project description changed to "20대에서 80대가 만나".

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
- **letters table**: Handles letter exchanges with advanced features:
  - Basic fields: sender_id, receiver_id, topic_id, title, content, is_read
  - Enhanced features: stationery_type, voice_enabled, voice_type, has_photo, photo_path
  - Content moderation: is_offline, content_filtered flags for security and offline service support

## Frontend Architecture
- **Rendering**: Server-side rendering using EJS templates with Korean language support
- **Styling**: CSS with modern design patterns including gradients, backdrop filters, and responsive design
- **Layout**: Sticky header with gradient background and card-based content layout
- **Advanced Features**: 
  - Letter paper selection system with multiple design options (classic, spring, autumn, vintage)
  - Voice reading capabilities with age-appropriate voice selection (young/mature/elderly, male/female)
  - Camera integration for handwritten letter OCR conversion
  - Content filtering system for inappropriate content detection
  - Offline letter service interface for physical mail delivery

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