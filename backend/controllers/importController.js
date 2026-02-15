const multer = require('multer');
const path = require('path');
const fs = require('fs');
const csv = require('csv-parse');
const { query, getClient } = require('../config/database');

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, '../uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        // Sanitize filename to prevent path traversal
        const sanitizedName = path.basename(file.originalname);
        const ext = path.extname(sanitizedName).toLowerCase();
        // Only allow .csv extension
        const safeExt = ext === '.csv' ? '.csv' : '.txt';
        cb(null, file.fieldname + '-' + uniqueSuffix + safeExt);
    },
});

const upload = multer({
    storage: storage,
    limits: { 
        fileSize: 5 * 1024 * 1024, // 5MB limit
        files: 1 // Only allow 1 file
    },
    fileFilter: (req, file, cb) => {
        const allowedMimes = ['text/csv', 'application/vnd.ms-excel'];
        const ext = path.extname(file.originalname).toLowerCase();
        
        if (allowedMimes.includes(file.mimetype) && ext === '.csv') {
            cb(null, true);
        } else {
            cb(new Error('Only CSV files are allowed'));
        }
    },
});

/**
 * Import expenses from CSV
 */
const importExpenses = async (req, res) => {
    const client = await getClient();

    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded',
            });
        }

        const userId = req.user.id;
        const filePath = req.file.path;
        const results = [];
        const errors = [];

        // Parse CSV file
        const parser = fs
            .createReadStream(filePath)
            .pipe(csv.parse({ columns: true, skip_empty_lines: true }));

        for await (const record of parser) {
            try {
                // Validate required fields
                if (!record.Date || !record.Amount) {
                    errors.push({
                        row: results.length + errors.length + 1,
                        error: 'Missing required fields (Date, Amount)',
                        data: record,
                    });
                    continue;
                }

                // Parse and validate date
                const expenseDate = new Date(record.Date);
                if (isNaN(expenseDate.getTime())) {
                    errors.push({
                        row: results.length + errors.length + 1,
                        error: 'Invalid date format',
                        data: record,
                    });
                    continue;
                }

                // Parse and validate amount
                const amount = parseFloat(record.Amount);
                if (isNaN(amount) || amount <= 0 || amount > 999999999) {
                    errors.push({
                        row: results.length + errors.length + 1,
                        error: 'Invalid amount',
                        data: record,
                    });
                    continue;
                }

                // Validate description length
                const description = record.Description ? record.Description.substring(0, 500) : '';

                // Find or create category
                let categoryId = null;
                if (record.Category) {
                    const sanitizedCategory = record.Category.substring(0, 50);
                    const categoryResult = await query(
                        'SELECT id FROM categories WHERE user_id = $1 AND name = $2',
                        [userId, sanitizedCategory]
                    );

                    if (categoryResult.rows.length > 0) {
                        categoryId = categoryResult.rows[0].id;
                    } else {
                        // Create new category
                        const newCategory = await query(
                            'INSERT INTO categories (user_id, name, icon, color) VALUES ($1, $2, $3, $4) RETURNING id',
                            [userId, sanitizedCategory, '📁', '#10b981']
                        );
                        categoryId = newCategory.rows[0].id;
                    }
                }

                // Find account
                let accountId = null;
                if (record.Account) {
                    const accountResult = await query(
                        'SELECT id FROM bank_accounts WHERE user_id = $1 AND name = $2',
                        [userId, record.Account]
                    );

                    if (accountResult.rows.length > 0) {
                        accountId = accountResult.rows[0].id;
                    }
                }

                // Insert expense
                await client.query('BEGIN');

                const expenseResult = await client.query(
                    `INSERT INTO expenses (user_id, amount, description, date, category_id, bank_account_id)
           VALUES ($1, $2, $3, $4, $5, $6)
           RETURNING id`,
                    [userId, amount, description, expenseDate, categoryId, accountId]
                );

                await client.query('COMMIT');

                results.push({
                    id: expenseResult.rows[0].id,
                    amount,
                    description,
                    date: expenseDate,
                });
            } catch (err) {
                await client.query('ROLLBACK');
                errors.push({
                    row: results.length + errors.length + 1,
                    error: err.message,
                    data: record,
                });
            }
        }

        // Delete uploaded file after processing
        try {
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        } catch (cleanupError) {
            console.error('Error cleaning up file:', cleanupError);
        }

        res.json({
            success: true,
            message: `Imported ${results.length} expenses`,
            imported: results.length,
            failed: errors.length,
            errors: errors.slice(0, 10), // Return first 10 errors
        });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error importing expenses:', error);

        // Clean up file if it exists
        try {
            if (req.file && fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }
        } catch (cleanupError) {
            console.error('Error cleaning up file:', cleanupError);
        }

        res.status(500).json({
            success: false,
            message: 'Failed to import expenses'
        });
    } finally {
        client.release();
    }
};

module.exports = {
    upload,
    importExpenses,
};
