const { pool } = require('../config/database');

async function disableRLS() {
  const client = await pool.connect();
  
  try {
    console.log('Disabling Row-Level Security on all tables...\n');
    
    const tables = [
      'users',
      'profiles', 
      'refresh_tokens',
      'categories',
      'bank_accounts',
      'expenses',
      'budget_limits',
      'recurring_expenses',
      'groups',
      'group_members',
      'group_expenses',
      'group_expense_splits',
      'group_settlements'
    ];
    
    for (const table of tables) {
      try {
        await client.query(`ALTER TABLE ${table} DISABLE ROW LEVEL SECURITY`);
        console.log(`✅ Disabled RLS on: ${table}`);
      } catch (error) {
        console.log(`⚠️  Could not disable RLS on ${table}: ${error.message}`);
      }
    }
    
    console.log('\nVerifying RLS status...\n');
    
    const result = await client.query(`
      SELECT tablename, rowsecurity 
      FROM pg_tables 
      WHERE schemaname = 'public' 
      ORDER BY tablename
    `);
    
    console.log('Table Name               | RLS Enabled');
    console.log('-------------------------|------------');
    result.rows.forEach(row => {
      console.log(`${row.tablename.padEnd(24)} | ${row.rowsecurity ? 'YES' : 'NO'}`);
    });
    
    console.log('\n✅ Done! All tables should now have RLS disabled.');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

disableRLS();
