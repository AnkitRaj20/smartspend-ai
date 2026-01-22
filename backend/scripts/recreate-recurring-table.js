const { pool } = require('../config/database');

async function recreateTable() {
  const client = await pool.connect();
  
  try {
    console.log('Backing up existing data...\n');
    
    // Backup existing data
    const backup = await client.query('SELECT * FROM recurring_expenses');
    console.log(`Found ${backup.rows.length} existing records`);
    
    console.log('\nDropping and recreating table...');
    
    await client.query('BEGIN');
    
    // Drop table
    await client.query('DROP TABLE IF EXISTS recurring_expenses CASCADE');
    
    // Recreate table WITHOUT RLS
    await client.query(`
      CREATE TABLE recurring_expenses (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
        amount DECIMAL(12,2) NOT NULL,
        description TEXT,
        category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
        bank_account_id UUID REFERENCES bank_accounts(id) ON DELETE SET NULL,
        frequency TEXT NOT NULL CHECK (frequency IN ('daily', 'weekly', 'monthly', 'weekdays_5', 'weekdays_6')),
        type TEXT DEFAULT 'expense' CHECK (type IN ('expense', 'income')),
        next_due_date DATE NOT NULL DEFAULT CURRENT_DATE,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `);
    
    // Create indexes
    await client.query('CREATE INDEX idx_recurring_expenses_user_id ON recurring_expenses(user_id)');
    await client.query('CREATE INDEX idx_recurring_expenses_next_due_date ON recurring_expenses(next_due_date)');
    
    // Ensure RLS is disabled
    await client.query('ALTER TABLE recurring_expenses DISABLE ROW LEVEL SECURITY');
    
    // Restore data if any
    if (backup.rows.length > 0) {
      console.log(`\nRestoring ${backup.rows.length} records...`);
      for (const row of backup.rows) {
        await client.query(`
          INSERT INTO recurring_expenses 
          (id, user_id, amount, description, category_id, bank_account_id, frequency, type, next_due_date, is_active, created_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        `, [row.id, row.user_id, row.amount, row.description, row.category_id, row.bank_account_id, 
            row.frequency, row.type, row.next_due_date, row.is_active, row.created_at]);
      }
    }
    
    await client.query('COMMIT');
    
    // Verify
    const check = await client.query(`
      SELECT tablename, rowsecurity 
      FROM pg_tables 
      WHERE tablename = 'recurring_expenses'
    `);
    
    console.log('\n✅ Table recreated successfully!');
    console.log('RLS status:', check.rows[0]);
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error:', error.message);
    console.error(error.stack);
  } finally {
    client.release();
    await pool.end();
  }
}

recreateTable();
