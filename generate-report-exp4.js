const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, BorderStyle, WidthType, ShadingType,
  VerticalAlign, ImageRun
} = require('docx');

// ====== 基础样式 ======
const FONT = { ascii: "Times New Roman", hAnsi: "Times New Roman", eastAsia: "SimSun" };
const FONT_TITLE = { ascii: "Times New Roman", hAnsi: "Times New Roman", eastAsia: "SimHei" };
const BORDER = { style: BorderStyle.SINGLE, size: 6, color: "000000" };
const BORDERS = { top: BORDER, bottom: BORDER, left: BORDER, right: BORDER };
const SHOT_DIR = path.join(__dirname, 'report', 'screenshots');

// 外层四列表：姓名/学号、课程/班级两列标签+两列值
const W1 = 1300, W2 = 3400, W3 = 1200, W4 = 3126;   // 合计 9026
const SPAN_W = W2 + W3 + W4;                          // 右侧内容区 7726

function T(text, opts = {}) {
  return new TextRun({ text, font: opts.font || FONT, size: opts.size || 21, bold: !!opts.bold, color: opts.color });
}
function P(text, opts = {}) {
  return new Paragraph({
    alignment: opts.align || AlignmentType.LEFT,
    spacing: { before: opts.before ?? 60, after: opts.after ?? 60, line: 300 },
    children: Array.isArray(text) ? text : [T(text, opts)]
  });
}
function TaskTitle(text) {
  return new Paragraph({
    spacing: { before: 200, after: 80, line: 300 },
    children: [new TextRun({ text, font: FONT_TITLE, size: 22, bold: true })]
  });
}
function Sub(text) {
  return new Paragraph({
    spacing: { before: 120, after: 60, line: 300 },
    children: [new TextRun({ text, font: FONT_TITLE, size: 21, bold: true })]
  });
}
function Img(filename, w = 470) {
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
    children: [new TextRun({ text: line || " ", font: { ascii: "Consolas", hAnsi: "Consolas", eastAsia: "SimSun" }, size: 15 })]
  }));
}

// ====== 表格工具 ======
function Cell(content, width, opts = {}) {
  const paras = Array.isArray(content) ? content : [P(content, {
    align: opts.align || AlignmentType.CENTER,
    bold: !!opts.bold,
    size: opts.size || 21
  })];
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
    children: paras
  });
}
// 内容区内的表格（总宽 7200 < 可用宽度）
function gridCell(text, width, opts = {}) {
  return new TableCell({
    borders: BORDERS,
    width: { size: width, type: WidthType.DXA },
    verticalAlign: VerticalAlign.CENTER,
    shading: opts.header ? { fill: "DCE6F1", type: ShadingType.CLEAR } : undefined,
    margins: { top: 60, bottom: 60, left: 80, right: 80 },
    children: [new Paragraph({
      alignment: opts.align || AlignmentType.LEFT,
      spacing: { before: 20, after: 20, line: 250 },
      children: [T(text, { bold: !!opts.bold, size: opts.size || 16 })]
    })]
  });
}
function InnerTable(headers, rows, widths, aligns = []) {
  const header = new TableRow({
    tableHeader: true, cantSplit: true,
    children: headers.map((h, i) => gridCell(h, widths[i], { bold: true, header: true, align: AlignmentType.CENTER }))
  });
  const body = rows.map(r => new TableRow({
    cantSplit: true,
    children: r.map((c, i) => gridCell(c, widths[i], { align: aligns[i] || AlignmentType.LEFT }))
  }));
  return new Table({
    width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
    columnWidths: widths,
    rows: [header, ...body]
  });
}

// ====== 题目或任务 ======
const taskParas = [
  P("实验四：AI 辅助编程入门与个人项目正式选题", { size: 22, bold: true }),
  P("任务 1. 在 IDE 中安装并登录 AI 编程助手，测试代码生成、解释报错、生成 SQL、生成 JSP 片段的能力。"),
  P("任务 2. AI 辅助生成 JavaEE8 Servlet / DAO，检查并纠正 jakarta.*、Tomcat10+、Spring Boot 3 等冲突建议。"),
  P("任务 3. 完成个人项目正式选题登记。"),
  P("任务 4. 在 AI 辅助下完成核心实体的列表与新增功能初始 MVP，记录修改理由与冲突案例。"),
  P("任务 5. 推送项目到 GitHub，产生不少于 3 次有意义的 commit。"),
  P("任务 6. 形成“AI 生成—人工审查—运行验证—记录”的完整证据链。"),
  P("技术基线：JavaEE 8（javax.servlet.*）+ Tomcat 9 + JDK 8 编译目标 + Maven + MySQL 8；未引入 Jakarta EE 9+ / Tomcat 10+ 组件。", { size: 18, color: "007A33" }),
];

