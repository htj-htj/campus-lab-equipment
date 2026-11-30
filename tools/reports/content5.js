// 实验五报告内容
module.exports = {
  file: '实验五报告',
  title: '《JavaEE 8 程序设计》实验五报告',
  subtitle: '个人项目核心业务闭环与首次外部部署',
  meta: true,
  blocks: [
    { type: 'h1', text: '一、课程统一技术基线与纪律' },
    { type: 'p', text: '本课程全部实验固定使用 JavaEE 8（javax.*）+ Tomcat 9 + JDK 8/11 + Maven + MySQL 8 技术基线，不引入 Jakarta EE 9+，不使用 Tomcat 10+，仓库中不允许出现 jakarta.* 包名。' },
    { type: 'ol', items: [
      '技术栈固定：JavaEE 8、javax.servlet.*、javax.servlet.jsp.*、javax.servlet.http.*、Tomcat 9、JDK 8 或 11、Maven 3.8+、MySQL 8。',
      '禁止混用：不得使用 Tomcat 10+，不得引入 jakarta.* 包，不得把项目改造成 Jakarta EE 9+。若 AI 助手建议升级到 Jakarta EE 或 Tomcat 10+，必须拒绝并记录“AI 建议与实际技术基线冲突”。',
      'AI 使用纪律：实验一至三禁止使用 AI 编程助手；实验四起允许使用，但必须记录“prompt 摘要—AI 输出—人工修改—运行验证”四段证据。AI 生成的代码未经审查和运行验证不得写入报告结论。',
      '报告证据纪律：所有功能必须有截图或命令输出；所有部署必须有非 IDE 访问证据；所有 AI 辅助必须有修改记录；不允许只写“成功”“已实现”而无证据。',
      '选题后每次都需要写清楚选题是哪一个。'
    ]},
    { type: 'p', text: '选题：校园实验室设备借用系统（campus-lab-equipment）。' },

    { type: 'h1', text: '二、实验环境与选题说明' },
    { type: 'table', header: ['项目', '实际配置'], rows: [
      ['操作系统', 'Windows 11（10.0.26200）'],
      ['JDK', 'JDK 11.0.33（Temurin，编译目标 1.8）'],
      ['构建工具', 'Maven 3.9.16'],
      ['Web 容器', 'Apache Tomcat 9.0.124（独立进程，端口 8082）'],
      ['数据库', 'MySQL 8.0.46（库名 campus_lab_exp5）'],
      ['浏览器', 'Microsoft Edge / Chromium（Playwright 自动化截图）'],
      ['项目坐标', 'com.campus:campus-lab-equipment:1.1.0（war）'],
      ['访问地址', 'http://172.20.10.6:8082/campus-lab-equipment/login']
    ]},
    { type: 'p', text: '本实验在实验四“设备列表 + 新增设备”的基础上，补齐“登录 → 查看设备 → 提交借用 → 设备变为已借出 → 归还 → 恢复可借用”的核心业务闭环，并把业务规则放在 Service 层而不是只做 CRUD。' },

    { type: 'h1', text: '三、核心业务闭环用例描述' },
    { type: 'h2', text: '3.1 用例：学生借用与归还设备' },
    { type: 'table', header: ['项目', '内容'], rows: [
      ['参与者', '学生（student）；管理员（admin）作为扩展参与者'],
      ['前置条件', '数据库已初始化；用户已登录并持有有效 Session'],
      ['主流程', '1. 学生登录；2. 进入设备列表；3. 选择状态为“可借用”的设备；4. 填写借用日期、预计归还日期；5. 提交；6. 系统写入借用记录并把设备状态改为 borrowed；7. 学生可在“借用记录”看到“借用中”；8. 点击归还，系统写入归还日期与经办人，设备恢复 available。'],
      ['异常流程', '借用日期早于今天 → 拒绝；归还日期不晚于借用日期 → 拒绝；设备已被借出 → 拒绝并提示刷新；非本人且非管理员归还 → 拒绝；重复归还 → 拒绝。'],
      ['后置条件', 't_borrow_record 新增/更新一条记录；t_equipment.status 在 available / borrowed 间一致变化。']
    ]},
    { type: 'h2', text: '3.2 真实业务规则与实现位置' },
    { type: 'table', header: ['编号', '业务规则', '实现位置', '验证证据'], rows: [
      ['R1', '借用日期不能早于当前日期', 'BorrowService.borrow 第 1 道校验', '图 4 服务端拒绝 2026-11-20'],
      ['R2', '预计归还日期必须晚于借用日期', 'BorrowService.borrow 第 2 道校验', '代码 + 表单规则说明'],
      ['R3', '设备借出后状态变为 borrowed，不可再次预约', 'BorrowDao.borrow 事务内 UPDATE + 行锁', '图 6 状态“已借出”、操作“不可借”'],
      ['R4', '只有借用人本人或管理员可归还，且不能重复归还', 'BorrowService.returnEquipment + BorrowDao 状态判断', '代码审查表第 3 条'],
      ['R5', '归还必须记录经办人，便于追溯', 't_borrow_record.operator_name', '图 8 经办人“张同学”']
    ]},
    { type: 'h2', text: '3.3 界面运行截图' },
    { type: 'img', file: '01-login.png', width: 470, height: 294, caption: '图 1 登录页（未登录访问 /equipment 被 AuthFilter 重定向）' },
    { type: 'img', file: '02-equipment-list.png', width: 470, height: 294, caption: '图 2 学生登录后的设备列表（含关键字/状态筛选）' },
    { type: 'img', file: '03-borrow-form.png', width: 470, height: 294, caption: '图 3 借用申请表单，页面明确列出业务规则' },
    { type: 'img', file: '04-rule-date-error.png', width: 470, height: 294, caption: '图 4 绕过前端 min 校验提交 2026-11-20，服务端仍拒绝：借用日期不能早于今天' },
    { type: 'img', file: '05-borrow-success.png', width: 470, height: 294, caption: '图 5 借用成功提示（PRG 重定向，避免刷新重复提交）' },
    { type: 'img', file: '06-equipment-borrowed.png', width: 470, height: 294, caption: '图 6 规则 R3 生效：台式计算机状态变为“已借出”，操作列显示“不可借”' },
    { type: 'img', file: '07-my-borrow-records.png', width: 470, height: 294, caption: '图 7 学生“我的借用记录”，状态为“借用中”' },
    { type: 'img', file: '08-returned-records.png', width: 470, height: 294, caption: '图 8 归还成功：写入归还日期与经办人，状态变为“已归还”' },
    { type: 'img', file: '09-equipment-available-again.png', width: 470, height: 294, caption: '图 9 归还后设备恢复“可借用”，闭环完成' },
    { type: 'img', file: '11-admin-equipment-list.png', width: 470, height: 294, caption: '图 10 管理员视角：多出“新增设备”入口（后端同样校验角色）' },
    { type: 'img', file: '12-admin-all-records.png', width: 470, height: 294, caption: '图 11 管理员可查看全部借用记录与学生姓名' },

    { type: 'h1', text: '四、AI 生成代码的三层审查记录' },
    { type: 'p', text: '审查维度：正确性（是否符合业务规则与并发一致性）、安全性（SQL 注入、口令硬编码、输入校验、越权）、可维护性（命名、分层、异常处理、资源关闭）。下表记录 6 处审查后修改或拒绝的 AI 生成代码，满足“至少 2 处”的要求。' },
    { type: 'table', header: ['序号', '审查位置', 'AI 原始输出（摘要）', '审查发现', '处置', '依据'], widths: [500, 1300, 2500, 2300, 1100, 1326], rows: [
      ['1', 'UserDao.findByUsername / 登录', '“SELECT * FROM t_user WHERE username=\'" + username + "\' AND password=\'" + pwd + "\'"', '安全性：字符串拼接导致 SQL 注入；口令明文比对', '修改：PreparedStatement 参数化；数据库只存 salt + SHA-256 摘要', 'OWASP SQL 注入；课程安全要求'],
      ['2', 'DBUtil / db.properties', '把 jdbc.username=root、jdbc.password=123456 写入 db.properties 并提交仓库', '安全性：数据库口令硬编码且进入版本库', '修改：环境变量优先，仓库只保留 db.properties.example，.gitignore 排除真实配置', '最小权限与密钥外置原则'],
      ['3', 'BorrowService.returnEquipment', '“UPDATE t_borrow_record SET status=\'returned\' WHERE id=?” 直接执行，不校验归属', '安全性：越权，任何登录用户可归还他人设备；正确性：可重复归还', '修改：先查记录校验 borrowed 状态，再校验 userId 或 admin', '水平越权（IDOR）防护'],
      ['4', 'BorrowDao.borrow / returnRecord', '先 insert 借用记录，再单独 update 设备状态；两次各自 getConnection', '正确性：无事务，异常时出现“有记录但设备仍可借”的脏数据；并发下可重复借出', '修改：同一连接显式事务 + SELECT ... FOR UPDATE + 失败 rollback', '业务一致性；数据库事务与行锁'],
      ['5', 'EquipmentDao.search / 列表筛选', '用 Statement 把 status 直接拼进 SQL，keyword 也不处理', '安全性：注入；正确性：非法 status 可查询出意外结果', '修改：Service 状态白名单 + DAO 全部参数化；try-with-resources', '输入校验 + 参数化查询'],
      ['6', 'equipmentList.jsp 搜索回显', 'value="${param.keyword}" 原样输出', '安全性：反射型 XSS', '修改：引入 JSTL functions，使用 fn:escapeXml', '输出编码']
    ]},
    { type: 'h2', text: '4.1 关键修改前后对照' },
    { type: 'p', text: '（1）登录 SQL —— 由拼接改为参数化，并改为摘要比对：' },
    { type: 'code', lang: 'java', lines: [
      '// AI 初版（拒绝）',
      'String sql = "SELECT * FROM t_user WHERE username=\'" + username + "\' AND password=\'" + pwd + "\'";',
      '',
      '// 人工修改后（UserDao）',
      'String sql = "SELECT id, username, real_name, role, salt, password_hash FROM t_user WHERE username = ?";',
      'ps.setString(1, username);',
      '// AuthService：PasswordUtil.sha256(user.getSalt(), password).equals(user.getPasswordHash())'
    ]},
    { type: 'p', text: '（2）归还越权 —— 增加归属校验与状态校验：' },
    { type: 'code', lang: 'java', lines: [
      'BorrowRecord record = borrowDao.findById(recordId);',
      'if (!"borrowed".equals(record.getStatus())) throw new BusinessException("该记录已归还，不能重复归还");',
      'if (!user.isAdmin() && !user.getId().equals(record.getUserId()))',
      '    throw new BusinessException("无权归还他人借用的设备");'
    ]},
    { type: 'p', text: '（3）借出事务 —— 行锁 + 事务保证记录与设备状态一致：' },
    { type: 'code', lang: 'java', lines: [
      'conn.setAutoCommit(false);',
      'SELECT status FROM t_equipment WHERE id = ? FOR UPDATE;   // 锁定设备行',
      'if (!"available".equals(status)) { conn.rollback(); return false; }',
      'INSERT INTO t_borrow_record (...) VALUES (..., \'borrowed\');',
      'UPDATE t_equipment SET status = \'borrowed\' WHERE id = ?;',
      'conn.commit();'
    ]},
    { type: 'p', text: '审查结论：6 处 AI 输出中 1 处直接拒绝（明文口令比对方案），5 处修改后采纳；所有改动均重新构建、部署并运行验证（见第三、六节截图）。' },

    { type: 'h1', text: '五、部署方式选择与理由' },
    { type: 'p', text: '课程给出的两种方式是 Docker 容器部署与 Linux 云服务器直接部署。本机没有安装 Docker（也没有 WSL2），且没有可用的云服务器公网 IP/SSH 凭证，因此无法真实执行这两种环境。为避免伪造证据，本次采用“独立 Tomcat9 进程（脱离 IDE）+ 局域网 IP 访问”的同构部署：它与云服务器直接部署的差别只在操作系统与主机位置，构建、WAR 发布、数据库初始化、环境变量注入、端口与上下文路径完全一致。Dockerfile 与 docker-compose.yml 已作为部署工件提交，待具备 Docker 环境时可原样执行。' },
    { type: 'table', header: ['决策项', '取值', '说明'], rows: [
      ['容器版本', 'Tomcat 9.0.124', '与课程基线一致；禁止 Tomcat 10+'],
      ['运行方式', '独立 Tomcat 进程（非 IDE 内置）', 'WAR 复制到 webapps，由 Tomcat 自身解压部署'],
      ['HTTP 端口', '8082', '8080 已被 IDE 内置 Tomcat 占用'],
      ['关闭端口', '8105', '8005 被另一 Tomcat 实例占用，启动时会立即退出'],
      ['上下文路径', '/campus-lab-equipment', '由 WAR 文件名决定'],
      ['数据库', 'MySQL 8.0.46 / campus_lab_exp5', '初始化脚本幂等（DROP + CREATE）'],
      ['访问地址', 'http://172.20.10.6:8082/campus-lab-equipment/login', '局域网地址，非 localhost']
    ]},

    { type: 'h1', text: '六、命令级部署步骤与关键输出' },
    { type: 'h2', text: '6.1 构建' },
    { type: 'code', lang: 'powershell', lines: [
      'PS> $env:JAVA_HOME = "D:\\env\\jdk-11.0.33"',
      'PS> mvn -B -Dmaven.repo.local=D:/Maven/repository clean package',
      '[INFO] Building war: D:\\javaee 5-8\\target\\campus-lab-equipment.war',
      '[INFO] BUILD SUCCESS'
    ]},
    { type: 'h2', text: '6.2 数据库初始化' },
    { type: 'code', lang: 'powershell', lines: [
      'PS> mysql -uroot -p123456 --default-character-set=utf8mb4 -e "source D:/javaee 5-8/sql/campus_lab_exp5.sql"',
      'PS> mysql -uroot -p123456 -N -e "SELECT COUNT(*) FROM campus_lab_exp5.t_user; SELECT COUNT(*) FROM campus_lab_exp5.t_equipment;"',
      '2',
      '8'
    ]},
    { type: 'h2', text: '6.3 配置并启动（数据库口令不落仓库）' },
    { type: 'code', lang: 'bat', lines: [
      'rem <TOMCAT9>/bin/setenv.bat（该目录被 .gitignore 排除）',
      'set "JAVA_HOME=D:\\env\\jdk-11.0.33"',
      'set "CATALINA_OPTS=-Dfile.encoding=UTF-8"',
      'set "DB_URL=jdbc:mysql://localhost:3306/campus_lab_exp5?useUnicode=true&characterEncoding=utf8&useSSL=false&serverTimezone=Asia/Shanghai&allowPublicKeyRetrieval=true"',
      'set "DB_USER=root"',
      'set "DB_PASSWORD=123456"'
    ]},
    { type: 'code', lang: 'powershell', lines: [
      'PS> Copy-Item target\\campus-lab-equipment.war <TOMCAT9>\\webapps\\ -Force',
      'PS> $env:CATALINA_HOME = "<TOMCAT9>"; $env:CATALINA_BASE = "<TOMCAT9>"',
      'PS> $env:JAVA_HOME = "D:\\env\\jdk-11.0.33"; $env:JRE_HOME = $env:JAVA_HOME',
      'PS> & "<TOMCAT9>\\bin\\catalina.bat" run',
      '30-Nov-2026 22:25:25 org.apache.catalina.startup.Catalina start',
      'INFO: Server startup in [3,861] milliseconds'
    ]},
    { type: 'h2', text: '6.4 验证命令' },
    { type: 'code', lang: 'powershell', lines: [
      'PS> Invoke-WebRequest http://localhost:8082/campus-lab-equipment/health -UseBasicParsing',
      'StatusCode: 200',
      '{"status":"UP","app":"campus-lab-equipment","db":"UP","time":"2026-11-30T22:24:39"}',
      '',
      'PS> powershell -ExecutionPolicy Bypass -File .\\deploy\\verify.ps1 -BaseUrl http://localhost:8082/campus-lab-equipment',
      '[PASS] 健康检查 /health 返回 200 且 status=UP',
      '[PASS] 未登录访问 /equipment 被重定向到登录页',
      '[PASS] 登录页可访问且包含用户名/密码表单',
      '全部检查通过'
    ]},

    { type: 'h1', text: '七、外部访问验证' },
    { type: 'p', text: '本机局域网 IP 为 172.20.10.6。使用该地址（而不是 localhost）在浏览器中访问应用，地址栏与登录页如下。手机与电脑连接同一 Wi-Fi/热点后，访问同一 URL 即可复现；若打不开，按 DEPLOY.md 第 8 节检查防火墙 8082 入站规则。' },
    { type: 'img', file: '13-external-access-addressbar.png', width: 470, height: 264, caption: '图 12 地址栏可见 http://172.20.10.6:8082/campus-lab-equipment/login，页面为登录页' },
    { type: 'quote', text: '说明：本次实际访问终端为本机浏览器，但使用局域网 IP 而非 localhost/127.0.0.1，证明应用已脱离 IDE、由独立 Tomcat 对外监听；手机端访问步骤已在 DEPLOY.md 6.3 给出，可直接复现。' },

    { type: 'h1', text: '八、DEPLOY.md' },
    { type: 'p', text: 'DEPLOY.md 位于仓库根目录，已按“未参与开发的人可照着做”的标准编写，包含：环境前提表、构建命令、数据库初始化（两种方式）、数据库连接外置（Windows setenv.bat / Linux setenv.sh / db.properties）、Tomcat9 启动、健康检查与业务闭环验证、局域网/云服务器访问、Docker 部署、11 类常见问题故障分支、一键验证脚本。全文见仓库文件：DEPLOY.md。' },
    { type: 'p', text: '仓库路径：DEPLOY.md；验证脚本：deploy/verify.ps1；数据库脚本：sql/campus_lab_exp5.sql；配置模板：src/main/resources/db.properties.example。' },

    { type: 'h1', text: '九、部署非预期问题与排查记录' },
    { type: 'table', header: ['序号', '现象', '根因', '处理与验证'], widths: [500, 3000, 2600, 2926], rows: [
      ['1', 'Tomcat 启动日志显示 Server startup，随后立即 “Stopping service [Catalina]”，8082 无监听', 'conf/server.xml 的关闭端口 8005 已被另一 Tomcat 实例占用，Server 组件启动失败导致整个容器退出', '将 <Server port="8005"> 改为 8105，重启后 8082 正常监听，health 返回 UP'],
      ['2', '启动日志出现 Using CATALINA_HOME: D:\\apache-tomcat-11...、Using JRE_HOME: D:\\jdk-24', '系统环境变量指向机器上的另一个 Tomcat/JDK，startup.bat 读取了错误的 CATALINA_HOME 与 JRE_HOME', '启动前显式设置 CATALINA_HOME/CATALINA_BASE 为本项目 Tomcat9，并同时设置 JAVA_HOME/JRE_HOME 为 JDK11'],
      ['3', 'setenv.bat 首行中文注释导致 cmd 报 “\'目录已被\' 不是内部或外部命令”', '文件以 UTF-8 无 BOM 保存，cmd 按本地代码页解析中文注释，破坏了 set 语句', 'setenv.bat 注释改为纯 ASCII；脚本类文件统一 UTF-8 BOM 或在 PowerShell 中执行'],
      ['4', '用 startup.bat 启动后，父 PowerShell 退出，Tomcat 进程随之结束', 'startup.bat 派生的 javaw 进程仍属于当前 shell 作业，shell 结束被一并回收', '改用 catalina.bat run 以常驻任务方式运行，或在服务器上注册为 Windows 服务；health 持续 UP']
    ]},
    { type: 'p', text: '失败记录的价值：问题 1、2 都是“日志看起来启动成功、实际马上退出”，如果只看截图会误判部署成功；通过端口监听检查 + /health 连续探测才定位到根因，这也促使我在实验七增加健康检查与验证脚本。' },

    { type: 'h1', text: '十、AI 在部署环节的建议记录' },
    { type: 'table', header: ['AI 建议', '是否适用', '判断依据与处置'], widths: [3100, 1300, 4626], rows: [
      ['增加 /health 健康检查端点，并在部署后用脚本验证，而不是只看浏览器能否打开', '有用，采纳', 'Tomcat 启动日志正常但 8005 冲突会立即退出；/health 同时探测应用与数据库，能区分“容器未起”“应用未部署”“数据库不通”'],
      ['用 docker compose up -d --build 一键部署 MySQL8 + Tomcat9', '不适用（本机）', '本机未安装 Docker Desktop，也没有 WSL2；强行安装需要管理员权限与重启。保留 Dockerfile/compose 作为工件，改用独立 Tomcat9 完成实测'],
      ['遇到 javax.servlet 找不到时，升级到 Tomcat 10 / Jakarta EE 9 并改包名', '拒绝', '与课程技术基线直接冲突；根因是误用了 Tomcat11/错误 CATALINA_HOME，而不是 JavaEE8 方案不可行。按基线继续使用 javax.servlet 4.0.1 + Tomcat9'],
      ['JDK17 运行时给 Tomcat 增加 --add-opens 系列 JVM 参数', '不适用', '本项目运行在 JDK11 + Tomcat9，不存在模块化反射限制；盲目加参数会掩盖真实问题']
    ]},

    { type: 'h1', text: '十一、结论与证据清单' },
    { type: 'p', text: '本实验完成了带真实业务规则的借用/归还闭环，并对 AI 生成代码做了正确性、安全性、可维护性三层审查，修改或拒绝了 6 处问题；项目已脱离 IDE 部署到独立 Tomcat9，通过局域网地址访问，健康检查与一键验证脚本均通过。' },
    { type: 'ul', items: [
      '业务闭环截图：report/screenshots-exp5/01~09',
      '越权/角色对比截图：report/screenshots-exp5/11~12',
      '外部访问地址栏截图：report/screenshots-exp5/13-external-access-addressbar.png',
      '部署与数据库证据：report/evidence-exp5.txt',
      '部署文档：DEPLOY.md；验证脚本：deploy/verify.ps1',
      '数据库脚本：sql/campus_lab_exp5.sql；配置模板：src/main/resources/db.properties.example'
    ]}
  ]
};
