// 实验四功能截图脚本（Playwright，headless Chromium）
// 运行: $env:NODE_PATH="D:\javaee lab3\node_modules"; node capture-screenshots.js
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const BASE = 'http://localhost:8081/lab-equipment-exp4';
const OUT = path.join(__dirname, 'report', 'screenshots');

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on('console', m => console.log('[page]', m.text()));

  // 1. 列表页
  await page.goto(`${BASE}/equipment`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(OUT, '01-equipment-list.png'), fullPage: true });
  console.log('saved 01-equipment-list.png');

  // 2. 新增表单（空白）
  await page.goto(`${BASE}/equipment?action=add`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(OUT, '02-equipment-form.png'), fullPage: true });
  console.log('saved 02-equipment-form.png');

  // 3. 填写表单
  await page.fill('input[name="eqName"]', '热成像仪');
  await page.fill('input[name="model"]', 'FLIR E8-XT');
  await page.fill('input[name="labName"]', '硬件实验室C108');
  await page.fill('input[name="purchaseDate"]', '2024-06-01');
  await page.fill('textarea[name="remark"]', '实验四新增功能验证数据');
  await page.screenshot({ path: path.join(OUT, '03-equipment-form-filled.png'), fullPage: true });
  console.log('saved 03-equipment-form-filled.png');

  // 4. 提交后回到列表（用原生 form.submit() 避免 Playwright click 重试造成重复提交）
  await page.$eval('form', f => f.submit());
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: path.join(OUT, '04-equipment-list-after-add.png'), fullPage: true });
  console.log('saved 04-equipment-list-after-add.png');

  const hasNew = await page.locator('td', { hasText: '热成像仪' }).count();
  console.log('VERIFY_NEW_ROW=' + (hasNew > 0 ? 'PASS' : 'FAIL'));

  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
