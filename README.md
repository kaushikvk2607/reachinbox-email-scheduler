# ReachInbox Email Scheduler

Production-grade email scheduler service with dashboard for scheduling and sending emails at scale using BullMQ and Redis.

**Made by Vikas Kaushik**

## Features

### Backend
- **Persistent Email Scheduling**: BullMQ-based job queue with Redis persistence
- **Rate Limiting**: Redis-backed hourly email limits per sender
- **Worker Concurrency**: Configurable parallel email processing
- **Email Delay**: Minimum delay between individual email sends
- **Restart Resilience**: Jobs persist across server restarts
- **SMTP Integration**: Ethereal Email for testing
- **PostgreSQL Database**: Persistent email tracking and status

### Frontend
- **Google OAuth Login**: Real authentication with Google
- **Email Composition**: CSV/TXT file upload for bulk recipients
- **Scheduled Emails View**: Real-time list of pending emails
- **Sent Emails View**: History of sent and failed emails
- **Auto-refresh**: Dashboard updates every 10 seconds
- **Responsive UI**: Tailwind CSS with clean design

## Tech Stack

### Backend
- TypeScript
- Express.js
- BullMQ (job queue)
- Redis (persistence & rate limiting)
- PostgreSQL (database)
- Nodemailer (SMTP)

### Frontend
- React.js
- TypeScript
- Tailwind CSS
- Vite
- React Router
- Google OAuth

## Prerequisites

- Node.js 18+
- Docker & Docker Compose (for Redis and PostgreSQL)
- Google Cloud Console account (for OAuth credentials)
- Ethereal Email account (for SMTP testing)

## Setup Instructions

### 1. Clone Repository

```bash
git clone <repository-url>
cd reachinbox-assignment
```

### 2. Setup Ethereal Email

1. Go to https://ethereal.email/
2. Click "Create Ethereal Account"
3. Note the SMTP credentials (user and password)

### 3. Setup Google OAuth

1. Go to https://console.cloud.google.com/
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized JavaScript origins: `http://localhost:3000`
6. Add authorized redirect URIs: `http://localhost:3000`
7. Note the Client ID

### 4. Start Infrastructure

```bash
docker-compose up -d
```

This starts Redis and PostgreSQL containers.

### 5. Backend Setup

```bash
cd backend
npm install
```

Create `.env` file:

```env
PORT=3001
NODE_ENV=development

DATABASE_URL=postgres://reachinbox:reachinbox123@localhost:5432/email_scheduler

REDIS_HOST=localhost
REDIS_PORT=6379

SMTP_HOST=smtp.ethereal.email
SMTP_PORT=587
SMTP_USER=<your-ethereal-user>
SMTP_PASS=<your-ethereal-password>

WORKER_CONCURRENCY=5
MIN_DELAY_BETWEEN_EMAILS=2000
MAX_EMAILS_PER_HOUR=200

FRONTEND_URL=http://localhost:3000
```

### 6. Frontend Setup

```bash
cd frontend
npm install
```

Create `.env` file:

```env
VITE_API_URL=http://localhost:3001/api
VITE_GOOGLE_CLIENT_ID=<your-google-client-id>
```

### 7. Running the Application

**Terminal 1 - Start Backend Server:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Start Worker:**
```bash
cd backend
npm run worker
```

**Terminal 3 - Start Frontend:**
```bash
cd frontend
npm run dev
```

Access the application at `http://localhost:3000`

## Architecture

### Scheduling System

The scheduler uses **BullMQ delayed jobs** for persistence:

1. **Email Submission**: API receives bulk email request with CSV file
2. **Database Insert**: Each email saved to PostgreSQL with status `scheduled`
3. **Job Creation**: BullMQ job created with calculated delay
4. **Persistence**: Jobs stored in Redis with full state
5. **Worker Processing**: Worker picks up jobs when delay expires
6. **Rate Limiting**: Redis counters track hourly limits per sender
7. **Status Update**: Database updated with `sent` or `failed` status

### Restart Resilience

**How it works:**
- BullMQ stores all job data in Redis
- Jobs have unique IDs linked to database records
- On restart, workers reconnect to Redis
- Pending jobs automatically resume processing
- Database tracks which emails have been sent (idempotency)

**What persists:**
- Scheduled job queue in Redis
- Email records in PostgreSQL
- Rate limit counters in Redis (with TTL)

### Rate Limiting Implementation

**Approach**: Redis-backed counters with hourly time windows

**Logic:**
1. Key format: `rate_limit:{sender}:{year}-{month}-{day}-{hour}`
2. On email send attempt:
   - Check current count for sender's hour
   - If under limit: increment counter, send email
   - If over limit: reschedule to next hour window
3. Counter expires after 1 hour (TTL)

**Concurrency Safety:**
- Redis INCR is atomic
- Multiple workers can safely check/increment
- No race conditions

### Concurrency & Delay

