import { initializeDatabase, testConnection } from '../lib/db';

async function main() {
  console.log('Testing database connection...');

  const isConnected = await testConnection();

  if (!isConnected) {
    console.error('❌ Failed to connect to database. Please check your configuration in .env file.');
    console.error('Make sure MySQL is running and the credentials are correct.');
    process.exit(1);
  }

  console.log('✅ Database connection successful!');
  console.log('Initializing database tables...');

  try {
    await initializeDatabase();
    console.log('✅ Database initialized successfully!');
    console.log('You can now start the application.');
  } catch (error) {
    console.error('❌ Failed to initialize database:', error);
    process.exit(1);
  }

  process.exit(0);
}

main();
