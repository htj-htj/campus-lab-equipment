# 部署文档（DEPLOY.md）

本文档面向“没有参与开发的人”，按步骤即可从零构建、初始化数据库、部署到 Tomcat9，并完成访问验证。
本项目实测环境：Windows 10/11 + JDK 11.0.33 + Maven 3.9.16 + Tomcat 9.0.124 + MySQL 8.0.46。

---

## 1. 环境前提

| 组件 | 要求 | 检查命令 |
|------|------|----------|
| JDK | 8 或 11（编译目标 1.8，禁止 17+ 直接运行 Tomcat9 的旧配置） | `java -version` |
| Maven | 3.8+ | `mvn -v` |
| Tomcat | **9.x**（不能是 10/11） | `catalina version` 或查看 `lib/catalina.jar` |
| MySQL | 8.x | `mysql --version` |
| 端口 | 应用 8082（可改）、MySQL 3306、Tomcat 关闭端口 8105 | `netstat -ano | findstr :8082` |

> 技术基线：JavaEE 8（`javax.*`）+ Tomcat9 + JDK8/11 + Maven + MySQL8。
> 如果 IDE 或 AI 建议 Tomcat 10+、`jakarta.*`、Spring Boot 3，请拒绝：Tomcat9 下会 `ClassNotFoundException` / 找不到 `javax.servlet`。

---

## 2. 获取代码与构建

```bash
git clone <仓库地址> campus-lab-equipment
cd campus-lab-equipment
```

Windows PowerShell（临时指定 JDK11 与 Maven 本地仓库）：

```powershell
$env:JAVA_HOME = "D:\env\jdk-11.0.33"
$env:Path = "$env:JAVA_HOME\bin;D:\env\apache-maven-3.9.16\bin;$env:Path"
mvn -B clean package
```

Linux / macOS：

```bash
export JAVA_HOME=/path/to/jdk-11
mvn -B clean package
```

成功标志：

```
[INFO] Building war: .../target/campus-lab-equipment.war
[INFO] BUILD SUCCESS
```

WAR 文件名 `campus-lab-equipment.war` 决定访问上下文路径 `/campus-lab-equipment`。

---

## 3. 初始化数据库

方式一：在 MySQL 客户端中执行脚本（推荐，中文不乱码）：

```bash
mysql -uroot -p --default-character-set=utf8mb4
```

```sql
source /绝对路径/sql/campus_lab_exp5.sql;
```

方式二：一条命令执行：

```bash
mysql -uroot -p123456 --default-character-set=utf8mb4 -e "source /绝对路径/sql/campus_lab_exp5.sql"
```

脚本会创建数据库 `campus_lab_exp5`、三张表与两个演示账号（`admin/admin123`、`student/123456`）。

验证：

```bash
mysql -uroot -p -N -e "SELECT COUNT(*) FROM campus_lab_exp5.t_user; SELECT COUNT(*) FROM campus_lab_exp5.t_equipment;"
```

预期输出：`2`、`8`。

---

## 4. 配置数据库连接（口令不入库）

优先级：**JVM 系统属性 > 环境变量 > `db.properties`**。

### 4.1 方式 A：环境变量（服务器 / 容器推荐）

Windows Tomcat：在 `<TOMCAT9>/bin/setenv.bat` 中写入：

```bat
set "JAVA_HOME=D:\env\jdk-11.0.33"
set "CATALINA_OPTS=-Dfile.encoding=UTF-8"
set "DB_URL=jdbc:mysql://localhost:3306/campus_lab_exp5?useUnicode=true&characterEncoding=utf8&useSSL=false&serverTimezone=Asia/Shanghai&allowPublicKeyRetrieval=true"
set "DB_USER=root"
set "DB_PASSWORD=你的密码"
```

Linux Tomcat：在 `<TOMCAT9>/bin/setenv.sh` 中写入：

```bash
export JAVA_HOME=/usr/local/jdk-11
export CATALINA_OPTS="-Dfile.encoding=UTF-8"
export DB_URL="jdbc:mysql://localhost:3306/campus_lab_exp5?useUnicode=true&characterEncoding=utf8&useSSL=false&serverTimezone=Asia/Shanghai&allowPublicKeyRetrieval=true"
export DB_USER=root
export DB_PASSWORD='你的密码'
```

### 4.2 方式 B：本地开发用 `db.properties`

```bash
cp src/main/resources/db.properties.example src/main/resources/db.properties
# 编辑 db.properties，把 CHANGE_ME 换成真实口令
```

`db.properties` 已被 `.gitignore` 排除，不会提交。

---

## 5. 启动 Tomcat9

### 5.1 Windows

```powershell
# 关闭已有 Tomcat，避免端口冲突
netstat -ano | findstr :8082

# 复制 WAR
Copy-Item .\target\campus-lab-equipment.war <TOMCAT9>\webapps\ -Force

# 启动（必须显式指定本 Tomcat 的 CATALINA_HOME，避免指向机器上其它 Tomcat）
$env:CATALINA_HOME = "<TOMCAT9>"
$env:CATALINA_BASE = "<TOMCAT9>"
$env:JAVA_HOME = "D:\env\jdk-11.0.33"
& "<TOMCAT9>\bin\startup.bat"
```

### 5.2 Linux

```bash
cp target/campus-lab-equipment.war $CATALINA_HOME/webapps/
$CATALINA_HOME/bin/startup.sh
tail -f $CATALINA_HOME/logs/catalina.out
```