// ====== 解答及实验步骤 ======
const stepParas = [];
stepParas.push(TaskTitle("任务 1（AI 工具与版本）"));
stepParas.push(P("AI 工具：Trae CN（Agent 模式）；使用模型：DeepSeek-V4.1-Flash。"));
stepParas.push(P("1. 代码生成测试：生成设备列表 Servlet、JDBC DAO，能一次给出可运行的 CRUD 雏形。"));
stepParas.push(P("2. 报错解释测试：对 jakarta / javax 类加载错误能给出定位思路。"));
stepParas.push(P("3. SQL 生成测试：根据实体生成 t_equipment 建表语句与 6 条初始化数据。"));
stepParas.push(P("4. JSP 片段测试：生成 JSTL 设备列表与新增表单片段。"));
stepParas.push(P("结论：AI 生成效率高，但默认倾向 Jakarta EE 9+ / Spring Boot 3，必须声明 JavaEE8 基线并逐行审查。"));

stepParas.push(TaskTitle("任务 2（AI 辅助 JavaEE8 代码生成与冲突处置）"));
stepParas.push(P("1. Prompt 摘要：用 JavaEE8 编写设备列表 Servlet 与 JDBC DAO，要求 javax.servlet.*、Tomcat9、MySQL8，禁止 Spring。"));
stepParas.push(P("2. AI 输出：代码可运行，但 import 使用 jakarta.servlet.*，并建议升级 Tomcat10 / Spring Boot 3。"));
stepParas.push(P("3. 我的修改：全部改回 javax.servlet.*；pom 使用 javax.servlet-api 4.0.1（provided）；删除 Spring Boot 依赖。"));
stepParas.push(P("4. 修改理由：jakarta.* 从 Jakarta EE 9 / Tomcat10 开始，Tomcat9 下会 ClassNotFoundException。"));
stepParas.push(Sub("AI 对话关键记录"));
stepParas.push(InnerTable(
  ["序号", "Prompt 摘要", "AI 输出", "我的修改", "修改理由"],
  [
    ["1", "生成设备列表 Servlet + JDBC DAO，用 javax.servlet.*、Tomcat9", "import 为 jakarta.servlet.*，并建议 Tomcat10 / Spring Boot 3", "全部改为 javax.servlet.*，依赖固定 javax.servlet-api 4.0.1", "jakarta.* 在 Tomcat9 下无法加载"],
    ["2", "生成拦截 /* 的 UTF-8 过滤器", "额外调用 response.setContentType(\"text/html\")", "删除该行，只保留 setCharacterEncoding", "CSS 被当 text/html 返回，浏览器拒绝加载"],
    ["3", "生成新增设备 Service", "status 直接取参数，SQL 字符串拼接", "status 默认 available；改 PreparedStatement；空串转 null", "满足 NOT NULL 约束、防止 SQL 注入"],
    ["4", "生成 JSTL 列表 JSP", "使用 jakarta.tags.core / JSTL 3.0", "改回 java.sun.com/jsp/jstl/core，使用 JSTL 1.2", "Tomcat9 不兼容 JSTL 3.0"],
  ],
  [700, 1550, 1720, 1730, 1500]
));
stepParas.push(Sub("“AI 建议 vs JavaEE8 基线”冲突记录表"));
stepParas.push(InnerTable(
  ["序号", "AI 建议内容", "冲突点", "我的处置", "验证结果"],
  [
    ["1", "jakarta.servlet.*、jakarta.servlet.annotation.WebServlet", "JavaEE8 要求 javax.servlet.*", "全部改回 javax，依赖 javax.servlet-api 4.0.1", "mvn package 成功，Tomcat9 运行正常"],
    ["2", "升级 Tomcat 10+ / Spring Boot 3", "课程固定 Tomcat9；Spring Boot 3 需 Java17+ 且为 Jakarta", "拒绝，保留 Servlet/JSP + WAR 部署", "WAR 在 Tomcat9 正常部署"],
    ["3", "过滤器统一 setContentType(\"text/html\")", "静态资源 MIME 被篡改", "删除 contentType 设置", "CSS 恢复 text/css，样式正常"],
    ["4", "JSTL 3.0 jakarta.tags.core", "Tomcat9 不兼容", "改用 JSTL 1.2 的 java.sun.com URI", "taglib 正常解析，列表渲染成功"],
  ],
  [700, 1730, 1580, 1680, 1510]
));
stepParas.push(P("5. 运行验证：mvn clean package 成功；WAR 部署到 Tomcat9 后访问 /equipment 返回 200；新增一条数据后列表由 6 条变为 7 条，数据库计数一致。", { before: 120 }));

