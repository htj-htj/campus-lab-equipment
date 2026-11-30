// 实验八报告内容
module.exports = {
  file: '实验八报告',
  title: '《JavaEE 8 程序设计》实验八报告',
  subtitle: 'GitHub 最终项目提交与课程总结',
  meta: true,
  blocks: [
    { type: 'h1', text: '一、课程统一技术基线与纪律' },
    { type: 'ol', items: [
      '技术栈固定：JavaEE 8、javax.servlet.*、javax.servlet.jsp.*、javax.servlet.http.*、Tomcat 9、JDK 8 或 11、Maven 3.8+、MySQL 8。',
      '禁止混用：不使用 Tomcat 10+，不引入 jakarta.*，不改造成 Jakarta EE 9+；AI 若建议升级必须拒绝并记录。',
      'AI 使用纪律：记录“prompt 摘要—AI 输出—人工修改—运行验证”四段证据。',
      '报告证据纪律：所有功能、部署、AI 辅助都要有截图或命令输出。',
      '选题：校园实验室设备借用系统（campus-lab-equipment）。'
    ]},

    { type: 'h1', text: '二、最终 GitHub 仓库检查清单' },
    { type: 'table', header: ['检查项', '要求', '状态', '证据/说明'], widths: [1800, 3300, 900, 3026], rows: [
      ['README.md', '项目简介、技术栈（JavaEE8/javax.*/Tomcat9/MySQL8）、核心功能、本地启动、部署入口', '通过', '仓库根目录 README.md，末尾链接 DEPLOY.md'],
      ['DEPLOY.md', '可从零复现，至少经过搭档或教师一次独立验证', '部分通过', '文档已完成并经本机干净 clone 演练；搭档独立验证【待补充】'],
      ['源代码分层', 'entity/dao/service/servlet/filter/util 完整，无“只在报告中存在”的文件', '通过', 'src/main/java/com/campus/lab/ 六层；JSP 位于 WEB-INF/jsp'],
      ['数据库脚本', '初始化脚本入库', '通过', 'sql/campus_lab_exp5.sql（建库、三表、演示账号）'],
      ['配对部署证据', 'README“配对部署验证”小节 + 搭档记录/issue/截图', '待补充', 'README 已设小节；搭档姓名与环境【待补充】'],
      ['有意义 commit', '不少于 15 次（merge/docs 类不计入核心）', '部分通过（核心 8 次 / 共 14 次）', 'feat/chore/build/test 类 8 次；docs（实验报告）4 次不计入核心；需继续按功能拆分提交补足至 15 次核心提交'],
      ['无 jakarta.*', '不得出现 jakarta 包名、Tomcat10+ 配置或 Jakarta 依赖', '通过', 'pom.xml 仅有禁止性注释；src 下 0 处 jakarta import；Tomcat 为 9.0.124']
    ]},
    { type: 'code', lang: 'text', lines: [
      '# 版本基线核验',
      'pom.xml: javax.servlet-api 4.0.1 / javax.servlet.jsp-api 2.3.3 / javax.servlet:jstl 1.2',
      'Tomcat: Apache Tomcat/9.0.124',
      'JDK: 11.0.33（maven.compiler.source/target=1.8）',
      'src 下 jakarta.* import 数量: 0'
    ]},

    { type: 'h1', text: '三、项目演示截图' },
    { type: 'p', text: '演示路径：登录 → 设备列表 → 借用（业务规则生效）→ 借用记录 → 归还。' },
    { type: 'img', file: '01-login.png', width: 470, height: 294, caption: '图 1 登录页（未登录访问受保护页面自动跳转）' },
    { type: 'img', file: '02-equipment-list.png', width: 470, height: 294, caption: '图 2 核心功能：设备列表与关键字/状态筛选' },
    { type: 'img', file: '04-rule-date-error.png', width: 470, height: 294, caption: '图 3 业务规则生效：借用日期早于今天被服务端拒绝' },
    { type: 'img', file: '06-equipment-borrowed.png', width: 470, height: 294, caption: '图 4 业务规则生效：借出后设备变为“已借出”，不可再次借用' },
    { type: 'img', file: '08-returned-records.png', width: 470, height: 294, caption: '图 5 归还记录包含归还日期与经办人' },

    { type: 'h1', text: '四、AI 使用总结报告（500—800 字）' },
    { type: 'p', text: '在实验四至七中，我最信任 AI 的三类输出是：模板化的实体/DTO 与 JSP 表单骨架、重复性的 DAO 映射代码、以及部署报错的初步归因。这些任务模式固定、可立即用编译和页面验证，AI 能显著减少敲键时间。我最不信任的是涉及权限、事务、安全边界与版本迁移的建议：AI 很自然地给出字符串拼接 SQL、明文口令、只按主键更新而不校验归属、两条独立 SQL 完成“记录 + 状态”更新，这些代码“看起来能跑”，却会在并发或越权场景出错。版本问题上，AI 多次建议升级 Tomcat10 或改成 jakarta.servlet 来“彻底解决”，这与课程基线冲突，我用 pom.xml 与 Tomcat 启动日志即可识别并拒绝。' },
    { type: 'p', text: '我形成的个人流程是“AI 生成 → 分层审查 → 运行验证 → 记录证据”。生成前先限定技术栈与输入输出；生成后先看正确性（业务规则、事务边界、并发），再看安全性（注入、口令、越权、输入校验），最后看可维护性（命名、分层、异常、资源关闭）。审查通过也不直接采信：必须重新 mvn package、部署到独立 Tomcat9，用真实账号走完借用/归还闭环，必要时用绕过前端校验的方式验证服务端规则；最后把修改前后代码、截图、命令输出写入报告。实验五的 6 处审查、实验七的 4 项加固都是按这个流程完成的。' },
    { type: 'p', text: '如果给下一届学生一条最重要的警告：不要用“页面能打开”证明“部署成功”，也不要用“AI 说可以”证明“代码正确”。JavaEE8 的坑往往在版本与运行环境（CATALINA_HOME、JDK、8005/8080 端口、WAR 名对应的上下文路径），安全漏洞则藏在 AI 最顺手的拼接 SQL 与缺失的归属校验里。先建立可重复的验证脚本和健康检查，再谈功能。' },

    { type: 'h1', text: '五、配对部署反思（300—500 字）' },
    { type: 'p', text: '部署干净 clone 的演练暴露了我此前忽略的两个问题。第一，我默认“本机环境”是普适的：JDK24、Tomcat11 的残留环境变量会让新实例启动到一半就退出，而日志前半段仍然显示成功；因此部署文档必须显式写清 JAVA_HOME、JRE_HOME、CATALINA_HOME、端口占用与预期输出。第二，我把“WAR 名”当成无关紧要的细节，但上下文路径完全由它决定，改名就会导致 404，必须在文档中给出对照示例。' },
    { type: 'p', text: '对“部署文档可复现性”的理解也从“步骤齐全”变成“每一步都能被验证”：要有预期输出、失败分支、健康检查和自动化脚本，最好由没有参与开发的人独立走一遍。我的 DEPLOY.md 因此从命令清单升级为包含 11 类故障分支与 verify.ps1 的操作手册。搭档互部署部分尚缺真实搭档信息，我没有用推测填充，而是保留待补充项，等取得仓库与环境后按同一流程补齐证据。' },

    { type: 'h1', text: '六、课程总结：固定 JavaEE8 技术栈下 AI 辅助编程的最大帮助与最大风险' },
    { type: 'p', text: '最大的帮助是“降低机械成本、加快反馈”：实体、DAO 映射、JSP 表单、Dockerfile、部署文档骨架都能快速起草，让我把时间放在业务规则、事务一致性和权限边界上；遇到报错时，AI 也能提供排查方向（如 CATALINA_HOME、端口占用、字符编码）。最大的风险是“看似正确的默认答案”：AI 倾向选择更流行的技术（Tomcat10/Jakarta、Spring Boot 3）和更短的代码（拼接 SQL、无事务更新），如果缺少版本基线与安全审查，就会把项目带离课程要求，甚至引入注入与越权漏洞。固定 JavaEE8 反而提供了一个很好的训练场：技术不再漂移，判断力成为核心。我的结论是：AI 可以写第一版，但版本、权限、事务、部署这四类决定必须由人审查并用运行证据确认。' },

    { type: 'h1', text: '七、仓库 URL 与最终 commit' },
    { type: 'table', header: ['项目', '内容'], rows: [
      ['GitHub 仓库 URL', '【待补充：提交后填写；确保 public 或已添加教师为 collaborator】'],
      ['最终 commit 哈希', '见 git log -1 HEAD；报告提交前为 7405bd1'],
      ['报告与证据目录', 'report/（四份 md/docx、screenshots-exp5、evidence-exp*.txt）'],
      ['部署文档', 'DEPLOY.md'],
      ['验证脚本', 'deploy/verify.ps1']
    ]},
    { type: 'p', text: '提交前自检命令：' },
    { type: 'code', lang: 'bash', lines: [
      'git log --oneline | wc -l          # 提交次数（≥15）',
      'git grep -n "jakarta" -- src pom.xml   # 仅允许禁止性注释，不允许 import/依赖',
      'mvn -B clean package               # BUILD SUCCESS',
      'powershell -File deploy/verify.ps1 # 全部检查通过'
    ]}
  ]
};
