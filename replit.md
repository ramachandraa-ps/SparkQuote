# Overview

This is a full-stack quotation generator application built for "Sparks AI Solutions". The system allows users to create professional quotations for mobile and web development projects with automated budget allocation based on project type and complexity. The application features a modern React frontend with shadcn/ui components and an Express.js backend with PostgreSQL database integration.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **React 18** with TypeScript for type safety and modern development
- **Vite** as the build tool for fast development and optimized production builds
- **Wouter** for lightweight client-side routing
- **shadcn/ui** component library built on Radix UI primitives for consistent, accessible UI components
- **Tailwind CSS** for utility-first styling with CSS custom properties for theming
- **TanStack Query** for server state management, caching, and data fetching
- Component structure follows atomic design principles with reusable UI components

## Backend Architecture
- **Express.js** server with TypeScript for API development
- **RESTful API** design with clear resource-based endpoints
- In-memory storage with `MemStorage` class implementing the `IStorage` interface for development
- Structured error handling with proper HTTP status codes
- Request logging middleware for API monitoring

## Data Layer
- **Drizzle ORM** with PostgreSQL dialect for type-safe database operations
- **Zod schemas** for runtime validation of API requests and responses
- Database schema includes tables for users, company settings, and quotations
- Shared schema definitions between frontend and backend for type consistency

## Key Features
- **Dynamic Budget Allocation**: Intelligent budget breakdown based on project type (mobile/web/both) and budget range (low/medium/high)
- **Company Settings Management**: Configurable company information with persistent storage
- **Quotation Generation**: Form-based quotation creation with real-time preview
- **PDF Export**: Client-side PDF generation from quotation data
- **Responsive Design**: Mobile-first approach with adaptive layouts

## Authentication & Authorization
- Basic user authentication schema prepared but not fully implemented
- Session management structure in place for future implementation

## Development Workflow
- **TypeScript** configuration with strict mode enabled
- **ESM modules** throughout the codebase
- **Path aliases** for clean imports (@/ for client, @shared/ for shared types)
- **Hot module replacement** in development via Vite
- Environment-based configuration for database connections

# External Dependencies

## Database
- **PostgreSQL** database configured via `DATABASE_URL` environment variable
- **Neon Database** serverless driver for cloud database connectivity
- **Drizzle Kit** for database migrations and schema management

## UI Libraries
- **Radix UI** primitives for accessible component foundations
- **Lucide React** for consistent iconography
- **class-variance-authority** for variant-based component styling
- **Embla Carousel** for carousel functionality (if needed)

## Development Tools
- **esbuild** for production server bundling
- **tsx** for TypeScript execution in development
- **Replit integration** with development banner and cartographer plugin for enhanced development experience

## Styling & Theming
- **Tailwind CSS** with custom configuration
- **PostCSS** with autoprefixer for CSS processing
- Google Fonts integration (Inter, DM Sans, Fira Code, Geist Mono, Architects Daughter)

## State Management
- **TanStack React Query** for server state with custom query client configuration
- **React Hook Form** with Hookform Resolvers for form state management
- Local component state for UI interactions

The architecture prioritizes type safety, developer experience, and maintainable code structure while providing a scalable foundation for a quotation management system.