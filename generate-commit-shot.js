// 生成 commit 记录截图（把 git log 渲染为终端风格后截图）
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const root = __dirname;
const outDir = path.join(root, 'report', 'screenshots');
fs.mkdirSync(outDir, { recursive: true });

const log = execFileSync('git', ['log', '--graph', '--decorate', '--pretty=format:%h  %ad  %s', '--date=format:%Y-%m-%d %H:%M'], { cwd: root, encoding: 'utf8' });
const branches = execFileSync('git', ['branch', '-vv'], { cwd: root, encoding: 'utf8' });
const files = execFileSync('git', ['log', '--stat', '--oneline', '-3'], { cwd: root, encoding: 'utf8' });

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1100, height: 640 }, deviceScaleFactor: 2 });
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>
    body{margin:0;background:#0b1020;font-family:Consolas,monospace;color:#d6e2f0;padding:22px 26px}
    .bar{height:34px;background:#1b2333;border-radius:8px 8px 0 0;display:flex;align-items:center;padding:0 14px;gap:8px}
    .dot{width:11px;height:11px;border-radius:50%}
    .r{background:#ff5f57}.y{background:#febc2e}.g{background:#28c840}
    .title{font-size:12px;color:#8b9bb4;margin-left:10px}
    pre{margin:0;background:#111827;border-radius:0 0 8px 8px;padding:16px 18px;font-size:13.5px;line-height:1.65;white-space:pre-wrap}
    .cmd{color:#7dd3fc}.hash{color:#fbbf24}.msg{color:#e5e7eb}.date{color:#9ca3af}
  </style></head><body>
    <div class="bar"><span class="dot r"></span><span class="dot y"></span><span class="dot g"></span>
      <span class="title">D:\\javaee lab4 — git</span></div>
    <pre><span class="cmd">$ git log --graph --oneline --decorate</span>
${esc(log)}

<span class="cmd">$ git branch -vv</span>
${esc(branches)}
<span class="cmd">$ git log --stat --oneline -3</span>
${esc(files)}</pre>
  </body></html>`);
  await page.screenshot({ path: path.join(outDir, '05-git-log.png'), fullPage: true });
  await browser.close();
  console.log('saved 05-git-log.png');
})().catch(e => { console.error(e); process.exit(1); });
