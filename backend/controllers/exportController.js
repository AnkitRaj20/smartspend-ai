const { query } = require('../config/database');
const { Parser } = require('json2csv');

/**
 * Export expenses to CSV
 */
const exportExpensesToCSV = async (req, res) => {
    try {
        const userId = req.user.id;
        const { date_from, date_to, category_id } = req.query;

        let whereConditions = ['e.user_id = $1'];
        let params = [userId];
        let paramIndex = 2;

        if (date_from) {
            whereConditions.push(`e.date >= $${paramIndex++}`);
            params.push(date_from);
        }

        if (date_to) {
            whereConditions.push(`e.date <= $${paramIndex++}`);
            params.push(date_to);
        }

        if (category_id) {
            whereConditions.push(`e.category_id = $${paramIndex++}`);
            params.push(category_id);
        }

        const result = await query(
            `SELECT 
        e.id, e.amount, e.description, e.date,
        c.name as category, ba.name as account
       FROM expenses e
       LEFT JOIN categories c ON e.category_id = c.id
       LEFT JOIN bank_accounts ba ON e.bank_account_id = ba.id
       WHERE ${whereConditions.join(' AND ')}
       ORDER BY e.date DESC`,
            params
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No expenses found for export',
            });
        }

        // Format data for CSV
        const csvData = result.rows.map((row) => ({
            Date: row.date ? new Date(row.date).toISOString().split('T')[0] : '',
            Amount: row.amount,
            Description: row.description || '',
            Category: row.category || 'Uncategorized',
            Account: row.account || 'Unknown',
        }));

        const parser = new Parser({
            fields: ['Date', 'Amount', 'Description', 'Category', 'Account'],
        });

        const csv = parser.parse(csvData);

        res.header('Content-Type', 'text/csv');
        res.header('Content-Disposition', 'attachment; filename=expenses_export.csv');
        res.send(csv);
    } catch (error) {
        console.error('Error exporting expenses:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to export expenses',
            error: error.message,
        });
    }
};

/**
 * Export categories to CSV
 */
const exportCategoriesToCSV = async (req, res) => {
    try {
        const userId = req.user.id;

        const result = await query(
            'SELECT name, icon, color, budget_limit FROM categories WHERE user_id = $1 ORDER BY name',
            [userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No categories found for export',
            });
        }

        const parser = new Parser({
            fields: ['name', 'icon', 'color', 'budget_limit'],
        });

        const csv = parser.parse(result.rows);

        res.header('Content-Type', 'text/csv');
        res.header('Content-Disposition', 'attachment; filename=categories_export.csv');
        res.send(csv);
    } catch (error) {
        console.error('Error exporting categories:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to export categories',
            error: error.message,
        });
    }
};

module.exports = {
    exportExpensesToCSV,
    exportCategoriesToCSV,
};
