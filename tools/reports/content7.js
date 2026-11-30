// 实验七报告内容
module.exports = {
  file: '实验七报告',
  title: '《JavaEE 8 程序设计》实验七报告',
  subtitle: '双向部署确认与个人项目部署加固',
  meta: true,
  blocks: [
    { type: 'h1', text: '一、课程统一技术基线与纪律' },
    { type: 'ol', items: [
      '技术栈固定：JavaEE 8、javax.servlet.*、javax.servlet.jsp.*、javax.servlet.http.*、Tomcat 9、JDK 8 或 11、Maven 3.8+、MySQL 8。',
      '禁止混用：不使用 Tomcat 10+，不引入 jakarta.*，不改造成 Jakarta EE 9+；AI 若建议升级必须拒绝并记录冲突。',
      'AI 使用纪律：记录“prompt 摘要—AI 输出—人工修改—运行验证”四段证据。',
      '报告证据纪律：所有功能、部署、AI 辅助都要有截图或命令输出。',
      '选题：校园实验室设备借用系统（campus-lab-equipment）。'
    ]},

    { type: 'h1', text: '二、双向部署状态确认' },
    { type: 'table', header: ['方向', '对象', '结果', '证据'], widths: [1500, 2500, 2300, 2726], rows: [
      ['我部署搭档项目', '搭档仓库【待补充姓名/URL】', '演练成功；正式搭档项目【待补充】', '干净 clone → 构建 → 部署到 /campus-lab-equipment-partner → health UP（report/evidence-exp6.txt、图 1）'],
      ['搭档部署我的项目', '搭档【待补充姓名】', '【待补充：成功 / 部分成功 / 未成功】', '搭档部署记录 / issue 链接 / 截图【待补充】']
    ]},
    { type: 'p', text: '搭档部署我的项目的结果：【待补充：成功/部分成功/未成功，说明……】。为避免伪造签名，以下确认栏留待搭档本人填写：' },
    { type: 'table', header: ['确认项', '内容'], rows: [
      ['搭档姓名', '【待补充】'],
      ['部署环境（OS / JDK / Tomcat / MySQL）', '【待补充】'],
      ['部署结果', '【成功 / 部分成功 / 未成功】'],
      ['遇到的问题与解决', '【待补充】'],
      ['搭档签名 / 日期', '【待补充】']
    ]},
    { type: 'img', file: '14-partner-rehearsal-login.png', width: 470, height: 294, caption: '图 1 本机干净 clone 演练部署成功（正式搭档证据待补充）' },

    { type: 'h1', text: '三、两项部署加固：加固前 → 加固措施 → 加固后验证' },
    { type: 'h2', text: '3.1 加固一：数据库口令/连接信息外置' },
    { type: 'table', header: ['阶段', '内容'], widths: [1400, 7626], rows: [
      ['加固前问题', '实验四的 src/main/resources/db.properties 被提交进仓库，内含 jdbc.username=root、jdbc.password=123456，且库名仍是 campus_lab_exp4；任何人克隆仓库即可得到数据库口令。'],
      ['加固措施', '（1）删除仓库中的 db.properties；（2）DBUtil 改为“JVM 系统属性 > 环境变量 > db.properties > 默认值”优先级，缺配置时明确报错；（3）仓库只保留 db.properties.example；（4）.gitignore 排除真实配置；（5）Tomcat 通过 bin/setenv.bat 注入 DB_URL/DB_USER/DB_PASSWORD。'],
      ['加固后验证', '重新执行 mvn clean package，WAR 内仅存在 WEB-INF/classes/db.properties.example，不含真实 db.properties（report/evidence-exp7.txt）；仅依赖 setenv.bat 环境变量的 Tomcat 启动后 /health 返回 {"status":"UP","db":"UP"}。']
    ]},
    { type: 'code', lang: 'java', lines: [
      '// DBUtil：配置优先级（节选）',
      'String value = System.getProperty(propKey);',
      'if (isBlank(value)) value = System.getenv(envKey);',
      'if (isBlank(value)) value = props.getProperty(propKey);',
      'if (isBlank(value)) value = defaultValue;'
    ]},
    { type: 'h2', text: '3.2 加固二：健康检查端点 + 部署后验证脚本' },
    { type: 'table', header: ['阶段', '内容'], widths: [1400, 7626], rows: [
      ['加固前问题', '实验五部署时只凭“Tomcat 打印 Server startup”和浏览器能否打开判断成功；实际曾出现 8005 冲突导致容器启动后立即退出，属于“看似成功、实际失败”。'],
      ['加固措施', '新增 HealthServlet 映射 /health：执行 SELECT 1，返回 200/503 与 UP/DOWN，不泄露连接串；新增 deploy/verify.ps1，自动检查健康状态、未登录跳转、登录页表单。'],
      ['加固后验证', 'verify.ps1 输出 3 项 PASS、0 项 FAIL，退出码 0（report/evidence-exp7.txt）；数据库停止时 /health 返回 503 且 db=DOWN，可区分“应用未起”和“数据库不通”。']
    ]},
    { type: 'code', lang: 'text', lines: [
      '验证目标: http://localhost:8082/campus-lab-equipment',
      '[PASS] 健康检查 /health 返回 200 且 status=UP',
      '[PASS] 未登录访问 /equipment 被重定向到登录页',
      '[PASS] 登录页可访问且包含用户名/密码表单',
      '全部检查通过 (http://localhost:8082/campus-lab-equipment)'
    ]},
    { type: 'h2', text: '3.3 加固三（附加）：Docker 一键启动与故障分支' },
    { type: 'p', text: '补充 Dockerfile（tomcat:9.0-jdk11-temurin + ROOT.war）与 docker-compose.yml（MySQL8 健康检查 + 首次启动自动执行 SQL + 应用依赖 db 健康），数据库口令通过 .env 注入；DEPLOY.md 新增 11 类故障分支（端口冲突、数据库连接失败、Tomcat 版本错误、WAR 未解压、上下文路径错误、JSTL/编码等）。本机无 Docker/WSL2，compose 未实际运行，仅作为可复现工件提交，报告中不宣称已验证。' },

    { type: 'h1', text: '四、最终部署工件清单（均对应仓库实际文件）' },
    { type: 'table', header: ['序号', '工件', '仓库路径', '用途/状态'], widths: [500, 2200, 3600, 2726], rows: [
      ['1', 'Dockerfile', 'Dockerfile', '基于 Tomcat9/JDK11 镜像部署 WAR（未在本机执行）'],
      ['2', 'docker-compose.yml', 'docker-compose.yml', 'MySQL8 + 应用一键启动，含健康检查与数据卷'],
      ['3', '部署文档', 'DEPLOY.md', '环境、构建、DB、启动、验证、故障分支'],
      ['4', '数据库初始化脚本', 'sql/campus_lab_exp5.sql', '建库建表 + 演示账号 + 业务字段'],
      ['5', '配置模板', 'src/main/resources/db.properties.example', '本地开发配置模板'],
      ['6', '环境变量模板', '.env.example', 'Docker 部署口令与端口模板'],
      ['7', '验证脚本', 'deploy/verify.ps1', '健康检查 + 登录拦截 + 登录页 3 项自动检查'],
      ['8', '证据日志', 'report/evidence-exp5.txt / exp6.txt / exp7.txt', '构建、部署、加固验证命令输出']
    ]},

    { type: 'h1', text: '五、部署决策说明（300—500 字）' },
    { type: 'p', text: '最终选择“独立 Tomcat9 + WAR + 外部 MySQL8”的部署方式，而不是把应用嵌进 IDE 或改成 Spring Boot。原因是课程基线固定为 JavaEE8（javax.*）与 Tomcat9，WAR 是这一技术栈最自然、最可审查的交付物：构建产物单一，复制到 webapps 即可部署，上下文路径与 WAR 文件名一一对应，出问题可以直接查看 catalina 日志与 webapps 解压目录。该方式适合教学、课程设计、内网实验室管理等场景，服务器只需 JDK 与 Tomcat，资源占用低，排障路径清晰。它不适合需要弹性扩容、频繁滚动发布或强隔离的多租户生产系统；这类场景更适合容器编排。正因如此，我同时提交了 Dockerfile 与 docker-compose.yml，作为有 Docker 环境时的替代路径，但本机缺少 Docker/WSL2，未将其作为验证结论。坚持 JavaEE8 + Tomcat9 而非升级，是因为课程明确禁止 jakarta.* 与 Tomcat10+；Servlet/JSP/Filter/Session 的核心能力在这套基线上完全够用，升级只会引入包名迁移与容器不兼容风险，对教学目标没有收益。' },

    { type: 'h1', text: '六、AI 辅助加固记录与兼容性判断' },
    { type: 'table', header: ['AI 建议', '兼容性判断', '处置与验证'], widths: [3300, 2500, 3226], rows: [
      ['把数据库口令改为环境变量，并增加健康检查接口用于部署验证', '与 JavaEE8/Tomcat9 完全兼容：只用到 Servlet 与 JDBC，不依赖任何 Jakarta API', '采纳；/health 与 setenv.bat 已上线，verify.ps1 三项 PASS'],
      ['使用 Spring Boot Actuator 的 /actuator/health 替代自写健康检查', '不兼容：Spring Boot 3 基于 Jakarta EE 9+，需要 Tomcat10+/jakarta.*，违反基线', '拒绝；改为 30 行的 HealthServlet，零新增依赖'],
      ['把 javax.servlet 全量替换为 jakarta.servlet，升级 Tomcat10 以获得长期支持', '与课程基线直接冲突', '拒绝并记录“AI 建议与实际技术基线冲突”；继续 javax.servlet 4.0.1'],
      ['在 setenv.bat 中保留中文注释以便阅读', '与 cmd 代码页不兼容：UTF-8 无 BOM 的中文注释被按 GBK 解析，导致脚本报错', '修改：setenv.bat 注释改为 ASCII；PowerShell 脚本改存 UTF-8 BOM'],
      ['用 docker compose 一键起 MySQL 与应用', '技术方案本身兼容（镜像仍为 Tomcat9/JDK11），但本机无 Docker', '作为工件保留，不写入“已验证”结论']
    ]},

    { type: 'h1', text: '七、小结' },
    { type: 'p', text: '本实验完成了配置外置、健康检查与验证脚本、Docker 工件与故障分支三类加固；两项核心加固均有“加固前问题—措施—加固后验证”证据。双向部署中，本机干净 clone 演练已成功，正式搭档互部署与签名证据待取得搭档信息后补充，不以推测替代证据。' }
  ]
};