看到 `Server startup in [...] ms` 即启动成功。

### 5.3 修改端口（8080 被占用时）

编辑 `<TOMCAT9>/conf/server.xml`：

```xml
<Server port="8105" shutdown="SHUTDOWN">
...
<Connector port="8082" protocol="HTTP/1.1" ... />
```

`8005` 与 `8080` 常被 IDE 内置 Tomcat 占用；同时修改这两个端口最省事。

---

## 6. 验证访问

### 6.1 健康检查

```bash
curl -i http://localhost:8082/campus-lab-equipment/health
```

成功响应：

```json
HTTP/1.1 200
{"status":"UP","app":"campus-lab-equipment","db":"UP","time":"2026-11-30T22:20:16"}
```

数据库不可用时返回 `503` 且 `"db":"DOWN"`。

### 6.2 登录与业务闭环

1. 浏览器打开 `http://localhost:8082/campus-lab-equipment/login`。
2. 使用 `student / 123456` 登录，进入设备列表。
3. 选择“可借用”设备 → 借用申请：
   - 借用日期填今天之前 → 应提示“借用日期不能早于今天”；
   - 填今天与明天 → 提交成功，设备状态变为“已借出”，操作列显示“不可借”。
4. 进入“借用记录”，点击“归还”，设备恢复“可借用”，记录显示归还日期与经办人。
5. 用 `admin / admin123` 登录，可看到“新增设备”入口与全部借用记录。

### 6.3 外部访问（脱离 IDE）

1. 在 Windows 上查看局域网 IP：`ipconfig`（例如 `172.20.10.6`）。
2. 手机与电脑连接**同一 Wi-Fi / 热点**。
3. 手机浏览器访问：`http://172.20.10.6:8082/campus-lab-equipment/login`。
4. 若无法访问，检查 Windows 防火墙是否允许 `javaw.exe` 的 8082 入站。

> 云服务器部署时，把 `172.20.10.6` 换成公网 IP，并在安全组放行 8082（或映射到 80）。

---

## 7. Docker 部署（可选，需 Docker Desktop / Docker Engine）

```bash
cp .env.example .env
# 编辑 .env，设置 MYSQL_ROOT_PASSWORD 与 APP_PORT
docker compose up -d --build
docker compose ps
curl http://localhost:8082/health
```

- `db`：MySQL 8，首次启动自动执行 `sql/campus_lab_exp5.sql`。
- `app`：`tomcat:9.0-jdk11-temurin`，WAR 以 `ROOT.war` 发布，因此容器内访问路径为 `/`，宿主机为 `http://localhost:8082/`。
- 停止并保留数据：`docker compose down`；连同数据卷删除：`docker compose down -v`。

---

## 8. 常见问题（故障分支）

| 现象 | 原因 | 处理 |
|------|------|------|
| 启动后立刻退出，日志出现 `Address already in use: NET_Bind`（8005） | 关闭端口 8005 被其它 Tomcat 占用 | 修改 `conf/server.xml` 的 `<Server port="8005">` 为 8105 |
| 启动日志显示 `Using CATALINA_HOME: D:\...tomcat-11...` | 系统环境变量 `CATALINA_HOME` 指向了其它 Tomcat | 启动前显式设置 `CATALINA_HOME`/`CATALINA_BASE` 为本项目 Tomcat9 |
| 访问 404，路径为 `/campus-lab-equipment` | WAR 未复制到 `webapps` 或上下文名不是 WAR 文件名 | 确认 `webapps/campus-lab-equipment.war` 存在；访问路径与 WAR 文件名一致 |
| 访问 500，`ClassNotFoundException: javax.servlet.*` 找不到 | 使用了 Tomcat 10+（`jakarta.*`）或依赖错误 | 换回 Tomcat9；确认 `pom.xml` 是 `javax.servlet-api 4.0.1` |
| `Unknown tag (c:forEach)` 或 JSP 编译失败 | JSTL 缺失或用了 `jakarta.tags.core` | 使用 `javax.servlet:jstl:1.2`，taglib URI 为 `http://java.sun.com/jsp/jstl/core` |
| 页面 500 且日志 `Communications link failure` | MySQL 未启动、端口/库名错误 | 检查 MySQL80 服务；核对 `DB_URL` 中库名 `campus_lab_exp5` |
| `Access denied for user 'root'@'localhost'` | `DB_PASSWORD` 错误或未设置 | 修改 `setenv.bat` / `setenv.sh`；确认环境变量在 Tomcat 进程中生效 |
| 中文乱码 | 数据库/连接/JSP 编码不一致 | 数据库 `utf8mb4`；JDBC URL `characterEncoding=utf8`；`CATALINA_OPTS=-Dfile.encoding=UTF-8` |
| 手机打不开，电脑能打开 | 防火墙拦截或不在同一网段 | 放行 8082 入站；确认手机与电脑同一 Wi-Fi；关闭访客网络隔离 |
| WAR 未自动解压 | Tomcat 未完成部署或 `unpackWARs=false` | 查看 `logs/catalina.*.log`；删除旧的 `webapps/campus-lab-equipment/` 目录后重启 |

---

## 9. 一键验证脚本

```powershell
powershell -ExecutionPolicy Bypass -File .\deploy\verify.ps1 -BaseUrl http://localhost:8082/campus-lab-equipment
```

脚本会依次检查 `/health`、未登录跳转、登录页可访问，并输出 PASS/FAIL。
