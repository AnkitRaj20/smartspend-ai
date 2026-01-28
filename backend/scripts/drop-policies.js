const { pool } = require('../config/database');

async function dropAllPolicies() {
  const client = await pool.connect();
  
  try {
    console.log('Checking for active RLS policies...\n');
    
    // Get all policies
    const result = await client.query(`
      SELECT schemaname, tablename, policyname
      FROM pg_policies
      WHERE schemaname = 'public'
      ORDER BY tablename, policyname
    `);
    
    if (result.rows.length === 0) {
      console.log('✅ No RLS policies found.\n');
    } else {
      console.log(`Found ${result.rows.length} policies:\n`);
      
      for (const row of result.rows) {
        console.log(`Dropping policy: ${row.policyname} on ${row.tablename}`);
        try {
          await client.query(`DROP POLICY IF EXISTS "${row.policyname}" ON ${row.tablename}`);
          console.log(`  ✅ Dropped`);
        } catch (error) {
          console.log(`  ⚠️  Error: ${error.message}`);
        }
      }
    }
    
    // Verify no policies remain
    const verify = await client.query(`
      SELECT COUNT(*) as count
      FROM pg_policies
      WHERE schemaname = 'public'
    `);
    
    console.log(`\n✅ Done! Remaining policies: ${verify.rows[0].count}`);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

dropAllPolicies();
