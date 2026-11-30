const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, BorderStyle, WidthType, ShadingType,
  VerticalAlign, ImageRun
} = require('docx');

// ====== 样式 ======
const FONT = { ascii: "Times New Roman", hAnsi: "Times New Roman", eastAsia: "SimSun" };
const FONT_TITLE = { ascii: "Times New Roman", hAnsi: "Times New Roman", eastAsia: "SimHei" };
const BORDER = { style: BorderStyle.SINGLE, size: 6, color: "000000" };
const BORDERS = { top: BORDER, bottom: BORDER, left: BORDER, right: BORDER };
const SHOT_DIR = path.join(__dirname, 'report', 'screenshots');

function T(text, opts = {}) {
  return new TextRun({ text, font: opts.font || FONT, size: opts.size || 21, bold: !!opts.bold, color: opts.color });
}
function P(text, opts = {}) {
  return new Paragraph({
    alignment: opts.align || AlignmentType.LEFT,
    spacing: { before: opts.before ?? 40, after: opts.after ?? 40, line: 280 },
    children: Array.isArray(text) ? text : [T(text, opts)]
  });
}
function Img(filename, w = 500) {
  const file = path.join(SHOT_DIR, filename);
  if (!fs.existsSync(file)) return P(`[缺少截图 ${filename}]`, { color: "C00000", align: AlignmentType.CENTER });
  const data = fs.readFileSync(file);
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 80, after: 80 },
    children: [new ImageRun({ type: 'png', data, transformation: { width: w, height: Math.round(w * 3 / 5) } })]
  });
}
function Code(lines) {
  return lines.map(line => new Paragraph({
    spacing: { before: 0, after: 0, line: 240 },
    shading: { fill: "F5F5F5", type: ShadingType.CLEAR },
    children: [new TextRun({ text: line || " ", font: { ascii: "Consolas", hAnsi: "Consolas", eastAsia: "SimSun" }, size: 16 })]
  }));
}

// 内容区内的简单表格
function gridCell(text, width, opts = {}) {
  return new TableCell({
    borders: BORDERS,
    width: { size: width, type: WidthType.DXA },
    verticalAlign: VerticalAlign.CENTER,
    shading: opts.header ? { fill: "DCE6F1", type: ShadingType.CLEAR } : undefined,
    margins: { top: 60, bottom: 60, left: 90, right: 90 },
    children: [new Paragraph({ alignment: opts.align || AlignmentType.LEFT, children: [T(text, { bold: !!opts.bold, size: opts.size || 18 })] })]
  });
}
function SimpleTable(headers, rows, widths) {
  const headerRow = new TableRow({ tableHeader: true, children: headers.map((h, i) => gridCell(h, widths[i], { bold: true, header: true, align: AlignmentType.CENTER })) });
  const bodyRows = rows.map(r => new TableRow({ children: r.map((c, i) => gridCell(c, widths[i])) }));
  return new Table({ width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths, rows: [headerRow, ...bodyRows] });
}

// ====== 顶部标题 ======
const children = [];
children.push(new Paragraph({
  alignment: AlignmentType.CENTER,
  spacing: { before: 0, after: 360 },
  children: [new TextRun({ text: "《JavaEE 8 程序设计》实验报告", font: FONT_TITLE, size: 36, bold: true })]
}));

const W1 = 1500, W2 = 3100, W3 = 1500, W4 = 2926;
const LABEL_W = 1500, CONTENT_W = 7526;

function Cell(content, width, opts = {}) {
  const paras = Array.isArray(content) ? content : [P(content, { align: opts.align || AlignmentType.CENTER, bold: !!opts.bold, size: opts.size || 21 })];
  return new TableCell({ borders: BORDERS, width: { size: width, type: WidthType.DXA }, margins: { top: 100, bottom: 100, left: 120, right: 120 }, verticalAlign: VerticalAlign.CENTER, children: paras });
}
function ContentCell(paras) {
  return new TableCell({ borders: BORDERS, width: { size: CONTENT_W, type: WidthType.DXA }, margins: { top: 120, bottom: 120, left: 200, right: 200 }, children: paras });
}
function LabelCell(text) {
  return new TableCell({ borders: BORDERS, width: { size: LABEL_W, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, margins: { top: 100, bottom: 100, left: 120, right: 120 }, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [T(text, { bold: true, size: 22 })] })] });
}

