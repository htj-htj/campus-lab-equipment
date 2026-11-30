const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, BorderStyle, WidthType, ShadingType,
  VerticalAlign, ImageRun, HeadingLevel
} = require('docx');

// ====== 样式 ======
const FONT = { ascii: "Times New Roman", hAnsi: "Times New Roman", eastAsia: "SimSun" };
const FONT_TITLE = { ascii: "Times New Roman", hAnsi: "Times New Roman", eastAsia: "SimHei" };
const BORDER = { style: BorderStyle.SINGLE, size: 6, color: "000000" };
const BORDERS = { top: BORDER, bottom: BORDER, left: BORDER, right: BORDER };
const SHOT_DIR = path.join(__dirname, 'report', 'screenshots');
const PAGE_W = 9026; // A4 内容宽度（twips）

function T(text, opts = {}) {
  return new TextRun({ text, font: opts.font || FONT, size: opts.size || 21, bold: !!opts.bold, color: opts.color });
}
function P(text, opts = {}) {
  return new Paragraph({
    alignment: opts.align || AlignmentType.LEFT,
    spacing: { before: opts.before ?? 60, after: opts.after ?? 60, line: 300 },
    indent: opts.indent,
    children: Array.isArray(text) ? text : [T(text, opts)]
  });
}
function H(text) {
  return new Paragraph({
    spacing: { before: 280, after: 140, line: 300 },
    children: [new TextRun({ text, font: FONT_TITLE, size: 26, bold: true })]
  });
}
function Sub(text) {
  return new Paragraph({
    spacing: { before: 160, after: 80, line: 300 },
    children: [new TextRun({ text, font: FONT_TITLE, size: 22, bold: true })]
  });
}
function Img(filename, w = 600) {
  const file = path.join(SHOT_DIR, filename);
  if (!fs.existsSync(file)) return P(`[缺少截图 ${filename}]`, { color: "C00000", align: AlignmentType.CENTER });
  const data = fs.readFileSync(file);
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 100, after: 100 },
    children: [new ImageRun({ type: 'png', data, transformation: { width: w, height: Math.round(w * 3 / 5) } })]
  });
}
function Code(lines) {
  return lines.map(line => new Paragraph({
    spacing: { before: 0, after: 0, line: 250 },
    shading: { fill: "F5F5F5", type: ShadingType.CLEAR },
    children: [new TextRun({ text: line || " ", font: { ascii: "Consolas", hAnsi: "Consolas", eastAsia: "SimSun" }, size: 16 })]
  }));
}

// ====== 表格 ======
function cell(text, width, opts = {}) {
  return new TableCell({
    borders: BORDERS,
    width: { size: width, type: WidthType.DXA },
    verticalAlign: VerticalAlign.CENTER,
    shading: opts.header ? { fill: "DCE6F1", type: ShadingType.CLEAR } : undefined,
    margins: { top: 80, bottom: 80, left: 100, right: 100 },
    children: [new Paragraph({
      alignment: opts.align || AlignmentType.LEFT,
      spacing: { before: 20, after: 20, line: 260 },
      children: [T(text, { bold: !!opts.bold, size: opts.size || 18 })]
    })]
  });
}
function table(headers, rows, widths, align = []) {
  const header = new TableRow({
    tableHeader: true, cantSplit: true,
    children: headers.map((h, i) => cell(h, widths[i], { bold: true, header: true, align: AlignmentType.CENTER }))
  });
  const body = rows.map(r => new TableRow({
    cantSplit: true,
    children: r.map((c, i) => cell(c, widths[i], { align: align[i] || AlignmentType.LEFT }))
  }));
  return new Table({
    width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
    columnWidths: widths,
    rows: [header, ...body]
  });
}

const children = [];

