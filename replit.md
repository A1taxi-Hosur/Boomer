# Restaurant Management System

## Overview

This is a comprehensive full-stack restaurant management system built with a modern web architecture. The application provides functionality for managing orders, menus, tables, inventory, and reporting for restaurant operations. It features a React-based frontend with shadcn/ui components and an Express.js backend with PostgreSQL database integration using Drizzle ORM.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens
- **State Management**: React Query (@tanstack/react-query) for server state
- **Build Tool**: Vite for fast development and optimized builds

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Database Provider**: Neon serverless PostgreSQL
- **API Pattern**: RESTful API design
- **Session Management**: Built-in session handling with connect-pg-simple

### Database Architecture
- **ORM**: Drizzle ORM with TypeScript schema definitions
- **Migration Strategy**: Schema-first approach with push migrations
- **Schema Location**: Shared schema definitions in `/shared/schema.ts`

## Key Components

### Core Entities
1. **Users**: Staff authentication and role management (admin, manager, staff)
2. **Menu Management**: Categories and items with pricing, availability, and preparation times
3. **Table Management**: Table status tracking, QR codes, and capacity management
4. **Order Processing**: Complete order lifecycle from creation to completion
5. **Inventory Tracking**: Stock management with low-stock alerts
6. **Promotions**: Discount and promotion management system

### Pages and Features
- **Dashboard**: Real-time statistics, recent orders, and quick actions
- **Orders**: Order management with status tracking and kitchen operations
- **Menu**: Menu item and category management
- **Tables**: Table status and reservation management
- **Inventory**: Stock tracking and low-stock alerts
- **Reports**: Analytics and business intelligence

### UI Components
- Comprehensive component library using shadcn/ui
- Custom layout components (Sidebar, Header)
- Specialized components for order management and KOT (Kitchen Order Ticket) printing
- Responsive design with mobile support

## Data Flow

### Order Processing Flow
1. **Order Creation**: Staff creates orders through the order modal interface
2. **Kitchen Integration**: KOT generation and printing for kitchen staff
3. **Status Tracking**: Real-time order status updates from pending to served
4. **Table Management**: Automatic table status updates based on order states

### Menu Management Flow
1. **Category Setup**: Hierarchical menu organization
2. **Item Configuration**: Detailed item setup with pricing and availability
3. **Real-time Updates**: Live menu updates across all interfaces

### Inventory Flow
1. **Stock Tracking**: Current stock levels with unit management
2. **Automated Alerts**: Low stock notifications and reporting
3. **Cost Management**: Item cost tracking for profitability analysis

## External Dependencies

### Core Dependencies
- **Database**: @neondatabase/serverless for PostgreSQL connectivity
- **ORM**: drizzle-orm and drizzle-kit for database operations
- **UI Framework**: Extensive Radix UI component library
- **Form Handling**: React Hook Form with Zod validation
- **Date Management**: date-fns for date utilities
- **Styling**: class-variance-authority and clsx for component variants

### Development Dependencies
- **Build Tools**: Vite, esbuild for production builds
- **TypeScript**: Full TypeScript support across frontend and backend
- **Development Server**: Hot module replacement and error overlays

## Deployment Strategy

### Development Environment
- **Development Server**: Concurrent frontend (Vite) and backend (tsx) servers
- **Database**: Connected to Neon PostgreSQL instance
- **Hot Reload**: Full hot module replacement for rapid development

### Production Build
- **Frontend**: Vite build process generating optimized static assets
- **Backend**: esbuild compilation to ESM format
- **Database**: Production PostgreSQL with connection pooling
- **Deployment**: Configured for Replit autoscale deployment

### Environment Configuration
- **Database URL**: Environment-based PostgreSQL connection string
- **Build Scripts**: Separate development and production build pipelines
- **Asset Serving**: Static file serving in production mode

## Changelog

```
Changelog:
- June 18, 2025. Initial setup
```

## User Preferences

```
Preferred communication style: Simple, everyday language.
```