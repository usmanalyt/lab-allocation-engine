# Lab Allocation Engine (Lab-Slot)

A modern, full-stack web application designed for efficient management and allocation of laboratory slots and resources.

## 🚀 Tech Stack

### Frontend
- **Framework:** React 19 with TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **Animations:** Framer Motion
- **Data Visualization:** Recharts
- **Icons:** Lucide React
- **Routing:** React Router DOM

### Backend
- **Environment:** Node.js
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Authentication:** JWT (JSON Web Tokens) & bcrypt
- **Security:** Helmet, HPP, Express Rate Limit, CORS
- **Task Scheduling:** Node-cron

## 📦 Project Structure

This project is organized as a monorepo containing both the frontend and backend applications:

- `/frontend` - The React user interface
- `/backend` - The Express.js API server

## 🛠️ Getting Started

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL database

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up your environment variables:
   - Copy `.env.example` to `.env`
   - Update the `DATABASE_URL` with your PostgreSQL connection string
4. Set up the database:
   ```bash
   npx prisma generate
   npx prisma db push
   # Optional: seed the database
   npm run prisma seed
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## 🔒 Security Features

The backend is fortified with several security best practices:
- **Helmet:** Sets secure HTTP headers
- **Express Rate Limit:** Protects against brute-force attacks
- **HPP:** Protects against HTTP Parameter Pollution
- **CORS:** Restricts cross-origin requests securely
- **Zod:** Robust runtime schema validation

## 📜 License

This project is licensed under the ISC License.
