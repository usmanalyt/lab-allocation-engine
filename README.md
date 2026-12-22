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

### Production Deployment

Configure these variables in the backend deployment environment before starting the server:

- `DATABASE_URL` — PostgreSQL connection string.
- `JWT_SECRET` — long, random signing key for authentication tokens.
- `ADMIN_USERNAME` and `ADMIN_PASSWORD` — both are required to enable administrator login. The server exits with a clear configuration error if either is missing or blank.
- `FRONTEND_URL` — deployed frontend origin allowed by the API's CORS policy.

Store values in the deployment platform's secret manager; do not commit production credentials. See `backend/.env.example` for the local configuration template.

## 🔒 Security Features

The backend is fortified with several security best practices:
- **Helmet:** Sets secure HTTP headers
- **Express Rate Limit:** Protects against brute-force attacks
- **HPP:** Protects against HTTP Parameter Pollution
- **CORS:** Restricts cross-origin requests securely
- **Zod:** Robust runtime schema validation

## 📜 License

This project is licensed under the ISC License.

<img width="1365" height="624" alt="Screenshot 2026-08-10 173129" src="https://github.com/user-attachments/assets/2cc40b9d-8886-4e08-9b2b-58c3ea44706e" />

<img width="1365" height="634" alt="Screenshot 2026-08-10 173254" src="https://github.com/user-attachments/assets/9393e2a0-c361-4830-861a-b4a329c1e7f2" />

<img width="1365" height="633" alt="Screenshot 2026-08-10 173529" src="https://github.com/user-attachments/assets/159f08b9-9629-48dc-a174-8e81fc809c63" />

<img width="1365" height="617" alt="Screenshot 2026-08-10 173747" src="https://github.com/user-attachments/assets/64552b33-6d10-4fa8-9658-ed45fe559d23" />

