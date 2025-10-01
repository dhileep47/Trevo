# Investment Portfolio Management App

A full-stack web application for managing investment portfolios with admin oversight and real-time price tracking. Built with Next.js 13+, TypeScript, Clerk Authentication, and Supabase.

## Features

- 🔐 Role-based authentication (Admin/User)
- 📊 Real-time portfolio tracking
- 💰 Live price updates
- 📈 P&L calculations
- 👥 Admin oversight and suggestions
- 📱 Responsive design
- 🎨 Modern UI with shadcn/ui

## Tech Stack

- **Frontend**: Next.js 13+, TypeScript, Tailwind CSS
- **Components**: shadcn/ui
- **Authentication**: Clerk
- **Database**: Supabase (PostgreSQL)
- **State Management**: TanStack Query
- **Live Data**: Alpha Vantage/Yahoo Finance API
- **Styling**: Tailwind CSS

## Prerequisites

- Node.js 16.8 or later
- npm or yarn
- Clerk account
- Supabase account
- Alpha Vantage or Yahoo Finance API key

## Getting Started

1. Clone the repository:

   ```bash
   git clone <repository-url>
   cd stock
   ```

2. Install dependencies:

   ```bash
   npm install
   # or
   yarn install
   ```

3. Copy the example environment file:

   ```bash
   cp .env.local.example .env.local
   ```

4. Update `.env.local` with your credentials:

   - Clerk keys
   - Supabase URL and keys
   - Stock API key

5. Start the development server:

   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   # or
   bun dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
stock/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── sign-in/
│   │   │   └── sign-up/
│   │   ├── (dashboard)/
│   │   │   ├── admin/
│   │   │   ├── portfolio/
│   │   │   └── dashboard/
│   │   ├── api/
│   │   └── layout.tsx
│   ├── components/
│   │   ├── cards/
│   │   ├── forms/
│   │   ├── nav/
│   │   └── ui/
│   ├── lib/
│   │   ├── auth.ts
│   │   ├── supabase.ts
│   │   └── utils.ts
│   └── types/
└── package.json
```

## Database Schema

The application uses Supabase with the following tables:

1. **portfolios**

   - id (uuid)
   - user_id (string)
   - created_at (timestamp)

2. **portfolio_items**

   - id (uuid)
   - portfolio_id (uuid)
   - symbol (string)
   - quantity (number)
   - purchase_price (number)
   - purchase_date (date)

3. **recommendations**

   - id (uuid)
   - symbol (string)
   - type (string)
   - description (text)
   - created_at (timestamp)

4. **suggestions**
   - id (uuid)
   - portfolio_item_id (uuid)
   - admin_id (string)
   - suggestion (text)
   - created_at (timestamp)

## API Routes

- `/api/portfolio` - Portfolio management
- `/api/recommendations` - Stock recommendations
- `/api/suggestions` - Portfolio suggestions
- `/api/stocks` - Stock price data

## Environment Variables

Required environment variables:

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=
NEXT_PUBLIC_CLERK_SIGN_UP_URL=
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=

# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Stock Price API
ALPHA_VANTAGE_API_KEY=
# or
YAHOO_FINANCE_API_KEY=
```

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.
