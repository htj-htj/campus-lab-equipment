// 实验六报告内容
module.exports = {
  file: '实验六报告',
  title: '《JavaEE 8 程序设计》实验六报告',
  subtitle: '配对编程与搭档项目的首次部署',
  meta: true,
  blocks: [
    { type: 'h1', text: '一、课程统一技术基线与纪律' },
    { type: 'ol', items: [
      '技术栈固定：JavaEE 8、javax.servlet.*、javax.servlet.jsp.*、javax.servlet.http.*、Tomcat 9、JDK 8 或 11、Maven 3.8+、MySQL 8。',
      '禁止混用：不得使用 Tomcat 10+，不得引入 jakarta.* 包，不得改造成 Jakarta EE 9+；AI 若建议升级必须拒绝并记录冲突。',
      'AI 使用纪律：实验四起允许使用，但必须记录“prompt 摘要—AI 输出—人工修改—运行验证”四段证据。',
      '报告证据纪律：功能有截图或命令输出；部署有非 IDE 访问证据；AI 辅助有修改记录。',
      '选题：校园实验室设备借用系统（campus-lab-equipment）。'
    ]},
    { type: 'quote', text: '重要说明：截至本报告生成时，尚未取得搭档的 GitHub 仓库地址、DEPLOY.md 与姓名。为避免编造证据，本报告用“从本仓库 HEAD 干净 clone”作为同构部署演练对象，完整执行了与搭档部署完全相同的流程（clone → 构建 → 初始化数据库 → 部署 → 访问）。涉及搭档姓名、仓库、提问与签名的字段以【待补充】标注，取得信息后按同样步骤替换即可。' },

    { type: 'h1', text: '二、部署环境描述' },
    { type: 'table', header: ['项目', '配置'], rows: [
      ['操作系统', 'Windows 11（10.0.26200）'],
      ['JDK', 'JDK 11.0.33（Temurin）'],
      ['Maven', '3.9.16'],
      ['Tomcat 9', '9.0.124（独立进程，HTTP 8082 / 关闭 8105）'],
      ['MySQL', '8.0.46'],
      ['容器运行时', '未使用（本机无 Docker/WSL2）'],
      ['部署上下文', '/campus-lab-equipment-partner（由 WAR 文件名决定）'],
      ['访问地址', 'http://172.20.10.6:8082/campus-lab-equipment-partner/login']
    ]},

    { type: 'h1', text: '三、部署前预判的三个卡点 vs 实际卡点' },
    { type: 'table', header: ['序号', '预判卡点', '预判依据', '实际情况', '结果'], widths: [500, 2200, 2400, 2700, 1226], rows: [
      ['1', 'JDK 版本不一致：机器默认 JDK24，项目 source/target 1.8', '本机 java -version 为 24，Tomcat 启动日志曾显示 JRE_HOME=D:\\jdk-24', '构建需要显式设置 JAVA_HOME=JDK11；Tomcat 还需同时设置 JRE_HOME，否则仍用 JDK24', '命中'],
      ['2', 'Tomcat CATALINA_HOME 指向其它版本、8005/8080 端口被占用', '机器上同时存在 Tomcat9 与 Tomcat11，8080/8081 已被 IDE 与旧实例占用', '首次启动读取了 Tomcat11 的 CATALINA_HOME；修正后又因 8005 被占用启动后立即退出', '命中且更严重'],
      ['3', 'WAR 名决定上下文路径，数据库脚本与口令可能对不上', 'DEPLOY.md 约定 campus-lab-equipment.war；DB 口令通过环境变量注入', '重命名 WAR 为 campus-lab-equipment-partner.war 后上下文变为 /campus-lab-equipment-partner；数据库复用已初始化的 campus_lab_exp5，未失败', '部分命中']
    ]},

    { type: 'h1', text: '四、从 clone 到访问成功的完整命令与关键输出' },
    { type: 'p', text: '以下命令均在本机实际执行，输出节选见 report/evidence-exp6.txt。' },
    { type: 'h2', text: '4.1 干净 clone' },
    { type: 'code', lang: 'powershell', lines: [
      'PS> git clone "D:\\javaee 5-8" "D:\\javaee 5-8\\.partner-rehearsal\\repo2"',
      "Cloning into 'D:\\javaee 5-8\\.partner-rehearsal\\repo2'...",
      'done.',
      'PS> git -C .partner-rehearsal\\repo2 log --oneline -1',
      '018d5c9 test: 增加部署验证脚本与核心业务闭环运行截图',
      'PS> git -C .partner-rehearsal\\repo2 status --porcelain   # 0 个未提交变更，工作区干净'
    ]},
    { type: 'h2', text: '4.2 构建' },
    { type: 'code', lang: 'powershell', lines: [
      'PS> $env:JAVA_HOME = "D:\\env\\jdk-11.0.33"',
      'PS> mvn -B -Dmaven.repo.local=D:/Maven/repository -f .partner-rehearsal\\repo2\\pom.xml clean package',
      '[INFO] Building war: ...\\repo2\\target\\campus-lab-equipment.war',
      '[INFO] BUILD SUCCESS',
      '[INFO] Total time:  3.912 s'
    ]},
    { type: 'h2', text: '4.3 部署与访问' },
    { type: 'code', lang: 'powershell', lines: [
      'PS> Copy-Item .partner-rehearsal\\repo2\\target\\campus-lab-equipment.war <TOMCAT9>\\webapps\\campus-lab-equipment-partner.war',
      'PS> Invoke-WebRequest http://localhost:8082/campus-lab-equipment-partner/health -UseBasicParsing',
      '{"status":"UP","app":"campus-lab-equipment","db":"UP","time":"2026-11-30T22:28:58"}'
    ]},
    { type: 'img', file: '14-partner-rehearsal-login.png', width: 470, height: 294, caption: '图 1 演练部署访问成功：/campus-lab-equipment-partner/login（局域网 IP）' },
    { type: 'p', text: '结论：在“只依据 DEPLOY.md + 仓库代码”的条件下，干净 clone 可以在 4 秒内完成构建、复制 WAR 后自动部署并通过健康检查，说明当前文档具备基本的可复现性。正式搭档仓库取得后，需重新执行本节并替换证据。' },

    { type: 'h1', text: '五、向搭档提问的记录（模板，待补充）' },
    { type: 'p', text: '本次演练未出现需要向他人提问的阻塞点；若部署正式搭档项目时失败，按以下顺序记录：' },
    { type: 'table', header: ['时间', '卡点/报错', '已自查内容', '向搭档提出的问题', '搭档回复/解决路径'], widths: [1200, 2200, 2200, 2200, 1226], rows: [
      ['【待补充】', '【示例：启动 404，WAR 名为 xxx】', '【已核对 webapps、catalina 日志、上下文路径】', '【示例：请问项目部署后的上下文路径是 /xxx 吗？】', '【待补充】']
    ]},

    { type: 'h1', text: '六、对 DEPLOY.md 的可复现性评分与改进建议' },
    { type: 'p', text: '评分：4 / 5 分。扣分原因：文档虽然覆盖了环境、构建、数据库、启动、验证与故障分支，但部分步骤只给命令、未给“预期输出”，并且对“WAR 改名导致上下文路径变化”只做了原则说明，没有给出改名后的完整示例。' },
    { type: 'h2', text: '改进建议（至少 2 条）' },
    { type: 'ol', items: [
      '为每个关键命令补充“预期输出”块：例如 mvn 的 BUILD SUCCESS、数据库 COUNT 为 2/8、health 的 JSON、Tomcat 的 Server startup in [...] ms，方便部署者判断每一步是否真的成功。',
      '补充“WAR 改名 / 上下文路径”完整示例：明确 context path = WAR 文件名，给出将 campus-lab-equipment.war 改名为 campus-lab-equipment-partner.war 后，URL 应变为 /campus-lab-equipment-partner/login 的对照。',
      '补充 JDK/Tomcat 安装与版本核验命令（java -version、catalina version），以及在 Windows 上同时设置 JAVA_HOME 与 JRE_HOME 的说明。',
      '补充数据库账号权限与口令重置步骤，避免部署者只有 root 口令错误时无从下手。'
    ]},
    { type: 'p', text: '说明：以上建议已部分回写到当前仓库 DEPLOY.md（预期输出、上下文路径、故障分支），下一轮将补充安装与权限章节。' },

    { type: 'h1', text: '七、以用户身份使用后的产品视角反馈' },
    { type: 'p', text: '以“第一次使用该系统的学生”身份完成登录 → 筛选设备 → 借用 → 查看记录 → 归还后，记录以下产品层问题（不涉及代码实现）：' },
    { type: 'table', header: ['场景', '困惑/不合理点', '产品建议'], widths: [2000, 3500, 3526], rows: [
      ['登录', '页面直接展示演示账号，真实上线会暴露管理员入口', '演示环境保留，生产环境改为初始化后强制改密'],
      ['借用申请', '只有借用/归还日期，没有借用时长上限与用途说明', '增加“最长借用天数”校验与用途字段，便于实验室审批'],
      ['借用记录', '归还按钮点击即生效，没有二次确认，容易误操作', '增加确认弹窗，并显示“归还后设备将立即变为可借”'],
      ['逾期', '预计归还日期只做记录，逾期没有醒目标识或提醒', '列表对逾期记录标红，并提供到期提醒/续借入口'],
      ['设备列表', '设备较多时没有分页，只靠筛选', '增加分页或按实验室分组，提升可浏览性'],
      ['管理员新增', '没有设备编号/二维码，同名设备难以区分', '增加资产编号与二维码，借用时可扫码定位']
    ]},

    { type: 'h1', text: '八、AI 辅助排查记录' },
    { type: 'table', header: ['AI 建议', '是否适用于 JavaEE8/Tomcat9', '我的处置'], widths: [3600, 2200, 3226], rows: [
      ['“启动日志正常但端口不监听，先检查 CATALINA_HOME 是否指向了另一个 Tomcat，并检查 8005 是否被占用”', '适用', '采纳；定位到 CATALINA_HOME 指向 Tomcat11、8005 被旧实例占用，改为 8105 后启动成功'],
      ['“把项目升级到 Tomcat10 + jakarta.servlet 以解决找不到 javax.servlet 的问题”', '不适用，违反基线', '拒绝；真正原因是误用了 Tomcat11 的 CATALINA_HOME，纠正环境后 javax.servlet 正常工作'],
      ['“用 docker compose up -d 一键起 MySQL 和应用”', '技术可行但本机不适用', '本机无 Docker/WSL2，改用独立 Tomcat9 实测；compose 文件保留为工件']
    ]},

    { type: 'h1', text: '九、小结' },
    { type: 'p', text: '本次演练验证了“干净 clone → 构建 → 部署 → 健康检查”的最小可复现链路，也提前暴露了 JDK/Tomcat 多版本共存、端口冲突、上下文路径三类真实卡点。正式搭档部署时，将以其 DEPLOY.md 为唯一依据，不修改对方源码；所有命令与输出、提问记录继续追加到本报告。' }
  ]
};
