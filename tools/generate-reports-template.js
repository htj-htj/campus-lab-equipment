/**
 * 按课程统一实验报告模板（姓名/学号 → 题目或任务 → 解答及实验步骤 → 附上代码文件）
 * 生成实验五至实验八的 Word 报告。
 *
 * 输入：tools/reports/content5.js ~ content8.js（统一的 blocks 结构）
 * 输出：report/实验五报告.docx ~ 实验八报告.docx
 */
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, BorderStyle, WidthType, ShadingType, VerticalAlign, ImageRun
} = require('docx');

const ROOT = path.resolve(__dirname, '..');
const SHOT_DIR = path.join(ROOT, 'report', 'screenshots-exp5');

const FONT = { ascii: 'Times New Roman', hAnsi: 'Times New Roman', eastAsia: 'SimSun' };
const FONT_TITLE = { ascii: 'Times New Roman', hAnsi: 'Times New Roman', eastAsia: 'SimHei' };
const FONT_MONO = { ascii: 'Consolas', hAnsi: 'Consolas', eastAsia: 'SimSun' };
const BORDER = { style: BorderStyle.SINGLE, size: 6, color: '000000' };
const BORDERS = { top: BORDER, bottom: BORDER, left: BORDER, right: BORDER };

const W1 = 1300, W2 = 3400, W3 = 1200, W4 = 3126;
const SPAN_W = W2 + W3 + W4;
const CELL_INNER = 7200; // 内容区可用宽度（扣除单元格内边距）

// ---------- 基础段落 ----------
function T(text, opts = {}) {
  return new TextRun({ text: text == null ? '' : String(text), font: opts.font || FONT, size: opts.size || 21, bold: !!opts.bold, italics: !!opts.italics, color: opts.color });
}
function P(text, opts = {}) {
  return new Paragraph({
    alignment: opts.align || AlignmentType.LEFT,
    spacing: { before: opts.before ?? 40, after: opts.after ?? 40, line: 280 },
    indent: opts.indent ? { left: opts.indent } : undefined,
    children: Array.isArray(text) ? text : [T(text, opts)]
  });
}
function H1(text) {
  return new Paragraph({
    spacing: { before: 240, after: 100, line: 300 },
    children: [new TextRun({ text, font: FONT_TITLE, size: 26, bold: true })]
  });
}
function H2(text) {
  return new Paragraph({
    spacing: { before: 160, after: 70, line: 300 },
    children: [new TextRun({ text, font: FONT_TITLE, size: 22, bold: true })]
  });
}
function H3(text) {
  return new Paragraph({
    spacing: { before: 120, after: 60, line: 300 },
    children: [new TextRun({ text, font: FONT_TITLE, size: 21, bold: true })]
  });
}
function Img(file, width, height) {
  const p = path.join(SHOT_DIR, file);
  if (!fs.existsSync(p)) return P('[缺少截图 ' + file + ']', { color: 'C00000', align: AlignmentType.CENTER });
  const w = width || 470;
  const h = height || Math.round(w * 3 / 5);
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 80, after: 80 },
    children: [new ImageRun({ type: 'png', data: fs.readFileSync(p), transformation: { width: w, height: h } })]
  });
}
function Code(lines) {
  return (lines || []).map(line => new Paragraph({
    spacing: { before: 0, after: 0, line: 240 },
    shading: { fill: 'F5F5F5', type: ShadingType.CLEAR },
    children: [new TextRun({ text: line || ' ', font: FONT_MONO, size: 15 })]
  }));
}

