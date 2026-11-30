-- ============================================================
-- 校园实验室设备借用系统 —— 实验四初始 MVP 数据库脚本
-- MySQL 8.0 / utf8mb4
-- 技术基线: JavaEE8 + Tomcat9 + JDK8 + MySQL8
-- 核心实体: 设备(Equipment)，支撑“设备列表 + 新增设备”两个用例
-- ============================================================

DROP DATABASE IF EXISTS campus_lab_exp4;
CREATE DATABASE campus_lab_exp4 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE campus_lab_exp4;

-- ------------------------------------------------------------
-- 设备表（MVP 核心实体）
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

-- ------------------------------------------------------------
-- 初始数据（便于首次运行即可看到列表）
-- ------------------------------------------------------------
INSERT INTO t_equipment (eq_name, model, lab_name, status, purchase_date, remark) VALUES
('台式计算机', 'Dell OptiPlex 7090', '软件实验室A301', 'available',   '2023-09-01', 'i7-11700/16G/512G'),
('服务器',     'HP ProLiant DL360',  '软件实验室A301', 'available',   '2023-09-01', '2U 机架式'),
('交换机',     'Cisco Catalyst 2960','网络实验室B205', 'available',   '2023-03-01', '24口 千兆'),
('路由器',     'Huawei AR2220',      '网络实验室B205', 'borrowed',    '2023-03-01', '企业级'),
('示波器',     'Tektronix TBS2000',  '硬件实验室C108', 'available',   '2022-11-01', '数字存储示波器'),
('万用表',     'Fluke 15B+',         '硬件实验室C108', 'maintenance', '2022-11-01', '送修中');

-- 验证：SELECT COUNT(*) FROM t_equipment;  -- 预期 6
