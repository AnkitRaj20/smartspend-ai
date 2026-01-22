const { pool } = require('../config/database');

async function forceFixRLS() {
  const client = await pool.connect();
  
  try {
    console.log('Checking recurring_expenses table...\n');
    
    // Check current RLS status
    const rlsStatus = await client.query(`
      SELECT tablename, rowsecurity 
      FROM pg_tables 
      WHERE tablename = 'recurring_expenses' AND schemaname = 'public'
    `);
    
    console.log('Current RLS status:', rlsStatus.rows[0]);
    
    // Check for any policies
    const policies = await client.query(`
      SELECT policyname, cmd, qual, with_check
      FROM pg_policies
      WHERE tablename = 'recurring_expenses' AND schemaname = 'public'
    `);
    
    console.log('\nPolicies found:', policies.rows.length);
    if (policies.rows.length > 0) {
      console.log(policies.rows);
    }
    
    // Force disable RLS
    console.log('\nForce disabling RLS...');
    await client.query('ALTER TABLE recurring_expenses FORCE ROW LEVEL SECURITY');
    await client.query('ALTER TABLE recurring_expenses DISABLE ROW LEVEL SECURITY');
    
    // Drop any existing policies
    console.log('Dropping any existing policies...');
    await client.query(`
      DO $$ 
      DECLARE 
        r RECORD;
      BEGIN
        FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'recurring_expenses' AND schemaname = 'public')
        LOOP
          EXECUTE 'DROP POLICY IF EXISTS ' || quote_ident(r.policyname) || ' ON recurring_expenses';
        END LOOP;
      END $$;
    `);
    
    // Verify final state
    const finalStatus = await client.query(`
      SELECT tablename, rowsecurity 
      FROM pg_tables 
      WHERE tablename = 'recurring_expenses' AND schemaname = 'public'
    `);
    
    console.log('\nFinal RLS status:', finalStatus.rows[0]);
    
    // Try a test insert
    console.log('\nTesting insert...');
    try {
      await client.query('BEGIN');
      const testResult = await client.query(`
        INSERT INTO recurring_expenses 
        (user_id, amount, description, frequency, next_due_date)
        VALUES 
        ('00000000-0000-0000-0000-000000000000', 100, 'TEST', 'monthly', CURRENT_DATE)
        RETURNING id
      `);
      console.log('✅ Test insert successful! ID:', testResult.rows[0].id);
      
      // Clean up test record
      await client.query(`DELETE FROM recurring_expenses WHERE id = $1`, [testResult.rows[0].id]);
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      console.log('❌ Test insert failed:', error.message);
    }
    
    console.log('\n✅ Done!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

forceFixRLS();
