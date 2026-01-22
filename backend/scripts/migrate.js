const fs = require('fs');
const path = require('path');
const { pool } = require('../config/database');

const migrationsDir = path.join(__dirname, '../migrations');

// Create migrations tracking table
const createMigrationsTable = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id SERIAL PRIMARY KEY,
      migration_name TEXT UNIQUE NOT NULL,
      executed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `;
  await pool.query(query);
};

// Get list of executed migrations
const getExecutedMigrations = async () => {
  const result = await pool.query('SELECT migration_name FROM schema_migrations ORDER BY id');
  return result.rows.map(row => row.migration_name);
};

// Run a single migration file
const runMigration = async (filename) => {
  const filePath = path.join(migrationsDir, filename);
  const sql = fs.readFileSync(filePath, 'utf8');
  
  console.log(`Running migration: ${filename}`);
  
  try {
    await pool.query('BEGIN');
    await pool.query(sql);
    await pool.query('INSERT INTO schema_migrations (migration_name) VALUES ($1)', [filename]);
    await pool.query('COMMIT');
    console.log(`✅ Migration ${filename} completed successfully`);
  } catch (error) {
    await pool.query('ROLLBACK');
    console.error(`❌ Migration ${filename} failed:`, error.message);
    throw error;
  }
};

// Main migration function
const migrate = async () => {
  try {
    console.log('Starting database migration...\n');
    
    // Create migrations tracking table
    await createMigrationsTable();
    
    // Get list of executed migrations
    const executedMigrations = await getExecutedMigrations();
    
    // Get all migration files
    const migrationFiles = fs.readdirSync(migrationsDir)
      .filter(file => file.endsWith('.sql'))
      .sort();
    
    // Run pending migrations
    const pendingMigrations = migrationFiles.filter(file => !executedMigrations.includes(file));
    
    if (pendingMigrations.length === 0) {
      console.log('✅ No pending migrations. Database is up to date.');
      return;
    }
    
    console.log(`Found ${pendingMigrations.length} pending migration(s):\n`);
    
    for (const migration of pendingMigrations) {
      await runMigration(migration);
    }
    
    console.log('\n✅ All migrations completed successfully!');
  } catch (error) {
    console.error('\n❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
};

// Run migrations if this file is executed directly
if (require.main === module) {
  migrate();
}

module.exports = { migrate };