stepParas.push(TaskTitle("任务 3（正式选题登记）"));
stepParas.push(InnerTable(
  ["项目", "内容"],
  [
    ["题目", "校园实验室设备借用系统"],
    ["一句话功能描述", "面向高校实验室，提供设备信息维护、借用申请与归还跟踪的 Web 管理系统"],
    ["业务实体", "设备 Equipment（核心）、实验室 Lab、用户 User、借用记录 BorrowRecord"],
    ["核心用例", "① 设备列表查询  ② 新增设备  ③ 提交借用申请  ④ 设备归还登记  ⑤ 借用记录查询"],
    ["技术栈", "JavaEE8（Servlet 4.0 / JSP 2.3 / JSTL 1.2，全部 javax.*）、Tomcat 9、JDK 8 编译目标、Maven、MySQL 8；持久层 JDBC，后续可替换为兼容 JavaEE8 的 MyBatis 3.5.x"],
    ["部署目标", "本阶段：本地 Tomcat 9 部署 WAR；后续：云服务器 Tomcat9 或 Docker tomcat:9-jdk8 镜像"],
  ],
  [1450, 5750]
));

stepParas.push(TaskTitle("任务 4（初始 MVP 操作截图）"));
stepParas.push(P("1. 设备列表：数据来自 MySQL，共 6 台。"));
stepParas.push(Img("01-equipment-list.png"));
stepParas.push(P("2. 新增设备表单：填写名称、型号、实验室、购置日期与备注。"));
stepParas.push(Img("02-equipment-form.png"));
stepParas.push(P("3. 填写新增数据：热成像仪 / FLIR E8-XT / 硬件实验室 C108。"));
stepParas.push(Img("03-equipment-form-filled.png"));
stepParas.push(P("4. 新增成功后的列表：共 7 台，首行为新增的“热成像仪”。"));
stepParas.push(Img("04-equipment-list-after-add.png"));

stepParas.push(Sub("关键代码说明"));
stepParas.push(P("DAO 使用 PreparedStatement 参数化，并回填自增主键："));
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
stepParas.push(P("Service 校验设备名并设置默认状态（AI 生成后的人工修改点）：", { before: 100 }));
stepParas.push(...Code([
  "if (eqName == null || eqName.trim().isEmpty()) {",
  "    throw new BusinessException(\"设备名称不能为空\");",
  "}",
  "e.setStatus(\"available\");   // 不直接使用表单值，避免 NOT NULL 失败",
]));
stepParas.push(P("Servlet 新增成功后使用 PRG 重定向，避免刷新重复提交：", { before: 100 }));
stepParas.push(...Code([
  "equipmentService.add(req.getParameter(\"eqName\"), req.getParameter(\"model\"),",
  "        req.getParameter(\"labName\"), req.getParameter(\"purchaseDate\"),",
  "        req.getParameter(\"remark\"));",
  "resp.sendRedirect(req.getContextPath() + \"/equipment\");",
]));

stepParas.push(TaskTitle("任务 5（GitHub 仓库与 commit 记录）"));
stepParas.push(P("仓库地址：https://github.com/<你的GitHub用户名>/campus-lab-equipment-exp4（本地仓库已初始化，推送后替换为个人仓库地址）。"));
stepParas.push(P("本地提交记录（4 次有意义 commit）："));
stepParas.push(...Code([
  "1. chore: 初始化 JavaEE8 + Tomcat9 Maven 工程与技术基线",
  "2. feat: 实现设备实体与 JDBC 数据访问、业务层",
  "3. feat: 实现设备列表与新增的 Servlet/JSP 页面",
  "4. docs: 补充 AI 协作记录与实验四报告",
]));
stepParas.push(Img("05-git-log.png", 460));