// ====== 标题 ======
children.push(new Paragraph({
  alignment: AlignmentType.CENTER,
  spacing: { before: 0, after: 120 },
  children: [new TextRun({ text: "《JavaEE 8 程序设计》实验报告", font: FONT_TITLE, size: 36, bold: true })]
}));
children.push(new Paragraph({
  alignment: AlignmentType.CENTER,
  spacing: { before: 0, after: 280 },
  children: [new TextRun({ text: "实验四：AI 辅助编程入门与个人项目正式选题", font: FONT_TITLE, size: 24, bold: true })]
}));

// ====== 基本信息表（4 列 3 行，结构完整） ======
const IW = [1500, 3013, 1500, 3013];
children.push(table(
  ["姓名", "", "学号", ""],
  [
    ["课程名称", "JavaEE 8 程序设计", "班级", "24 软件 1 班"],
    ["日期", "2026 年 11 月 30 日", "得分", ""],
  ],
  IW,
  [AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER]
));

// ====== 一、题目或任务 ======
children.push(H("一、题目或任务"));
children.push(P("实验四：AI 辅助编程入门与个人项目正式选题"));
const tasks = [
  "任务 1. 安装并登录 AI 编程助手，测试代码生成、报错解释、SQL 生成、JSP 片段生成能力。",
  "任务 2. AI 辅助生成 JavaEE8 Servlet / DAO，检查并纠正 jakarta.*、Tomcat10+、Spring Boot 3 等冲突建议。",
  "任务 3. 完成个人项目正式选题登记。",
  "任务 4. 在 AI 辅助下完成核心实体的列表与新增功能初始 MVP，记录修改理由与冲突案例。",
  "任务 5. 推送项目到 GitHub，产生不少于 3 次有意义的 commit。",
  "任务 6. 形成“AI 生成—人工审查—运行验证—记录”的完整证据链。",
];
tasks.forEach(t => children.push(P(t)));
children.push(P("技术基线：JavaEE 8（javax.servlet.*）+ Tomcat 9 + JDK 8 编译目标 + Maven + MySQL 8；未引入任何 Jakarta EE 9+ / Tomcat 10+ 组件。", { size: 18, color: "007A33" }));

// ====== 二、AI 工具与版本 ======
children.push(H("二、AI 工具与版本"));
children.push(table(
  ["项目", "内容"],
  [
    ["AI 工具名称", "Trae CN（Agent 模式）"],
    ["模型版本", "DeepSeek-V4.1-Flash"],
    ["测试能力", "代码生成（Servlet / DAO）、报错解释、SQL 生成、JSP 片段生成"],
    ["基线约束", "每次 Prompt 均声明 JavaEE8 + javax.* + Tomcat9 + MySQL8"],
    ["测试结论", "AI 能快速给出可运行的 CRUD 雏形和建表 SQL，但默认倾向 Jakarta EE / Spring Boot 3，必须逐行审查"],
  ],
  [2000, 7026]
));

// ====== 三、AI 对话关键记录 ======
children.push(H("三、AI 对话关键记录"));
children.push(P("完整版见仓库 report/AI协作记录.md，下表为关键记录摘要。"));
children.push(table(
  ["序号", "Prompt 摘要", "AI 输出", "我的修改", "修改理由"],
  [
    ["1", "生成设备列表 Servlet + JDBC DAO，用 javax.servlet.*、Tomcat9", "代码可运行，但 import 为 jakarta.servlet.*，并建议 Tomcat10 / Spring Boot 3", "全部改为 javax.servlet.*，依赖固定 javax.servlet-api 4.0.1", "jakarta.* 在 Tomcat9 下无法加载"],
    ["2", "生成拦截 /* 的 UTF-8 过滤器", "额外调用 response.setContentType(\"text/html\")", "删除该行，只保留 setCharacterEncoding", "静态 CSS 被当 text/html 返回，浏览器拒绝加载，页面丢样式"],
    ["3", "生成新增设备 Service", "status 直接取参数，SQL 字符串拼接", "status 默认 available；DAO 改 PreparedStatement；空串转 null", "满足 NOT NULL 约束、防止 SQL 注入"],
    ["4", "生成 JSTL 列表 JSP", "使用 jakarta.tags.core / JSTL 3.0", "改回 http://java.sun.com/jsp/jstl/core，使用 JSTL 1.2", "Tomcat9 不兼容 JSTL 3.0"],
  ],
  [700, 1900, 2100, 2300, 2026]
));
children.push(P("修改/拒绝理由（至少 1 处）：记录 2 中，AI 生成的过滤器对 /* 统一设置 text/html，导致 /css/style.css 的响应 MIME 错误。首次运行时页面完全没有样式（截图可复现）；删除 setContentType 后 CSS 响应头恢复 text/css，页面样式正常。这说明 AI 代码语法正确也可能破坏静态资源，不能照单全收。"));

