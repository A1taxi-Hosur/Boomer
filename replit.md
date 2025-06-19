# Restaurant Management System

## Overview

This is a comprehensive full-stack restaurant and bar management system built with a modern web architecture. The application provides extensive functionality for managing all aspects of restaurant operations including orders, menus, tables, bar inventory, staff management, reservations, suppliers, loyalty programs, and comprehensive reporting. It features a React-based frontend with shadcn/ui components and an Express.js backend with PostgreSQL database integration using Drizzle ORM.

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
- **KOT Kitchen**: Kitchen Order Ticket management for kitchen staff
- **Kitchen Performance**: Real-time kitchen operations dashboard with staff performance tracking
- **Menu**: Menu item and category management
- **Tables**: Table status and capacity management
- **Reservations**: Guest booking and table reservation system
- **Restaurant Management**: Comprehensive table and order management integrating bar and kitchen operations
- **Bar Management**: Enhanced cocktail inventory with automatic alcohol variety deduction
- **Delivery Integration**: Online delivery platform management (Zomato, Swiggy)
- **Inventory**: General stock tracking and low-stock alerts
- **Staff Management**: Employee management, roles, schedules, and permissions
- **Suppliers**: Vendor management, orders, and supplier relationships
- **Reports**: Analytics and business intelligence
- **Promotions**: Discount and promotion management system
- **Loyalty Program**: Customer loyalty, rewards, and membership tiers
- **Notifications**: System alerts and notification management
- **Settings**: System configuration and restaurant settings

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
- June 18, 2025. Enhanced UI and added comprehensive restaurant/bar management features:
  * Improved sidebar with categorized navigation
  * Bar Management: drinks inventory, stock tracking
  * Staff Management: employee roles, schedules, permissions
  * Reservations: table booking and guest management
  * Suppliers: vendor management and ordering
  * Loyalty Program: customer rewards and membership tiers
  * Shift Management: staff scheduling and assignments
  * Feedback Management: customer reviews and response system
  * Enhanced UI with better visual hierarchy and user experience
- June 18, 2025. Added delivery integration and notifications:
  * Delivery Integration: Comprehensive Zomato/Swiggy order management
  * Platform-specific order tracking and status updates
  * Revenue analytics and platform performance metrics
  * API integration settings for automated order sync
  * Notifications Management: Real-time alerts and system notifications
  * Fixed order creation functionality - confirmed working with test orders
- June 18, 2025. Enhanced bar management with automatic cocktail inventory:
  * Comprehensive cocktail recipe management with ingredient mapping
  * Automatic alcohol variety deduction when cocktails are served
  * Real-time inventory availability checking for cocktail preparation
  * Ingredient-based stock tracking with detailed consumption analytics
  * Smart cocktail availability calculation based on current inventory levels
  * Customer billing tab for tables with comprehensive payment processing
- June 18, 2025. Created comprehensive restaurant management system:
  * Integrated table and order management for both bar and kitchen operations
  * Real-time table status tracking with customer management
  * Payment processing with multiple payment methods (cash, card, UPI, split)
  * Customer feedback collection system with ratings and comments
  * Bill generation and payment completion workflow
  * Order status management across kitchen and bar departments
- June 18, 2025. Implemented Real-Time Kitchen Performance Dashboard:
  * Live kitchen operations monitoring with order timing and status tracking
  * Staff performance metrics including efficiency ratings and completion times
  * Kitchen temperature and equipment status monitoring
  * Order analytics with peak hours and performance trends
  * Chef leaderboard and individual performance tracking
  * Quality metrics including order accuracy and customer satisfaction
  * Added sample data for bar sales analytics and stock movements
- June 18, 2025. Enhanced Restaurant Management with improved UI and complete bar menu integration:
  * Redesigned Restaurant Operations Center with gradient header and real-time stats
  * Added comprehensive control panel with view modes, filters, and auto-refresh
  * Integrated complete bar menu including all inventory items in order creation
  * Enhanced order modal with food and bar tabs for easy menu navigation
  * Improved table management with grid and list views
  * Added quick actions panel for manager efficiency
  * Real-time metrics dashboard with occupancy rates and revenue tracking