// ---------- 题目或任务 ----------
const taskParas = [
  P("实验四：AI 辅助编程入门与个人项目正式选题", { bold: true, size: 22 }),
  P("任务 1. 安装并登录 AI 编程助手，测试代码生成、报错解释、SQL 生成、JSP 片段生成能力"),
  P("任务 2. AI 辅助生成 JavaEE8 Servlet / DAO，检查并纠正 jakarta.*、Tomcat10+、Spring Boot 3 等冲突建议"),
  P("任务 3. 完成个人项目正式选题登记"),
  P("任务 4. 在 AI 辅助下完成核心实体的列表与新增功能初始 MVP，记录修改理由与冲突案例"),
  P("任务 5. 推送项目到 GitHub，产生不少于 3 次有意义的 commit"),
  P("任务 6. 形成“AI 生成—人工审查—运行验证—记录”的完整证据链"),
  P(""),
  P("技术基线：JavaEE 8（javax.servlet.*）+ Tomcat 9 + JDK 8 编译目标 + Maven + MySQL 8；未引入任何 Jakarta EE 9+ / Tomcat 10+ 组件。", { size: 18, color: "007A33" }),
];

// ---------- 解答及实验步骤 ----------
const stepParas = [];

// 一、AI 工具
stepParas.push(P("一、AI 工具与使用情况", { bold: true, size: 24 }));
stepParas.push(SimpleTable(
  ["项目", "内容"],
  [
    ["AI 工具名称", "Trae CN（Agent 模式）"],
    ["模型版本", "DeepSeek-V4.1-Flash"],
    ["测试能力", "代码生成（Servlet/DAO）、报错解释、SQL 生成、JSP 片段生成"],
    ["基线约束", "每次 Prompt 均声明 JavaEE8 + javax.* + Tomcat9 + MySQL8"],
    ["测试结论", "AI 能快速给出可运行的 CRUD 雏形和建表 SQL，但默认倾向 Jakarta EE / Spring Boot 3，必须逐行审查"],
  ],
  [1800, 5726]
));
stepParas.push(P(""));

// 二、AI 对话关键记录
stepParas.push(P("二、AI 对话关键记录", { bold: true, size: 24 }));
stepParas.push(SimpleTable(
  ["序号", "Prompt 摘要", "AI 输出", "我的修改", "修改理由"],
  [
    ["1", "生成设备列表 Servlet + JDBC DAO，用 javax.servlet.*、Tomcat9", "代码可运行，但 import 为 jakarta.servlet.*，并建议 Tomcat10 / Spring Boot 3", "全部改为 javax.servlet.*，依赖固定 javax.servlet-api 4.0.1", "jakarta.* 在 Tomcat9 下无法加载"],
    ["2", "生成拦截 /* 的 UTF-8 过滤器", "额外调用 response.setContentType(\"text/html\")", "删除该行，只保留 setCharacterEncoding", "静态 CSS 被当 text/html 返回，浏览器拒绝加载，页面丢样式"],
    ["3", "生成新增设备 Service", "status 直接取参数，SQL 字符串拼接", "status 默认 available；DAO 改 PreparedStatement；空串转 null", "满足 NOT NULL 约束、防止 SQL 注入"],
    ["4", "生成 JSTL 列表 JSP", "使用 jakarta.tags.core / JSTL 3.0", "改回 http://java.sun.com/jsp/jstl/core，使用 JSTL 1.2", "Tomcat9 不兼容 JSTL 3.0"],
  ],
  [700, 1500, 1700, 1900, 1726]
));
stepParas.push(P("至少 1 处修改/拒绝理由：记录 2 中，AI 生成的过滤器对 /* 统一设置 text/html，导致 /css/style.css 的响应 MIME 错误。首次运行时页面完全没有样式（可复现）；删除 setContentType 后 CSS 响应头恢复 text/css，页面样式正常。这说明 AI 代码语法正确也可能破坏静态资源，不能照单全收。"));
stepParas.push(P(""));

