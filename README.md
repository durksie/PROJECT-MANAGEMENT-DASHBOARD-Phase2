# Project Management Dashboard

A modern, fully-featured enterprise project management and team collaboration platform built with React, Next.js, and Tailwind CSS. Manage projects, track team members, organize events, and foster team communication all in one intuitive dashboard.

## Overview

The Project Management Dashboard is a complete solution for teams to centralize project management, track progress, manage team collaboration, and communicate effectively. It combines project tracking, event management, community engagement, and real-time status updates in a responsive, user-friendly interface.

## Features

### 1. Home Dashboard
- Overview statistics (total projects, events, team members)
- Dynamic project completion rate calculation
- Project status distribution visualization with pie chart
- Bar chart showing project counts by status
- Real-time data reflecting all system projects
- Fully responsive statistics cards

### 2. Add Project
- Create new projects with comprehensive details:
  - Project title
  - Start date and due date
  - Detailed project description
  - Technology stack specification
  - Multi-select project members (select existing team members or type custom names)
- Form validation for all fields
- Automatic data persistence
- Success confirmation after project creation

### 3. Projects Management
- View all created projects with complete details
- Project status tracking: Planned, In Progress, Completed, On Hold
- Interactive status badges (click to update project status)
- Display team members assigned to each project
- Search functionality to find specific projects
- Project information includes:
  - Project title and description
  - Start and due dates
  - Technology stack
  - Assigned team members with avatars
  - Current status with color coding

### 4. Events Management
- View upcoming events associated with projects
- Create new events with:
  - Event title
  - Event date and time
  - Associated project selection
  - Event description
  - Expected attendees
- Event persistence and organization
- Easy event discovery and planning

### 5. Community Social Feed
A vibrant communication hub with two types of content:

**Posts**
- Quick text messages for team updates
- Like/engagement functionality
- Author information and timestamps
- Simple one-click posting

**Announcements**
- Rich announcements with titles
- Detailed descriptions
- File attachment support (drag-and-drop upload)
- Perfect for important company-wide messages

**Additional Features**
- Online team members sidebar showing active users
- Like counters for engagement tracking
- Timestamp on all posts
- Fully responsive feed layout
- Separate compose forms for posts vs announcements

## Tech Stack

### Frontend
- **React 19** - Modern UI library with hooks and server components
- **Next.js 16** - React framework with App Router, built-in optimization, and server components
- **TypeScript** - Type-safe JavaScript for improved code quality and developer experience
- **Tailwind CSS v4** - Utility-first CSS framework for rapid responsive design

### UI & Visualization
- **shadcn/ui** - Production-ready, accessible component library
  - Button, Card, Input, Dropdown Menu, Dialog components
  - Built on Radix UI and Tailwind CSS
- **Recharts** - Lightweight React charting library
  - Pie charts for status distribution
  - Bar charts for project counts
  - Responsive and customizable charts
- **Lucide React** - Comprehensive icon library for consistent iconography

### Data Management
- **JSON Files** - Static data storage for portability
  - `/public/data/projects.json` - Project information
  - `/public/data/events.json` - Event details
  - `/public/data/community.json` - Team member data
  - `/public/data/posts.json` - Community posts and announcements
- **localStorage** - Browser-based persistence for real-time data updates and offline access

### Development Tools
- **Node.js 16+** - JavaScript runtime
- **npm or yarn** - Package manager
- **TypeScript** - Type checking and IntelliSense

## Installation

### Prerequisites
- Node.js 16 or higher
- npm or yarn package manager
- Git (optional, for cloning)

### Setup Instructions
1. Clone or Download the Repository
git clone <repository-url>
cd project-management-dashboard


2. Install Dependencies

Using npm:

npm install


Or using yarn:

yarn install


This installs all required packages including React, Next.js, Tailwind CSS, and other dependencies.

3. Run the Development Server

Start the local development server with:

npm run dev


Or:

yarn dev