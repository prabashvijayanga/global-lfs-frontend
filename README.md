# Global Smart Lost and Found System - Web Interface

## Overview
This repository contains the frontend application for the Global Smart Lost and Found System. It is a fully responsive, modern single-page application (SPA) designed to help users report, search, and claim items globally. The interface provides a seamless user experience with real-time feedback, secure authentication flows, and dedicated administrative dashboards.

## Tech Stack
* React 18
* Vite
* Tailwind CSS
* Axios (for API communication)
* React Router DOM
* Lucide React (for UI icons)

## Core Features
* User registration and JWT-based secure login.
* Interactive global dashboard for browsing lost and found assets.
* Comprehensive item reporting forms with image upload support.
* Identity and proof verification interface for item claiming.
* Dedicated Admin Panel for system and inventory management.

## Prerequisites
* Node.js (v18 or higher)
* npm (Node Package Manager)

## Setup and Installation

1. Clone the repository:
```bash
git clone https://github.com/prabashvijayanga/global-lfs-frontend.git
cd global-lfs-frontend


2. Install the required dependencies:
```bash
npm install

3. Configure Environment (Optional):
The application connects to the backend API via http://localhost:8080/api by default. Ensure the backend server is running before executing API calls.

4. Start the development server:
```bash
npm run dev