// 三、冲突记录表
stepParas.push(P("三、“AI 建议 vs JavaEE8 基线”冲突记录表", { bold: true, size: 24 }));
stepParas.push(SimpleTable(
  ["序号", "AI 建议内容", "冲突点", "我的处置", "验证结果"],
  [
    ["1", "jakarta.servlet.*、jakarta.servlet.annotation.WebServlet", "JavaEE8 要求 javax.servlet.*", "全部改回 javax，依赖 javax.servlet-api 4.0.1", "mvn package 成功，Tomcat9 运行正常"],
    ["2", "升级 Tomcat 10+ / Spring Boot 3", "课程固定 Tomcat9；Spring Boot 3 需 Java17+ 且为 Jakarta", "拒绝，保留 Servlet/JSP + WAR 部署", "WAR 在 Tomcat9 正常部署"],
    ["3", "过滤器统一 setContentType(\"text/html\")", "静态资源 MIME 被篡改", "删除 contentType 设置", "CSS 恢复 text/css，样式正常"],
    ["4", "JSTL 3.0 jakarta.tags.core", "Tomcat9 不兼容", "改用 JSTL 1.2 的 java.sun.com URI", "taglib 正常解析，列表渲染成功"],
  ],
  [700, 1700, 1700, 1900, 1526]
));
stepParas.push(P(""));

// 四、正式选题登记表
stepParas.push(P("四、正式选题登记表", { bold: true, size: 24 }));
stepParas.push(SimpleTable(
  ["项目", "内容"],
  [
    ["题目", "校园实验室设备借用系统"],
    ["一句话功能描述", "面向高校实验室，提供设备信息维护、借用申请与归还跟踪的 Web 管理系统"],
    ["业务实体", "设备 Equipment（核心）、实验室 Lab、用户 User、借用记录 BorrowRecord"],
    ["核心用例", "① 设备列表查询 ② 新增设备 ③ 提交借用申请 ④ 设备归还登记 ⑤ 借用记录查询"],
    ["技术栈", "JavaEE8（Servlet 4.0 / JSP 2.3 / JSTL 1.2，全部 javax.*）、Tomcat 9、JDK 8 编译目标、Maven、MySQL 8；持久层 JDBC，后续可替换为兼容 JavaEE8 的 MyBatis 3.5.x"],
    ["部署目标", "本阶段：本地 Tomcat 9 部署 WAR；后续：云服务器 Tomcat9 或 Docker tomcat:9-jdk8 镜像"],
  ],
  [1800, 5726]
));
stepParas.push(P(""));

// 五、MVP 截图与关键代码
stepParas.push(P("五、初始 MVP 功能截图与关键代码说明", { bold: true, size: 24 }));
stepParas.push(P("MVP 范围：核心实体 Equipment（设备）的列表查询与新增两个用例，采用 Entity → DAO → Service → Servlet → JSP 分层。"));
stepParas.push(P("① 设备列表（数据来自 MySQL）", { bold: true }));
stepParas.push(Img("01-equipment-list.png"));
stepParas.push(P("② 新增设备表单", { bold: true }));
stepParas.push(Img("02-equipment-form.png"));
stepParas.push(P("③ 填写新增数据", { bold: true }));
stepParas.push(Img("03-equipment-form-filled.png"));
stepParas.push(P("④ 新增成功后的列表（共 7 台，首行为新增的“热成像仪”）", { bold: true }));
stepParas.push(Img("04-equipment-list-after-add.png"));

