const path = require('path');
const { writeReport } = require('./report-lib');

const REPORT_DIR = path.join(__dirname, '..', 'report');
const IMG_DIR = path.join(REPORT_DIR, 'screenshots-exp5');

(async () => {
  const specs = [
    require('./reports/content5'),
    require('./reports/content6'),
    require('./reports/content7'),
    require('./reports/content8')
  ];
  for (const spec of specs) {
    await writeReport(spec, REPORT_DIR, IMG_DIR);
  }
})().catch(e => { console.error(e); process.exit(1); });