**Worker Concurrency**: Set via `WORKER_CONCURRENCY` (default: 5)
- BullMQ processes up to N jobs in parallel
- Each job execution is independent

**Delay Between Emails**: Set via `MIN_DELAY_BETWEEN_EMAILS` (default: 2000ms)
- Sleep added in worker before SMTP call
- Simulates provider throttling
- Applied per-job, not globally

**Hourly Rate Limit**: Set via `MAX_EMAILS_PER_HOUR` (default: 200)
- Applied per sender
- Enforced via Redis counters
- Jobs rescheduled if limit exceeded

### Behavior Under Load

**Scenario**: 1000 emails scheduled for same time

1. All jobs added to BullMQ queue
2. Worker processes N jobs concurrently (N = WORKER_CONCURRENCY)
3. Each job:
   - Checks rate limit
   - Waits MIN_DELAY_BETWEEN_EMAILS
   - Sends email or reschedules
4. If hourly limit reached, remaining jobs move to next hour
5. Order preserved as much as possible (FIFO within limits)

## API Endpoints

### POST /api/emails/schedule
Schedule single email

**Body:**
```json
{
  "recipient": "user@example.com",
  "subject": "Test Email",
  "body": "Email body",
  "scheduledAt": "2024-01-20T10:00:00Z",
  "sender": "sender@example.com"
}
```

### POST /api/emails/schedule/bulk
Schedule bulk emails from CSV

**Form Data:**
- `subject`: Email subject
- `body`: Email body
- `startTime`: Start time (ISO 8601)
- `delayBetweenEmails`: Delay in ms
- `sender`: Sender email
- `file`: CSV/TXT file with email addresses

### GET /api/emails/scheduled
Get all scheduled emails

### GET /api/emails/sent
Get all sent/failed emails

## Configuration

### Backend Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3001 |
| `DATABASE_URL` | PostgreSQL connection string | - |
| `REDIS_HOST` | Redis host | localhost |
| `REDIS_PORT` | Redis port | 6379 |
| `SMTP_HOST` | SMTP server | smtp.ethereal.email |
| `SMTP_PORT` | SMTP port | 587 |
| `SMTP_USER` | SMTP username | - |
| `SMTP_PASS` | SMTP password | - |
| `WORKER_CONCURRENCY` | Parallel job processing | 5 |
| `MIN_DELAY_BETWEEN_EMAILS` | Delay between emails (ms) | 2000 |
| `MAX_EMAILS_PER_HOUR` | Hourly rate limit | 200 |

### Frontend Environment Variables

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API URL |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth Client ID |

## Testing Restart Scenario

1. Schedule emails for future time (e.g., 5 minutes ahead)
2. Verify jobs in scheduled emails table
3. Stop backend server and worker (Ctrl+C)
4. Wait a moment
5. Restart server and worker
6. Emails still send at scheduled time
7. Check sent emails table for confirmation

## Viewing Sent Emails

All emails sent via Ethereal are captured at:
https://ethereal.email/messages

Login with your Ethereal credentials to view message content.

## Project Structure

```
reachinbox-assignment/
├── backend/
│   ├── src/
│   │   ├── config/         # Configuration
│   │   ├── controllers/    # API controllers
│   │   ├── db/            # Database setup
│   │   ├── queue/         # BullMQ setup
│   │   ├── routes/        # Express routes
│   │   ├── services/      # Business logic
│   │   ├── index.ts       # Server entry
│   │   └── worker.ts      # Worker process
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── context/       # Auth context
│   │   ├── pages/         # Page components
│   │   ├── services/      # API service
│   │   ├── types/         # TypeScript types
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── tailwind.config.js
├── docker-compose.yml
├── package.json
└── README.md
```

## Features Implemented

### Backend
- ✅ Email scheduling via BullMQ delayed jobs
- ✅ PostgreSQL database persistence
- ✅ Redis-backed rate limiting (hourly)
- ✅ Worker concurrency configuration
- ✅ Minimum delay between emails
- ✅ Restart resilience (no job loss)
- ✅ Idempotency (no duplicate sends)
- ✅ Ethereal Email SMTP integration
- ✅ Bulk email scheduling with CSV upload
- ✅ RESTful API endpoints

### Frontend
- ✅ Google OAuth login
- ✅ User info display (name, email, avatar)
- ✅ Logout functionality
- ✅ Compose email modal
- ✅ CSV file upload with email detection
- ✅ Scheduled emails table
- ✅ Sent emails table
- ✅ Loading states
- ✅ Empty states
- ✅ Auto-refresh every 10 seconds
- ✅ Responsive design with Tailwind CSS

## Notes

- No cron jobs used (BullMQ delayed jobs only)
- Rate limiting is per-sender, not global
- Jobs reschedule automatically when rate limited
- Database ensures no duplicate sends via job_id
- Worker can be scaled horizontally
- All configuration via environment variables

## Made by Vikas Kaushik

ReachInbox Email Scheduler Assignment