- June 18, 2025. Comprehensive scroll functionality improvements across all main pages:
  * Fixed scroll containers with proper overflow-y-auto handling across 15+ pages
  * Updated container structures for staff, reservations, suppliers, loyalty, shifts, feedback, notifications, delivery-integration pages
  * Resolved JSX parsing errors with missing closing div tags throughout the application
  * Ensured consistent scrollable interface across restaurant management, bar operations, and all administrative pages
  * Improved user experience with proper content scrolling in sidebar navigation layout
- June 18, 2025. Fixed critical user-reported issues:
  * KOT Kitchen page now displays sample data with proper order items and menu details
  * Dashboard layout improved - moved table status pane up and quick actions pane down
  * Order creation functionality fixed - resolved schema mismatch and API request handling
  * All three reported issues successfully resolved with working sample data display
- June 19, 2025. Enhanced Restaurant Management and Menu features:
  * Fixed Restaurant Management page View and Add Order buttons - now fully functional
  * Added 4 new orders with 13 detailed order items to KOT Kitchen page for comprehensive demonstration
  * Bar Menu now displays only alcohol items and cocktail ingredients, filtered from general inventory
  * Restaurant Management buttons now properly open order modals and table details
  * KOT Kitchen displays rich sample data with customer names, special notes, and item details
- June 19, 2025. Created comprehensive sample data for Reservations and KOT Kitchen:
  * Added reservations database table with complete schema integration
  * Created 10 diverse reservation records with various statuses and special requests
  * Enhanced KOT Kitchen with 5 additional orders featuring dietary restrictions and special preparation notes
  * Reservations data includes birthday celebrations, corporate dinners, food allergies, and family gatherings
  * KOT Kitchen now demonstrates Jain food, diabetic requirements, gluten-free needs, and delivery instructions
- June 19, 2025. Implemented Bar KOT system and Bartender Performance dashboard with gamification:
  * Created dedicated Bar KOT page filtering drink orders with interactive status updates
  * Built comprehensive Bartender Performance dashboard with gamification elements
  * Added achievement system with rarity levels (common, rare, epic, legendary)
  * Implemented challenge system with daily, weekly, and monthly goals
  * Created leaderboard functionality for daily and weekly performance tracking
  * Added XP system with levels, streaks, and progress tracking
  * Integrated rewards system with recognition perks and exclusive benefits
  * Bar KOT features real-time order tracking, priority system, and completion percentages
  * Reorganized sidebar navigation with dedicated "Performance" section positioned below Business tab for logical workflow
- June 19, 2025. Implemented comprehensive Kitchen Management system:
  * Created advanced kitchen operations center with recipe management and bulk cooking capabilities
  * Built inventory usage tracking with automatic stock deduction and usage analytics
  * Added bulk cooking batch management with real-time progress tracking and chef assignments
  * Implemented kitchen station monitoring with efficiency tracking and temperature control
  * Created recipe database with nutritional information, preparation steps, and ingredient requirements
  * Added inventory usage recording system with usage type categorization (cooking, prep, waste, garnish)
  * Built analytics dashboard for usage trends, station performance, and batch completion rates
  * Kitchen Management positioned in Restaurant section for operational workflow integration
- June 19, 2025. Added comprehensive sample data across key operational pages:
  * Bar KOT: Created 5 additional orders with 14 bar-specific items including cocktails, beer, and premium drinks
  * KOT Kitchen: Added 5 food orders with 14 detailed items featuring dietary requirements and preparation notes
  * Reservations: Enhanced with 15 additional reservations spanning multiple days with diverse requirements
  * Shifts Management: Created shifts table with 34 staff scheduling records across kitchen, bar, and service departments
  * Added API endpoints for shifts and reservations data to support frontend integration
  * Sample data includes vegan meals, spicy preferences, delivery instructions, family dinners, and special events
```

## User Preferences

```
Preferred communication style: Simple, everyday language.
```