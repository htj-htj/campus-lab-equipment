# 校园实验室设备借用系统（Campus Lab Equipment Borrowing）

JavaEE 8（`javax.*`）+ Tomcat 9 + JDK 8/11 + Maven + MySQL 8 的个人项目。
实验五起实现“登录 → 查看设备 → 提交借用 → 设备变为已借出 → 归还 → 恢复可借用”的核心业务闭环。

> 技术基线：JavaEE 8 / `javax.servlet.*` / Tomcat 9 / JDK 8 或 11 / Maven 3.8+ / MySQL 8。
> 仓库不包含 `jakarta.*`、Tomcat 10+ 配置或 Jakarta EE 9+ 依赖。

## 核心功能

- 登录/注销：Session 会话，学生与管理员两种角色，口令加盐 SHA-256 存储。
- 设备列表：展示设备状态（可借用 / 已借出 / 维护中），登录后可见。
- 借用申请：借用日期不得早于当天，预计归还日期必须晚于借用日期；借出后设备自动变为“已借出”。
- 借用记录：学生仅看本人记录，管理员可看全部记录。
- 归还：记录归还日期与经办人；仅借用人本人或管理员可归还，且不可重复归还。
- 管理功能：仅管理员可新增设备（前端入口 + 后端角色校验双重控制）。
- 健康检查：`/health` 返回应用与数据库状态，供部署验证脚本使用。

## 技术栈

| 项目 | 版本/说明 |
|------|-----------|
| Web 规范 | JavaEE 8，Servlet 4.0、JSP 2.3、JSTL 1.2，全部 `javax.*` |
| 容器 | Tomcat 9.x（禁止 Tomcat 10+） |
| JDK | JDK 8 或 JDK 11（编译目标 1.8） |
| 构建 | Maven 3.8+，打包 `war` |
| 数据库 | MySQL 8.x，JDBC + `PreparedStatement` |
| 部署 | 独立 Tomcat9 / Docker（`tomcat:9.0-jdk11-temurin`） |

## 目录结构

```
src/main/java/com/campus/lab/
  ├── entity/   Equipment.java / User.java / BorrowRecord.java
  ├── dao/      EquipmentDao.java / UserDao.java / BorrowDao.java
  ├── service/  EquipmentService.java / AuthService.java / BorrowService.java
  ├── servlet/  EquipmentServlet.java / LoginServlet.java / LogoutServlet.java
  │             / BorrowServlet.java / HealthServlet.java
  ├── filter/   EncodingFilter.java / AuthFilter.java
  └── util/     DBUtil.java / PasswordUtil.java / BusinessException.java
src/main/webapp/
  ├── WEB-INF/web.xml
  ├── WEB-INF/jsp/ login.jsp / equipmentList.jsp / equipmentForm.jsp
  │                / borrowForm.jsp / borrowList.jsp / error.jsp
  └── css/style.css
src/main/resources/db.properties.example   # 配置模板（真实 db.properties 不入库）
sql/campus_lab_exp5.sql                    # 数据库初始化脚本
Dockerfile / docker-compose.yml / .env.example
DEPLOY.md                                  # 从零部署文档
report/                                    # 实验报告与截图
```

## 演示账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 管理员 | `admin` | `admin123` |
| 学生 | `student` | `123456` |

## 本地开发启动

```bash
# 1. 初始化数据库（MySQL 8，需本机 root 权限）
mysql -uroot -p --default-character-set=utf8mb4 -e "source sql/campus_lab_exp5.sql"

# 2. 配置数据库（复制模板后填写，或直接使用环境变量）
cp src/main/resources/db.properties.example src/main/resources/db.properties

# 3. 构建
JAVA_HOME=<JDK8或11路径> mvn clean package

# 4. 部署到 Tomcat9（WAR 文件名决定上下文路径）
cp target/campus-lab-equipment.war <TOMCAT9>/webapps/
<TOMCAT9>/bin/startup.sh        # Windows: startup.bat

# 5. 访问
http://localhost:8080/campus-lab-equipment/login
```

完整的环境前提、数据库初始化、启动、验证与故障分支见 **[DEPLOY.md](DEPLOY.md)**。

## 配对部署验证

> 本项目已由【搭档姓名】在【操作系统 / JDK / Tomcat / MySQL 环境】中，依据 `DEPLOY.md` 独立部署成功。
> 证据：【搭档仓库部署记录 / issue 链接 / 截图路径】。
>
> 说明：截至本次提交，搭档仓库与部署证据待补充，填写后请同步删除本说明。

## 实验报告

- `report/实验五报告.md` / `.docx`
- `report/实验六报告.md` / `.docx`
- `report/实验七报告.md` / `.docx`
- `report/实验八报告.md` / `.docx`
