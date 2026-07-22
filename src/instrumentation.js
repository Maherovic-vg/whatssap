export async function register() {
  // Only run the database connection check on the Node.js runtime (server side)
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    require('dotenv').config();
    // Dynamically import the helper to avoid edge runtime issues
    const { checkDbConnection } = await import('./helpers/db');
    await checkDbConnection();
  }
}
