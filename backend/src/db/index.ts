import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export const query = async (text: string, params?: any[]) => {
  const result = await pool.query(text, params);
  return result;
};

export const initDatabase = async () => {
  await query(`
    CREATE TABLE IF NOT EXISTS emails (
      id SERIAL PRIMARY KEY,
      recipient VARCHAR(255) NOT NULL,
      subject VARCHAR(500) NOT NULL,
      body TEXT NOT NULL,
      scheduled_at TIMESTAMP NOT NULL,
      status VARCHAR(50) DEFAULT 'scheduled',
      sent_at TIMESTAMP,
      error_message TEXT,
      job_id VARCHAR(255) UNIQUE,
      sender VARCHAR(255),
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    )
  `);

  await query(`
    CREATE INDEX IF NOT EXISTS idx_emails_status ON emails(status)
  `);

  await query(`
    CREATE INDEX IF NOT EXISTS idx_emails_scheduled_at ON emails(scheduled_at)
  `);

  await query(`
    CREATE INDEX IF NOT EXISTS idx_emails_job_id ON emails(job_id)
  `);

  console.log('Database initialized');
};

export default pool;
