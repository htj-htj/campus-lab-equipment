-- ============================================================
-- 校园实验室设备借用系统 —— 实验五核心业务闭环数据库脚本
-- MySQL 8.0 / utf8mb4
-- 技术基线: JavaEE8 + Tomcat9 + JDK8/11 + MySQL8
-- 核心表: t_user(用户) / t_equipment(设备) / t_borrow_record(借用记录)
-- 真实业务规则由 BorrowService 保证，本脚本负责表结构与初始账号。
-- ============================================================

DROP DATABASE IF EXISTS campus_lab_exp5;
CREATE DATABASE campus_lab_exp5 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE campus_lab_exp5;

-- ------------------------------------------------------------
-- 用户表：只保存加盐 SHA-256 摘要，不保存明文口令
-- ------------------------------------------------------------
CREATE TABLE t_user (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    username      VARCHAR(50)  NOT NULL UNIQUE COMMENT '登录名',
    real_name     VARCHAR(50)  NOT NULL COMMENT '姓名',
    role          VARCHAR(20)  NOT NULL DEFAULT 'student' COMMENT 'student/admin',
    salt          VARCHAR(32)  NOT NULL COMMENT '口令盐',
    password_hash VARCHAR(64)  NOT NULL COMMENT 'SHA-256(salt+password)',
    create_time   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统用户表';

-- 演示账号：
--   admin   / admin123   （管理员）
--   student / 123456     （学生）
-- 摘要与 Java PasswordUtil.sha256(salt+raw) 算法一致。
INSERT INTO t_user (username, real_name, role, salt, password_hash) VALUES
('admin',   '系统管理员', 'admin',   'a1b2c3', SHA2(CONCAT('a1b2c3', 'admin123'), 256)),
('student', '张同学',     'student', 's1a2l3', SHA2(CONCAT('s1a2l3', '123456'), 256));

-- ------------------------------------------------------------
-- 设备表
-- ------------------------------------------------------------
CREATE TABLE t_equipment (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    eq_name       VARCHAR(100) NOT NULL COMMENT '设备名称',
    model         VARCHAR(100) COMMENT '型号',
    lab_name      VARCHAR(100) COMMENT '所属实验室',
    status        VARCHAR(20)  NOT NULL DEFAULT 'available' COMMENT 'available/borrowed/maintenance',
    purchase_date DATE COMMENT '购置日期',
    remark        VARCHAR(255) COMMENT '备注',
    create_time   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='实验室设备表';

INSERT INTO t_equipment (eq_name, model, lab_name, status, purchase_date, remark) VALUES
('台式计算机', 'Dell OptiPlex 7090',  '软件实验室A301', 'available',   '2023-09-01', 'i7-11700/16G/512G'),
('服务器',     'HP ProLiant DL360',    '软件实验室A301', 'available',   '2023-09-01', '2U 机架式'),
('交换机',     'Cisco Catalyst 2960',  '网络实验室B205', 'available',   '2023-03-01', '24口 千兆'),
('路由器',     'Huawei AR2220',        '网络实验室B205', 'available',   '2023-03-01', '企业级'),
('示波器',     'Tektronix TBS2000',    '硬件实验室C108', 'available',   '2022-11-01', '数字存储示波器'),
('万用表',     'Fluke 15B+',           '硬件实验室C108', 'maintenance', '2022-11-01', '送修中'),
('热成像仪',   'FLIR E8-XT',           '硬件实验室C108', 'available',   '2024-06-01', '红外热成像'),
('开发板',     'STM32F407 Discovery',  '嵌入式实验室D210','available',  '2024-03-01', '教学套件');

-- ------------------------------------------------------------
-- 借用记录表：借出/归还事务由 BorrowDao 维护
-- ------------------------------------------------------------
CREATE TABLE t_borrow_record (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    equipment_id  INT          NOT NULL COMMENT '设备ID',
    user_id       INT          NOT NULL COMMENT '借用人ID',
    borrow_date   DATE         NOT NULL COMMENT '借用日期',
    due_date      DATE         NOT NULL COMMENT '预计归还日期',
    return_date   DATE         NULL COMMENT '实际归还日期',
    status        VARCHAR(20)  NOT NULL DEFAULT 'borrowed' COMMENT 'borrowed/returned',
    operator_id   INT          NULL COMMENT '归还经办人ID',
    operator_name VARCHAR(50)  NULL COMMENT '归还经办人姓名（追溯用）',
    create_time   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_borrow_equipment FOREIGN KEY (equipment_id) REFERENCES t_equipment(id),
    CONSTRAINT fk_borrow_user      FOREIGN KEY (user_id)      REFERENCES t_user(id),
    INDEX idx_borrow_user (user_id),
    INDEX idx_borrow_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='设备借用记录表';

-- 验证：
-- SELECT COUNT(*) FROM t_user;          -- 预期 2
-- SELECT COUNT(*) FROM t_equipment;     -- 预期 8
-- SELECT COUNT(*) FROM t_borrow_record; -- 初始 0