stepParas.push(TaskTitle("任务 6（下一阶段 3 个开发目标）"));
stepParas.push(P("1. 用户与权限：实现登录/注销与 Session 权限控制，区分学生、教师、管理员三种角色，受保护页面统一拦截。"));
stepParas.push(P("2. 借用与归还业务闭环：实现借用申请、管理员审批、归还登记，使用 JDBC 事务保证“设备状态变更 + 借用记录写入”的原子性。"));
stepParas.push(P("3. 查询与工程化完善：设备按状态/实验室筛选与分页，补充 JUnit 单元测试与云服务器/Docker 部署文档。"));

// ====== 附上代码文件 ======
const codeParas = [
  ...Code([
    "src\\main\\java\\com\\campus\\lab\\",
    "  ├── entity\\   Equipment.java",
    "  ├── dao\\      EquipmentDao.java",
    "  ├── service\\  EquipmentService.java",
    "  ├── servlet\\  EquipmentServlet.java",
    "  ├── filter\\   EncodingFilter.java",
    "  └── util\\     DBUtil.java / BusinessException.java",
    "src\\main\\webapp\\",
    "  ├── WEB-INF\\web.xml",
    "  ├── WEB-INF\\jsp\\equipmentList.jsp / equipmentForm.jsp / error.jsp",
    "  └── css\\style.css",
    "src\\main\\resources\\db.properties",
    "sql\\campus_lab_exp4.sql",
    "report\\AI协作记录.md",
  ]),
];

// ====== 总结 ======
const summaryParas = [
  P("本次实验首次引入 AI 编程助手，最大的收获不是“AI 能写代码”，而是“AI 会写出与课程基线冲突的代码”。AI 快速生成了 Servlet、DAO、JSP 和建表 SQL，但默认使用 jakarta.servlet.*、JSTL 3.0、Tomcat10+/Spring Boot 3 等建议；若不加约束直接运行，在 Tomcat9 上必然失败。"),
  P("通过“Prompt 声明基线 → 逐行审查 import 与依赖 → 编译 → 部署 → 浏览器与数据库双向验证”的闭环，我纠正了 4 处基线冲突，并定位了过滤器强制 text/html 导致 CSS 丢失的问题。AI 适合做重复性代码的第一稿，但技术选型、依赖边界和运行验证必须由人负责。"),
];

// ====== 组装外层大表格 ======
const rows = [];
rows.push(new TableRow({ cantSplit: true, children: [Cell("姓名", W1, { bold: true }), Cell("_____________", W2), Cell("学号", W3, { bold: true }), Cell("_____________", W4)] }));
rows.push(new TableRow({ cantSplit: true, children: [Cell("课程名称", W1, { bold: true }), Cell("JavaEE 8 程序设计", W2), Cell("班级", W3, { bold: true }), Cell("24 软件 1 班", W4)] }));
rows.push(new TableRow({ cantSplit: true, children: [Cell("日期", W1, { bold: true }), Cell("2026 年 11 月 30 日", W2), Cell("得分", W3, { bold: true }), Cell("", W4)] }));
rows.push(new TableRow({ children: [LabelCell("题目或任务"), ContentCell(taskParas)] }));
rows.push(new TableRow({ children: [LabelCell("解答及实验步骤"), ContentCell(stepParas)] }));
rows.push(new TableRow({ children: [LabelCell("附上代码文件"), ContentCell(codeParas)] }));
rows.push(new TableRow({ children: [LabelCell("总结"), ContentCell(summaryParas)] }));

const doc = new Document({
  styles: { default: { document: { run: { font: FONT, size: 21 } } } },
  sections: [{
    properties: {
      page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } }
    },
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 300 },
        children: [new TextRun({ text: "《JavaEE 8 程序设计》作业", font: FONT_TITLE, size: 36, bold: true })]
      }),
      new Table({
        width: { size: 9026, type: WidthType.DXA },
        columnWidths: [W1, W2, W3, W4],
        rows
      })
    ]
  }]
});

const primary = path.join(__dirname, "report", "实验四报告.docx");
const fallback = path.join(__dirname, "report", "实验四报告-修正版.docx");

Packer.toBuffer(doc).then(buffer => {
  let target = primary;
  try {
    fs.writeFileSync(primary, buffer);
  } catch (e) {
    target = fallback;
    fs.writeFileSync(fallback, buffer);
  }
  console.log("✓ Word 报告生成成功: " + target + " (" + (buffer.length / 1024).toFixed(1) + " KB)");
}).catch(err => { console.error("生成失败:", err); process.exit(1); });

