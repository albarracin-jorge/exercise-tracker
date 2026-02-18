# Exercise Tracker

A modern web application for tracking daily running/cycling exercises with detailed metrics and progress analytics.

## Features

- **User Authentication** — Simple email/password authentication with HTTP-only JWT cookies (no external libraries)
- **Exercise Logging** — Record daily workouts with:
  - Distance in kilometers
  - Time of day (morning, afternoon, evening)
  - Session duration (optional)
  - Location (optional)
- **Metrics Dashboard** — Three key metrics:
  - **Weekly Progress** — Bar chart showing km per day of the week
  - **Annual Progress** — Bar chart showing km per month
  - **Daily Average** — Statistics including average km/day and total recorded days
- **Type Safety** — Full TypeScript with Mongoose ODM for MongoDB
- **Modern UI** — shadcn components with custom OKLCH color palette
- **Server Actions** — Secure server-side form handling with Next.js

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Backend**: Node.js server actions with Mongoose ODM
- **Database**: MongoDB (Atlas or self-hosted)
- **Auth**: JWT with `jose`, bcrypt for passwords
- **UI**: shadcn/ui, Tailwind CSS, Recharts
- **Validation**: Zod + react-hook-form

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB connection string (MongoDB Atlas or local)

### Installation

```bash
git clone <repo>
cd exercise-tracker
npm install
```

### Environment Setup

Create `.env.local`:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/exercise-tracker
JWT_SECRET=your-long-random-secret-here
```

### Running the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. **Register** — Create a new account with email and password
2. **Log Exercise** — Click "New record" to log a workout
3. **View Metrics** — Dashboard displays weekly, annual progress and daily averages
4. **Manage Records** — Delete exercises from the log table

## License

MIT