// ====== 四、冲突记录表 ======
children.push(H("四、“AI 建议 vs JavaEE8 基线”冲突记录表"));
children.push(table(
  ["序号", "AI 建议内容", "冲突点", "我的处置", "验证结果"],
  [
    ["1", "jakarta.servlet.*、jakarta.servlet.annotation.WebServlet", "JavaEE8 要求 javax.servlet.*", "全部改回 javax，依赖 javax.servlet-api 4.0.1", "mvn package 成功，Tomcat9 运行正常"],
    ["2", "升级 Tomcat 10+ / Spring Boot 3", "课程固定 Tomcat9；Spring Boot 3 需 Java17+ 且为 Jakarta", "拒绝，保留 Servlet/JSP + WAR 部署", "WAR 在 Tomcat9 正常部署"],
    ["3", "过滤器统一 setContentType(\"text/html\")", "静态资源 MIME 被篡改", "删除 contentType 设置", "CSS 恢复 text/css，样式正常"],
    ["4", "JSTL 3.0 jakarta.tags.core", "Tomcat9 不兼容", "改用 JSTL 1.2 的 java.sun.com URI", "taglib 正常解析，列表渲染成功"],
  ],
  [700, 2100, 2000, 2200, 2026]
));

// ====== 五、正式选题登记表 ======
children.push(H("五、正式选题登记表"));
children.push(table(
  ["项目", "内容"],
  [
    ["题目", "校园实验室设备借用系统"],
    ["一句话功能描述", "面向高校实验室，提供设备信息维护、借用申请与归还跟踪的 Web 管理系统"],
    ["业务实体", "设备 Equipment（核心）、实验室 Lab、用户 User、借用记录 BorrowRecord"],
    ["核心用例", "① 设备列表查询  ② 新增设备  ③ 提交借用申请  ④ 设备归还登记  ⑤ 借用记录查询"],
    ["技术栈", "JavaEE8（Servlet 4.0 / JSP 2.3 / JSTL 1.2，全部 javax.*）、Tomcat 9、JDK 8 编译目标、Maven、MySQL 8；持久层 JDBC，后续可替换为兼容 JavaEE8 的 MyBatis 3.5.x"],
    ["部署目标", "本阶段：本地 Tomcat 9 部署 WAR；后续：云服务器 Tomcat9 或 Docker tomcat:9-jdk8 镜像"],
  ],
  [2000, 7026]
));

// ====== 六、初始 MVP ======
children.push(H("六、初始 MVP 功能截图与关键代码说明"));
children.push(P("MVP 范围：核心实体 Equipment（设备）的列表查询与新增两个用例，采用 Entity → DAO → Service → Servlet → JSP 分层。"));
children.push(Sub("6.1 设备列表（数据来自 MySQL，共 6 台）"));
children.push(Img("01-equipment-list.png"));
children.push(Sub("6.2 新增设备表单"));
children.push(Img("02-equipment-form.png"));
children.push(Sub("6.3 填写新增数据"));
children.push(Img("03-equipment-form-filled.png"));
children.push(Sub("6.4 新增成功后的列表（共 7 台，首行为新增的“热成像仪”）"));
children.push(Img("04-equipment-list-after-add.png"));

