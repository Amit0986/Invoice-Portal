const https = require('https');
const xlsx = require('xlsx');

// Cache for HSN/SAC data
let cachedData = null;
let cacheTimestamp = null;
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

/**
 * @desc Fetch HSN/SAC data from Excel URL and return as JSON
 * @route GET /api/hsn/get-hsn-list
 * @access Public (or Private if needed, but assuming public for now)
 */
const getHsnList = async (req, res) => {
    try {
        // Check if cached data is still valid
        if (cachedData && cacheTimestamp && (Date.now() - cacheTimestamp < CACHE_DURATION)) {
            return res.json(cachedData);
        }

        const url = 'https://tutorial.gst.gov.in/downloads/HSN_SAC.xlsx';

        https.get(url, (response) => {
            if (response.statusCode !== 200) {
                return res.status(500).json({ message: 'Failed to fetch Excel file' });
            }

            const chunks = [];
            response.on('data', (chunk) => {
                chunks.push(chunk);
            });

            response.on('end', () => {
                const buffer = Buffer.concat(chunks);
                const workbook = xlsx.read(buffer, { type: 'buffer' });

                // Assuming the first sheet is HSN and the second is SAC
                const hsnSheetName = workbook.SheetNames[0];
                const sacSheetName = workbook.SheetNames[1];

                const hsnWorksheet = workbook.Sheets[hsnSheetName];
                const sacWorksheet = workbook.Sheets[sacSheetName];

                const hsnJsonData = xlsx.utils.sheet_to_json(hsnWorksheet);
                const sacJsonData = xlsx.utils.sheet_to_json(sacWorksheet);

                // Process HSN data
                const hsnList = hsnJsonData.map(row => ({
                    serialNo: row['S.No'] || row['Serial No'] || row['Serial No.'] || '',
                    code: (row['HSN_CD'] || row['HSN/SAC Code'] || '').toString().trim(),
                    description: (row['HSN_Description'] || row['Description'] || '').toString().trim()
                })).filter(item => item.code && item.description); // Filter out empty entries

                // Process SAC data
                const sacList = sacJsonData.map(row => ({
                    serialNo: row['S.No'] || row['Serial No'] || row['Serial No.'] || '',
                    code: (row['SAC_CD'] || row['HSN/SAC Code'] || '').toString().trim(),
                    description: (row['SAC_Description'] || row['Description'] || '').toString().trim()
                })).filter(item => item.code && item.description); // Filter out empty entries

                cachedData = { hsn: hsnList, sac: sacList };
                cacheTimestamp = Date.now();

                res.json(cachedData);
            });
        }).on('error', (err) => {
            console.error('Error fetching Excel:', err);
            res.status(500).json({ message: 'Error fetching HSN/SAC data' });
        });
    } catch (error) {
        console.error('Server error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

module.exports = { getHsnList };
