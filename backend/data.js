const fs = require('fs');
const csv = require('csv-parser');

// Helper to convert "yes"/"no" to 1/0
const yesNo = (value) => (value === 'yes' ? 1 : 0);

// Helper to convert furnishing status to a number
const furnishMap = (value) => {
    if (value === 'furnished') return 2;
    if (value === 'semi-furnished') return 1;
    return 0; // unfurnished
};

const loadData = () => {
  return new Promise((resolve, reject) => {
    const data = [];
    console.log("📂 Loading extended dataset...");

    fs.createReadStream('Housing.csv')
      .pipe(csv())
      .on('data', (row) => {
        // Only push if all fields exist
        if (row.area && row.price) {
            data.push({
              price: Number(row.price),
              area: Number(row.area),
              bedrooms: Number(row.bedrooms),
              // New Factors
              mainroad: yesNo(row.mainroad),
              guestroom: yesNo(row.guestroom),
              basement: yesNo(row.basement),
              hotwater: yesNo(row.hotwaterheating),
              parking: Number(row.parking),
              furnishing: furnishMap(row.furnishingstatus)
            });
        }
      })
      .on('end', () => {
        console.log(`✅ Loaded ${data.length} rows with new factors.`);
        resolve(data);
      })
      .on('error', (err) => reject(err));
  });
};

module.exports = { loadData };