stepParas.push(P("关键代码 1：DAO 使用 PreparedStatement 参数化并回填主键", { bold: true }));
stepParas.push(...Code([
  "ps = conn.prepareStatement(",
  "    \"INSERT INTO t_equipment (eq_name, model, lab_name, status, purchase_date, remark) \" +",
  "    \"VALUES (?, ?, ?, ?, ?, ?)\", Statement.RETURN_GENERATED_KEYS);",
  "ps.setString(1, e.getEqName());",
  "ps.setString(2, e.getModel());",
  "ps.setString(3, e.getLabName());",
  "ps.setString(4, e.getStatus());",
  "ps.setString(5, e.getPurchaseDate());",
  "ps.setString(6, e.getRemark());",
]));
stepParas.push(P("关键代码 2：Service 校验与默认值（人工修改点）", { bold: true }));
stepParas.push(...Code([
  "if (eqName == null || eqName.trim().isEmpty()) {",
  "    throw new BusinessException(\"设备名称不能为空\");",
  "}",
  "e.setStatus(\"available\");   // 不直接使用表单值，避免 NOT NULL 失败",
]));
stepParas.push(P("关键代码 3：Servlet 新增后 PRG 重定向，避免刷新重复提交", { bold: true }));
stepParas.push(...Code([
  "equipmentService.add(req.getParameter(\"eqName\"), req.getParameter(\"model\"),",
  "        req.getParameter(\"labName\"), req.getParameter(\"purchaseDate\"),",
  "        req.getParameter(\"remark\"));",
  "resp.sendRedirect(req.getContextPath() + \"/equipment\");",
]));
stepParas.push(P("关键代码 4：过滤器人工修正（删除 text/html 强制设置）", { bold: true }));
stepParas.push(...Code([
  "request.setCharacterEncoding(\"UTF-8\");",
  "// 只设置字符编码，不设置 contentType：",
  "// AI 初版对 /* 统一 setContentType(\"text/html\")，导致 CSS 被当 text/html 拒绝加载",
  "response.setCharacterEncoding(\"UTF-8\");",
  "chain.doFilter(request, response);",
]));
stepParas.push(P("JSP 层全部使用 JSTL/EL，无 Java 脚本片段；状态通过 c:choose 渲染为“可借用 / 已借出 / 维护中”徽章。"));
stepParas.push(P(""));

// 六、仓库与 commit
stepParas.push(P("六、GitHub 仓库与 commit 记录", { bold: true, size: 24 }));
stepParas.push(P("仓库地址：https://github.com/<你的GitHub用户名>/campus-lab-equipment-exp4（本地仓库已初始化，推送时替换为个人仓库地址）"));
stepParas.push(P("本地提交记录："));
stepParas.push(...Code([
  "1. chore: 初始化 JavaEE8 + Tomcat9 Maven 工程与技术基线",
  "2. feat: 实现设备实体与 JDBC 数据访问、业务层",
  "3. feat: 实现设备列表与新增的 Servlet/JSP 页面",
  "4. docs: 补充 AI 协作记录与实验四报告",
]));
stepParas.push(Img("05-git-log.png", 520));
stepParas.push(P(""));

// 七、下一阶段目标
stepParas.push(P("七、下一阶段 3 个具体开发目标（实验五）", { bold: true, size: 24 }));
stepParas.push(P("1. 用户与权限：实现登录/注销与 Session 权限控制，区分学生、教师、管理员三种角色，受保护页面统一拦截。"));
stepParas.push(P("2. 借用与归还业务闭环：实现借用申请、管理员审批、归还登记，使用 JDBC 事务保证“设备状态变更 + 借用记录写入”的原子性。"));
stepParas.push(P("3. 查询与工程化完善：设备按状态/实验室筛选与分页，补充 JUnit 单元测试与云服务器/Docker 部署文档。"));

