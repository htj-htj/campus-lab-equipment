// 实验五核心业务闭环截图与验证脚本（Playwright）
// 运行：$env:NODE_PATH="D:\javaee lab3\node_modules"; node tools\capture-exp5.js
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const BASE = process.env.APP_BASE || 'http://172.20.10.6:8082/campus-lab-equipment';
const OUT = path.join(__dirname, '..', 'report', 'screenshots-exp5');

function shot(page, name, fullPage = true) {
  return page.screenshot({ path: path.join(OUT, name), fullPage });
}

async function login(page, username, password) {
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.fill('input[name="username"]', username);
  await page.fill('input[name="password"]', password);
  await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle' }), page.click('button[type="submit"]')]);
}

(async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();

  // 0. 未登录访问受保护页面应跳转登录
  await page.goto(`${BASE}/equipment`, { waitUntil: 'networkidle' });
  console.log('UNAUTH_URL=' + page.url());
  await shot(page, '01-login.png');

  // 1. 学生登录
  await login(page, 'student', '123456');
  console.log('AFTER_LOGIN_URL=' + page.url());
  await shot(page, '02-equipment-list.png');

  // 2. 借用表单
  await page.goto(`${BASE}/borrow?action=form&equipmentId=1`, { waitUntil: 'networkidle' });
  await shot(page, '03-borrow-form.png');

  // 3. 规则拦截：借用日期早于今天（绕过前端 min 校验，验证服务端规则）
  await page.fill('input[name="borrowDate"]', '2026-11-20');
  await page.fill('input[name="dueDate"]', '2026-11-25');
  await page.$eval('form', f => f.submit());
  await page.waitForLoadState('networkidle');
  const ruleText = await page.locator('.error-msg').innerText().catch(() => '');
  console.log('RULE_ERROR=' + ruleText.replace(/\s+/g, ' '));
  await shot(page, '04-rule-date-error.png');

  // 4. 合法借用：今天借，明天还
  await page.fill('input[name="borrowDate"]', '2026-11-30');
  await page.fill('input[name="dueDate"]', '2026-12-01');
  await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle' }), page.click('button[type="submit"]')]);
  await shot(page, '05-borrow-success.png');

  // 5. 借出后设备列表：状态变为“已借出”，操作列变为“不可借”
  await page.goto(`${BASE}/equipment`, { waitUntil: 'networkidle' });
  await shot(page, '06-equipment-borrowed.png');
  const borrowedRow = await page.locator('tr', { hasText: '台式计算机' }).innerText().catch(() => '');
  console.log('BORROWED_ROW=' + borrowedRow.replace(/\s+/g, ' '));

  // 6. 我的借用记录（借用中）
  await page.goto(`${BASE}/borrow`, { waitUntil: 'networkidle' });
  await shot(page, '07-my-borrow-records.png');

  // 7. 归还
  await Promise.all([page.waitForNavigation({ waitUntil: 'networkidle' }), page.click('button.btn-sm-warn')]);
  await shot(page, '08-returned-records.png');

  // 8. 归还后设备恢复可借
  await page.goto(`${BASE}/equipment`, { waitUntil: 'networkidle' });
  await shot(page, '09-equipment-available-again.png');

  // 9. 健康检查端点
  const healthResp = await page.goto(`${BASE}/health`, { waitUntil: 'networkidle' });
  console.log('HEALTH_STATUS=' + healthResp.status());
  await shot(page, '10-health.png', false);

  // 10. 管理员视角：可见新增设备与全部借用记录
  const adminContext = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const adminPage = await adminContext.newPage();
  await login(adminPage, 'admin', 'admin123');
  await shot(adminPage, '11-admin-equipment-list.png');
  await adminPage.goto(`${BASE}/borrow`, { waitUntil: 'networkidle' });
  await shot(adminPage, '12-admin-all-records.png');

  await browser.close();
  console.log('DONE');
})().catch(e => { console.error(e); process.exit(1); });