children.push(Sub("6.5 关键代码说明"));
children.push(P("实体层 Equipment.java：字段与 t_equipment 一一对应，提供标准 getter/setter，供 JSTL/EL 直接读取。"));
children.push(P("DAO 层 EquipmentDao.java：findAll() 按 id 倒序查询；insert() 使用 PreparedStatement 参数化并回填自增主键；统一通过 DBUtil.close 释放资源。"));
children.push(...Code([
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
children.push(P("Service 层 EquipmentService.java：校验设备名称非空，status 默认 available，可选字段 trim 后空串转 null，SQL 异常统一包装为 BusinessException。"));
children.push(...Code([
  "if (eqName == null || eqName.trim().isEmpty()) {",
  "    throw new BusinessException(\"设备名称不能为空\");",
  "}",
  "e.setStatus(\"available\");   // 不直接使用表单值，避免 NOT NULL 失败",
]));
children.push(P("Servlet 层 EquipmentServlet.java：GET /equipment 列表、GET /equipment?action=add 表单、POST /equipment 新增；新增成功后 302 重定向回列表（PRG 模式，避免刷新重复提交）。"));
children.push(P("JSP 层：全部使用 JSTL/EL，无 Java 脚本片段；状态用 c:choose 渲染为“可借用 / 已借出 / 维护中”徽章。"));
children.push(P("过滤器 EncodingFilter.java（人工修正）：仅设置字符编码，不再对 /* 强制 text/html。"));

// ====== 七、GitHub 与 commit ======
children.push(H("七、GitHub 仓库链接与 commit 记录"));
children.push(P("仓库地址：https://github.com/<你的GitHub用户名>/campus-lab-equipment-exp4（本地仓库已初始化，推送后替换为个人仓库地址）"));
children.push(P("本地提交记录（4 次有意义 commit）："));
children.push(...Code([
  "1. chore: 初始化 JavaEE8 + Tomcat9 Maven 工程与技术基线",
  "2. feat: 实现设备实体与 JDBC 数据访问、业务层",
  "3. feat: 实现设备列表与新增的 Servlet/JSP 页面",
  "4. docs: 补充 AI 协作记录与实验四报告",
]));
children.push(Img("05-git-log.png", 600));

// ====== 八、下一阶段目标 ======
children.push(H("八、下一阶段 3 个具体开发目标（实验五）"));
children.push(P("1. 用户与权限：实现登录/注销与 Session 权限控制，区分学生、教师、管理员三种角色，受保护页面统一拦截。"));
children.push(P("2. 借用与归还业务闭环：实现借用申请、管理员审批、归还登记，使用 JDBC 事务保证“设备状态变更 + 借用记录写入”的原子性。"));
children.push(P("3. 查询与工程化完善：设备按状态/实验室筛选与分页，补充 JUnit 单元测试与云服务器/Docker 部署文档。"));

// ====== 九、附上代码文件 ======
children.push(H("九、附上代码文件"));
children.push(...Code([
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
]));

// ====== 十、总结 ======
children.push(H("十、总结"));
children.push(P("本次实验首次引入 AI 编程助手，最大的收获不是“AI 能写代码”，而是“AI 会写出与课程基线冲突的代码”。AI 在几秒内生成了完整的 Servlet、DAO、JSP 和建表 SQL，但默认使用了 jakarta.servlet.*、JSTL 3.0、Tomcat10+/Spring Boot 3 等新栈建议；若不加约束直接运行，在 Tomcat9 上必然失败。"));
children.push(P("通过“Prompt 声明基线 → 逐行审查 import 与依赖 → 编译 → 部署 → 浏览器与数据库双向验证”的闭环，我纠正了 4 处基线冲突，并定位了一个隐蔽的静态资源 MIME 问题。这个过程让我认识到：AI 适合做重复性代码的“第一稿”，但技术选型、依赖边界和运行验证必须由人负责；把每次冲突和修改理由记录下来，比代码本身更有复习价值。"));

// ====== 生成 ======
const doc = new Document({
  styles: { default: { document: { run: { font: FONT, size: 21 } } } },
  sections: [{
    properties: {
      page: {
        size: { width: 11906, height: 16838 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
      }
    },
    children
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
