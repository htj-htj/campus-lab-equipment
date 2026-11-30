# 实验四 AI 协作记录

## 一、AI 工具

| 项目 | 内容 |
|------|------|
| 工具名称 | Trae CN（Agent 模式） |
| 使用模型 | DeepSeek-V4.1-Flash |
| 使用方式 | 对话式生成代码、解释报错、生成 SQL、生成 JSP 片段，再由本人逐行审查并运行验证 |
| 技术基线约束 | 每次提问均声明：JavaEE8（`javax.*`）+ Tomcat9 + JDK8 编译目标 + MySQL8，禁止 `jakarta.*`、Tomcat10+、Spring Boot 3 |

## 二、AI 对话关键记录

### 记录 1：生成设备列表 Servlet + JDBC DAO

- **Prompt 摘要**：用 JavaEE8 写一个设备列表 Servlet 和 JDBC DAO，要求 `javax.servlet.*`、Tomcat9、MySQL8，不要用 Spring。
- **AI 输出**：给出了完整的 `EquipmentServlet` 与 `EquipmentDao`，但 import 使用了 `jakarta.servlet.*`、`jakarta.servlet.annotation.WebServlet`，并补充建议“可以升级到 Tomcat 10 + Spring Boot 3”。
- **我的修改**：把所有 `jakarta.servlet.*` 改回 `javax.servlet.*`；删除 Spring Boot 相关建议；`pom.xml` 使用 `javax.servlet:javax.servlet-api:4.0.1`（provided），打包方式保持 `war`。
- **修改理由**：课程技术基线固定为 JavaEE8 + Tomcat9，`jakarta.*` 命名空间从 Jakarta EE 9 / Tomcat 10 才开始，在 Tomcat9 下会直接 `ClassNotFoundException`。
- **验证结果**：`mvn clean package` 成功；WAR 部署到 Tomcat9 后访问 `/equipment` 返回 200。

### 记录 2：生成统一编码过滤器

- **Prompt 摘要**：生成一个拦截 `/*` 的 UTF-8 编码 Filter。
- **AI 输出**：`doFilter` 中同时调用 `request.setCharacterEncoding("UTF-8")`、`response.setCharacterEncoding("UTF-8")` 和 `response.setContentType("text/html;charset=UTF-8")`。
- **我的修改**：删除 `response.setContentType("text/html;charset=UTF-8")` 这一行，只保留字符编码设置。
- **修改理由**：过滤器拦截 `/*`，会对 `/css/style.css` 等静态资源也强制写入 `text/html`。浏览器按严格 MIME 类型校验，会拒绝把该响应当作 CSS 加载，导致页面样式全部丢失（首次截图已复现）。
- **验证结果**：修改后 `GET /css/style.css` 响应头为 `text/css;charset=UTF-8`，页面样式恢复正常（见报告截图）。

### 记录 3：生成新增设备业务代码

- **Prompt 摘要**：写 `EquipmentService.add`，把表单参数写入 `t_equipment` 表。
- **AI 输出**：`status` 直接取表单参数；DAO 使用字符串拼接 SQL；未处理空串。
- **我的修改**：`status` 在 Service 层显式设为默认值 `available`；DAO 改为 `PreparedStatement` 参数化；对可选参数做 `trim` 与空串转 `null`；`eqName` 为空时抛业务异常。
- **修改理由**：`status` 列为 `NOT NULL`，表单不传值时插入会失败；字符串拼接存在 SQL 注入风险；空串写入日期/外键字段会产生脏数据。
- **验证结果**：不填设备名提交时提示“设备名称不能为空”；正常提交后列表新增 1 条记录。

### 记录 4：生成 JSP 列表片段

- **Prompt 摘要**：生成使用 JSTL 的设备列表 JSP，禁止 Java 脚本片段。
- **AI 输出**：`<%@ taglib uri="jakarta.tags.core" prefix="c" %>`，并建议 JSTL 3.0。
- **我的修改**：改回 `<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>`，依赖改为 `javax.servlet:jstl:1.2`。
- **修改理由**：JSTL 3.0 的 `jakarta.tags.*` 面向 Jakarta EE 10 / Tomcat 10+，Tomcat9 无法解析该 taglib。
- **验证结果**：JSP 正常编译，`c:forEach` 列表渲染成功。

## 三、“AI 建议 vs JavaEE8 基线”冲突记录表

| 序号 | AI 建议内容 | 冲突点 | 我的处置 | 验证结果 |
|------|-------------|--------|----------|----------|
| 1 | `import jakarta.servlet.*;`，使用 `jakarta.servlet.annotation.WebServlet` | JavaEE8 基线要求 `javax.servlet.*`；`jakarta.*` 属于 Jakarta EE 9+ | 全部改回 `javax.servlet.*`，依赖使用 `javax.servlet-api 4.0.1` | `mvn package` 成功，Tomcat9 部署运行无 `ClassNotFoundException` |
| 2 | 建议升级 Tomcat 10+ / Spring Boot 3 | 课程固定 JavaEE8 + Tomcat9；Spring Boot 3 要求 Java 17+ 且为 Jakarta 命名空间 | 拒绝，保留 Servlet/JSP + WAR 部署方式 | WAR 在 Tomcat9 正常启动，页面 200 |
| 3 | 过滤器中对 `/*` 统一 `setContentType("text/html")` | 静态资源 CSS 被标记为 `text/html`，浏览器拒绝加载 | 删除 `setContentType`，仅保留 `setCharacterEncoding` | CSS 响应头恢复 `text/css`，页面样式正常 |
| 4 | JSTL 使用 `jakarta.tags.core`（JSTL 3.0） | JSTL 3.0 面向 Tomcat10+，Tomcat9 不兼容 | 改回 `http://java.sun.com/jsp/jstl/core`，依赖 `javax.servlet:jstl:1.2` | taglib 正常解析，列表渲染成功 |

## 四、AI 辅助工作流小结

1. **提需求**：Prompt 中显式写明 JavaEE8 / `javax.*` / Tomcat9 / MySQL8 约束。
2. **AI 生成**：获得可运行雏形，但同时出现 Jakarta 化建议。
3. **人工审查**：逐行检查 import、依赖、SQL、资源释放、静态资源 MIME。
4. **运行验证**：`mvn package` → Tomcat9 部署 → 浏览器访问 → 数据库核对 → 截图。
5. **记录归档**：把冲突点、修改理由、验证证据写入本文件与实验报告。