// ---------- 代码文件 ----------
const codeFileParas = [
  P("src\\main\\java\\com\\campus\\lab\\", { bold: true }),
  P("  ├── entity\\   Equipment.java"),
  P("  ├── dao\\      EquipmentDao.java"),
  P("  ├── service\\  EquipmentService.java"),
  P("  ├── servlet\\  EquipmentServlet.java"),
  P("  ├── filter\\   EncodingFilter.java"),
  P("  └── util\\     DBUtil.java / BusinessException.java"),
  P("src\\main\\webapp\\", { bold: true }),
  P("  ├── WEB-INF\\web.xml"),
  P("  ├── WEB-INF\\jsp\\equipmentList.jsp / equipmentForm.jsp / error.jsp"),
  P("  └── css\\style.css"),
  P("src\\main\\resources\\db.properties"),
  P("sql\\campus_lab_exp4.sql"),
  P("report\\AI协作记录.md"),
];

// ---------- 总结 ----------
const summaryParas = [
  P("本次实验首次引入 AI 编程助手，最大的收获不是“AI 能写代码”，而是“AI 会写出与课程基线冲突的代码”。AI 在几秒内生成了完整的 Servlet、DAO、JSP 和建表 SQL，但默认使用了 jakarta.servlet.*、JSTL 3.0、Tomcat10+/Spring Boot 3 等新栈建议；若不加约束直接运行，在 Tomcat9 上必然失败。"),
  P("通过“Prompt 声明基线 → 逐行审查 import 与依赖 → 编译 → 部署 → 浏览器与数据库双向验证”的闭环，我纠正了 4 处基线冲突，并定位了一个隐蔽的静态资源 MIME 问题。这个过程让我认识到：AI 适合做重复性代码的“第一稿”，但技术选型、依赖边界和运行验证必须由人负责；把每次冲突和修改理由记录下来，比代码本身更有复习价值。"),
];

// ====== 大表格 ======
children.push(new Table({
  width: { size: 9026, type: WidthType.DXA },
  columnWidths: [W1, W2, W3, W4],
  rows: [
    new TableRow({ cantSplit: true, children: [Cell("姓名", W1, { bold: true }), Cell("_____________", W2), Cell("学号", W3, { bold: true }), Cell("_____________", W4)] }),
    new TableRow({ cantSplit: true, children: [Cell("课程名称", W1, { bold: true }), Cell("JavaEE 8 程序设计", W2), Cell("班级", W3, { bold: true }), Cell("24 软件 1 班", W4)] }),
    new TableRow({ cantSplit: true, children: [Cell("日期", W1, { bold: true }), Cell("2026 年 11 月 30 日", W2), Cell("得分", W3, { bold: true }), Cell("", W4)] }),
    new TableRow({ cantSplit: true, children: [LabelCell("题目或任务"), new TableCell({ borders: BORDERS, width: { size: W2 + W3 + W4, type: WidthType.DXA }, columnSpan: 3, margins: { top: 120, bottom: 120, left: 200, right: 200 }, children: taskParas })] }),
    new TableRow({ children: [new TableCell({ borders: BORDERS, width: { size: LABEL_W, type: WidthType.DXA }, verticalAlign: VerticalAlign.TOP, margins: { top: 100, bottom: 100, left: 120, right: 120 }, children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [T("解答及实验步骤", { bold: true, size: 22 })] })] }), ContentCell(stepParas)] }),
    new TableRow({ cantSplit: true, children: [LabelCell("附上代码文件"), ContentCell(codeFileParas)] }),
    new TableRow({ cantSplit: true, children: [LabelCell("总结"), ContentCell(summaryParas)] }),
  ]
}));

const doc = new Document({
  styles: { default: { document: { run: { font: FONT, size: 21 } } } },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } }, children }]
});

const outputPath = path.join(__dirname, "report", "实验四报告.docx");
Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync(outputPath, buffer);
  console.log("✓ Word 报告生成成功: " + outputPath + " (" + (buffer.length / 1024).toFixed(1) + " KB)");
}).catch(err => { console.error("生成失败:", err); process.exit(1); });