// ---------- 表格 ----------
function Cell(content, width, opts = {}) {
  const paras = Array.isArray(content) ? content : [P(content, { align: opts.align || AlignmentType.CENTER, bold: !!opts.bold, size: opts.size || 21 })];
  return new TableCell({
    borders: BORDERS,
    width: { size: width, type: WidthType.DXA },
    columnSpan: opts.columnSpan,
    verticalAlign: opts.valign || VerticalAlign.CENTER,
    margins: { top: 100, bottom: 100, left: 120, right: 120 },
    children: paras
  });
}
function LabelCell(text) {
  return new TableCell({
    borders: BORDERS,
    width: { size: W1, type: WidthType.DXA },
    verticalAlign: VerticalAlign.CENTER,
    margins: { top: 100, bottom: 100, left: 80, right: 80 },
    children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [T(text, { bold: true, size: 21 })] })]
  });
}
function ContentCell(paras) {
  return new TableCell({
    borders: BORDERS,
    width: { size: SPAN_W, type: WidthType.DXA },
    columnSpan: 3,
    verticalAlign: VerticalAlign.TOP,
    margins: { top: 140, bottom: 140, left: 140, right: 140 },
    children: paras.length ? paras : [P('')]
  });
}
function gridCell(text, width, opts = {}) {
  return new TableCell({
    borders: BORDERS,
    width: { size: width, type: WidthType.DXA },
    verticalAlign: VerticalAlign.CENTER,
    shading: opts.header ? { fill: 'DCE6F1', type: ShadingType.CLEAR } : undefined,
    margins: { top: 60, bottom: 60, left: 80, right: 80 },
    children: [new Paragraph({
      alignment: opts.align || AlignmentType.LEFT,
      spacing: { before: 20, after: 20, line: 250 },
      children: [T(text == null ? '' : text, { bold: !!opts.bold, size: opts.size || 16 })]
    })]
  });
}
function computeWidths(header, widths) {
  const n = header.length;
  const target = CELL_INNER;
  let raw;
  if (widths && widths.length === n) raw = widths.slice();
  else {
    const presets = {
      1: [7200],
      2: [1800, 5400],
      3: [1400, 2600, 3200],
      4: [700, 2500, 2200, 1800],
      5: [500, 1600, 2000, 1600, 1500],
      6: [500, 1300, 2400, 1600, 900, 500]
    };
    raw = presets[n] || Array(n).fill(1000);
  }
  const sum = raw.reduce((a, b) => a + b, 0) || 1;
  return raw.map(w => Math.round(w * target / sum));
}
function InnerTable(header, rows, widths) {
  const w = computeWidths(header, widths);
  const headerRow = new TableRow({
    tableHeader: true, cantSplit: true,
    children: header.map((h, i) => gridCell(h, w[i], { bold: true, header: true, align: AlignmentType.CENTER }))
  });
  const body = rows.map(r => new TableRow({
    cantSplit: true,
    children: r.map((c, i) => gridCell(c, w[i], { align: AlignmentType.LEFT }))
  }));
  return new Table({ width: { size: w.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: w, rows: [headerRow, ...body] });
}

// ---------- blocks → 段落 ----------
function renderBlocks(blocks) {
  const out = [];
  for (const b of blocks) {
    if (!b) continue;
    switch (b.type) {
      case 'h1': out.push(H1(b.text)); break;
      case 'h2': out.push(H2(b.text)); break;
      case 'h3': out.push(H3(b.text)); break;
      case 'p': out.push(P(b.text)); break;
      case 'quote': out.push(P(b.text, { italics: true, color: '555555', indent: 240 })); break;
      case 'ul': (b.items || []).forEach(it => out.push(P('• ' + it, { indent: 240 }))); break;
      case 'ol': (b.items || []).forEach((it, i) => out.push(P((i + 1) + '. ' + it, { indent: 240 }))); break;
      case 'code': out.push(...Code(b.lines)); break;
      case 'table': out.push(InnerTable(b.header, b.rows, b.widths)); break;
      case 'img': out.push(Img(b.file, b.width, b.height)); break;
      case 'pagebreak': break; // 单元格内不支持分页符，忽略
      default: if (b.text) out.push(P(b.text));
    }
  }
  return out;
}

// ---------- 每个实验的“题目或任务”与“附上代码文件” ----------
const TASKS = {
  '实验五报告': [
    '完成个人项目的一个核心业务闭环（登录 → 查看数据 → 新增/编辑 → 看到更新结果），并至少包含一条真实业务规则。',
    '对 AI 生成的代码执行正确性 / 安全性 / 可维护性三层审查，至少记录 2 处修改或拒绝。',
    '将 JavaEE8 项目部署到脱离 IDE 的可访问环境（Docker 容器或 Linux 云服务器直接部署）。',
    '部署后通过另一台电脑或手机访问，验证核心功能可用，记录访问 URL、端口、部署命令、数据库初始化方式。',
    '编写可复现的 DEPLOY.md（环境前提、构建、数据库初始化、启动、验证、常见问题）。',
    '记录 AI 在部署环节的一个有用建议和一个错误 / 不适用建议。'
  ],
  '实验六报告': [
    '与搭档交换 GitHub 仓库链接和 DEPLOY.md，阅读后预判可能卡住的 3 个点。',
    '在自己环境中从 git clone 开始，独立完成搭档项目的构建与部署（不登录搭档机器、不修改对方源码）。',
    '部署失败时先依据对方 DEPLOY.md 和报错日志自行排查，确实无法推进再向搭档提问并记录过程。',
    '以非开发者视角使用搭档应用完成一次完整业务流程，给出产品视角反馈。',
    '对搭档 DEPLOY.md 给出 1—5 分可复现性评分和至少 2 条具体改进建议；记录 AI 辅助排查是否适用于 JavaEE8/Tomcat9。'
  ],
  '实验七报告': [
    '确认双向部署：检查搭档是否成功部署你的项目，记录问题并共同解决，附截图 / issue / 签名证据。',
    '基于实验五、六经验，对自己项目做至少 2 项部署加固（配置外置、健康检查、一键启动、故障分支等）。',
    '整理最终项目部署工件清单（Dockerfile / 部署脚本、docker-compose.yml、DEPLOY.md、数据库脚本、配置模板），每项对应仓库实际路径。',
    '撰写 300—500 字部署决策说明：为什么选这种部署方式、适合 / 不适合什么场景、为什么坚持 JavaEE8 + Tomcat9。',
    '记录 AI 辅助加固的建议、与 Tomcat9/JavaEE8 的兼容性判断及至少 1 条判断依据。'
  ],
  '实验八报告': [
    '逐项确认最终 GitHub 仓库检查清单（README、DEPLOY.md、分层源码、数据库脚本、配对部署证据、commit 次数、无 jakarta.*）。',
    '准备项目演示：登录、核心功能、至少一个业务规则生效的界面截图（如课堂要求进行 3—5 分钟现场演示）。',
    '完成 500—800 字 AI 使用总结报告（最信任 / 最不信任的 AI 输出、个人流程、错误版本建议识别、给下一届的警告）。',
    '完成 300—500 字配对部署反思。',
    '提交仓库 URL（public 或已添加教师为 collaborator）与最终 commit 哈希，并给出课程总结。'
  ]
};
const CODEFILES = {
  '实验五报告': [
    'src\\main\\java\\com\\campus\\lab\\',
    '  ├── entity\\   User.java / Equipment.java / BorrowRecord.java',
    '  ├── dao\\      UserDao.java / EquipmentDao.java / BorrowDao.java',
    '  ├── service\\  AuthService.java / EquipmentService.java / BorrowService.java',
    '  ├── servlet\\  LoginServlet.java / LogoutServlet.java / EquipmentServlet.java / BorrowServlet.java / HealthServlet.java',
    '  ├── filter\\   EncodingFilter.java / AuthFilter.java',
    '  └── util\\     DBUtil.java / PasswordUtil.java / BusinessException.java',
    'src\\main\\webapp\\',
    '  ├── WEB-INF\\web.xml',
    '  ├── WEB-INF\\jsp\\login.jsp / equipmentList.jsp / borrowForm.jsp / borrowList.jsp / error.jsp',
    '  └── css\\style.css',
    'src\\main\\resources\\db.properties.example',
    'sql\\campus_lab_exp5.sql',
    'DEPLOY.md / Dockerfile / docker-compose.yml / deploy\\verify.ps1'
  ],
  '实验六报告': [
    '无（本实验不修改搭档仓库源码，只执行 clone / 构建 / 部署）',
    '',
    '演练对象：git clone "D:\\javaee 5-8" → .partner-rehearsal\\repo2',
    '关键命令与输出：report/evidence-exp6.txt',
    '部署上下文：/campus-lab-equipment-partner（由 WAR 文件名决定）'
  ],
  '实验七报告': [
    'DEPLOY.md                                  （新增 11 类故障分支与验证章节）',
    'docker-compose.yml / .env.example          （MySQL8 + 应用一键启动）',
    'Dockerfile                                 （tomcat:9.0-jdk11-temurin）',
    'deploy\\verify.ps1                          （健康检查 + 登录拦截 + 登录页 3 项自动检查）',
    'src\\main\\java\\com\\campus\\lab\\servlet\\HealthServlet.java   （新增 /health 端点）',
    'src\\main\\java\\com\\campus\\lab\\util\\DBUtil.java             （配置优先级外置）',
    'src\\main\\resources\\db.properties.example',
    'sql\\campus_lab_exp5.sql'
  ],
  '实验八报告': [
    'README.md / DEPLOY.md / Dockerfile / docker-compose.yml / .env.example',
    'deploy\\verify.ps1',
    'sql\\campus_lab_exp5.sql',
    'src\\main\\java\\com\\campus\\lab\\',
    '  ├── entity\\   User.java / Equipment.java / BorrowRecord.java',
    '  ├── dao\\      UserDao.java / EquipmentDao.java / BorrowDao.java',
    '  ├── service\\  AuthService.java / EquipmentService.java / BorrowService.java',
    '  ├── servlet\\  LoginServlet.java / LogoutServlet.java / EquipmentServlet.java / BorrowServlet.java / HealthServlet.java',
    '  ├── filter\\   EncodingFilter.java / AuthFilter.java',
    '  └── util\\     DBUtil.java / PasswordUtil.java / BusinessException.java',
    'src\\main\\webapp\\WEB-INF\\jsp\\  login.jsp / equipmentList.jsp / borrowForm.jsp / borrowList.jsp / error.jsp',
    'src\\main\\webapp\\css\\style.css',
    'src\\main\\resources\\db.properties.example',
    'report\\  实验五~八报告(.md/.docx) / screenshots-exp5 / evidence-exp*.txt'
  ]
};

function buildTaskParas(spec) {
  const ps = [];
  ps.push(P(spec.title, { bold: true, size: 22 }));
  ps.push(P(spec.subtitle, { size: 21 }));
  ps.push(P('选题：校园实验室设备借用系统（campus-lab-equipment）。', { bold: true, size: 20 }));
  ps.push(P('本实验任务：', { bold: true }));
  (TASKS[spec.file] || []).forEach((t, i) => ps.push(P('任务 ' + (i + 1) + '. ' + t, { indent: 200 })));
  ps.push(P('技术基线：JavaEE 8（javax.servlet.* / javax.servlet.jsp.* / javax.servlet.http.*）+ Tomcat 9 + JDK 8 或 11 + Maven 3.8+ + MySQL 8；禁止使用 Tomcat 10+、不得引入 jakarta.*、不得改造成 Jakarta EE 9+。', { color: '007A33', size: 19 }));
  return ps;
}

function buildDoc(spec) {
  const rows = [];
  rows.push(new TableRow({ cantSplit: true, children: [
    Cell('姓名', W1, { bold: true }), Cell('_____________', W2),
    Cell('学号', W3, { bold: true }), Cell('_____________', W4)] }));
  rows.push(new TableRow({ cantSplit: true, children: [
    Cell('课程名称', W1, { bold: true }), Cell('JavaEE 8 程序设计', W2),
    Cell('班级', W3, { bold: true }), Cell('24 软件 1 班', W4)] }));
  rows.push(new TableRow({ cantSplit: true, children: [
    Cell('日期', W1, { bold: true }), Cell('2026 年 11 月 30 日', W2),
    Cell('得分', W3, { bold: true }), Cell('', W4)] }));
  rows.push(new TableRow({ children: [LabelCell('题目或任务'), ContentCell(buildTaskParas(spec))] }));
  rows.push(new TableRow({ children: [LabelCell('解答及实验步骤'), ContentCell(renderBlocks(spec.blocks))] }));
  rows.push(new TableRow({ children: [LabelCell('附上代码文件'), ContentCell(Code(CODEFILES[spec.file] || ['无']))] }));

  return new Document({
    styles: { default: { document: { run: { font: FONT, size: 21 } } } },
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } },
      children: [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 0, after: 300 },
          children: [new TextRun({ text: '《JavaEE 8 程序设计》作业', font: FONT_TITLE, size: 36, bold: true })]
        }),
        new Table({ width: { size: 9026, type: WidthType.DXA }, columnWidths: [W1, W2, W3, W4], rows })
      ]
    }]
  });
}

(async () => {
  const specs = ['content5', 'content6', 'content7', 'content8'].map(n => require(path.join(__dirname, 'reports', n + '.js')));
  for (const spec of specs) {
    const buf = await Packer.toBuffer(buildDoc(spec));
    const out = path.join(ROOT, 'report', spec.file + '.docx');
    fs.writeFileSync(out, buf);
    console.log('WROTE ' + spec.file + '.docx (' + (buf.length / 1024).toFixed(1) + ' KB)');
  }
})().catch(err => { console.error(err); process.exit(1); });
