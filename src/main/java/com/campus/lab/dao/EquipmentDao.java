package com.campus.lab.dao;

import com.campus.lab.entity.Equipment;
import com.campus.lab.util.DBUtil;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;

/**
 * 设备数据访问层：只负责 SQL，不处理业务规则。
 */
public class EquipmentDao {

    /** 查询全部设备，按 id 倒序（最新录入的排在最前）。 */
    public List<Equipment> findAll() throws SQLException {
        return search(null, null);
    }

    /**
     * 按关键字（名称/型号/实验室）与状态筛选设备。
     * SQL 片段固定，只把用户输入作为 PreparedStatement 参数，避免 SQL 注入。
     */
    public List<Equipment> search(String keyword, String status) throws SQLException {
        StringBuilder sql = new StringBuilder(
                "SELECT id, eq_name, model, lab_name, status, purchase_date, remark FROM t_equipment WHERE 1=1");
        List<String> params = new ArrayList<>();
        if (keyword != null && !keyword.trim().isEmpty()) {
            sql.append(" AND (eq_name LIKE ? OR model LIKE ? OR lab_name LIKE ?)");
            String like = "%" + keyword.trim() + "%";
            params.add(like);
            params.add(like);
            params.add(like);
        }
        if (status != null && !status.trim().isEmpty()) {
            sql.append(" AND status = ?");
            params.add(status.trim());
        }
        sql.append(" ORDER BY id DESC");

        try (Connection conn = DBUtil.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql.toString())) {
            for (int i = 0; i < params.size(); i++) {
                ps.setString(i + 1, params.get(i));
            }
            try (ResultSet rs = ps.executeQuery()) {
                List<Equipment> list = new ArrayList<>();
                while (rs.next()) {
                    list.add(map(rs));
                }
                return list;
            }
        }
    }

    /**
     * 新增设备并回填自增主键。
     * @return 新记录 id
     */
    public int insert(Equipment e) throws SQLException {
        Connection conn = null;
        PreparedStatement ps = null;
        ResultSet keys = null;
        try {
            conn = DBUtil.getConnection();
            ps = conn.prepareStatement(
                    "INSERT INTO t_equipment (eq_name, model, lab_name, status, purchase_date, remark) " +
                    "VALUES (?, ?, ?, ?, ?, ?)", Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, e.getEqName());
            ps.setString(2, e.getModel());
            ps.setString(3, e.getLabName());
            ps.setString(4, e.getStatus());
            ps.setString(5, e.getPurchaseDate());
            ps.setString(6, e.getRemark());
            ps.executeUpdate();

            keys = ps.getGeneratedKeys();
            int id = 0;
            if (keys.next()) {
                id = keys.getInt(1);
                e.setId(id);
            }
            return id;
        } finally {
            DBUtil.close(keys, ps, conn);
        }
    }

    /** 按主键查询单台设备，供借用表单回显与状态校验。 */
    public Equipment findById(int id) throws SQLException {
        String sql = "SELECT id, eq_name, model, lab_name, status, purchase_date, remark " +
                     "FROM t_equipment WHERE id = ?";
        try (Connection conn = DBUtil.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? map(rs) : null;
            }
        }
    }

    /** ResultSet → 实体，集中处理字段名与空值。 */
    private Equipment map(ResultSet rs) throws SQLException {
        Equipment e = new Equipment();
        e.setId(rs.getInt("id"));
        e.setEqName(rs.getString("eq_name"));
        e.setModel(rs.getString("model"));
        e.setLabName(rs.getString("lab_name"));
        e.setStatus(rs.getString("status"));
        java.sql.Date d = rs.getDate("purchase_date");
        e.setPurchaseDate(d == null ? null : d.toString());
        e.setRemark(rs.getString("remark"));
        return e;
    }
}
