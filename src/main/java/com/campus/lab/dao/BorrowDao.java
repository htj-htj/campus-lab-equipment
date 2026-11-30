package com.campus.lab.dao;

import com.campus.lab.entity.BorrowRecord;
import com.campus.lab.util.DBUtil;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

/**
 * 借用记录数据访问层。
 *
 * 正确性审查点：借出/归还涉及“记录表 + 设备状态表”两张表，
 * AI 初版分两条独立 SQL 且各自获取连接，中途失败会出现“有记录但设备仍可借”的脏数据。
 * 现改为同一连接内显式事务，并用 SELECT ... FOR UPDATE 锁定行，防止并发重复借出。
 */
public class BorrowDao {

    private static final String BASE_SQL =
            "SELECT br.id, br.equipment_id, e.eq_name, br.user_id, u.real_name AS borrower_name, " +
            "br.borrow_date, br.due_date, br.return_date, br.status, br.operator_name " +
            "FROM t_borrow_record br " +
            "JOIN t_equipment e ON e.id = br.equipment_id " +
            "JOIN t_user u ON u.id = br.user_id";

    /**
     * 借出事务：锁定设备 → 校验 available → 写借用记录 → 设备置为 borrowed。
     *
     * @return true 借出成功；false 设备已不可借
     */
    public boolean borrow(int equipmentId, int userId, String borrowDate, String dueDate) throws SQLException {
        try (Connection conn = DBUtil.getConnection()) {
            boolean oldAutoCommit = conn.getAutoCommit();
            conn.setAutoCommit(false);
            try {
                String status = null;
                try (PreparedStatement ps = conn.prepareStatement(
                        "SELECT status FROM t_equipment WHERE id = ? FOR UPDATE")) {
                    ps.setInt(1, equipmentId);
                    try (ResultSet rs = ps.executeQuery()) {
                        if (rs.next()) {
                            status = rs.getString(1);
                        }
                    }
                }
                if (!"available".equals(status)) {
                    conn.rollback();
                    return false;
                }

                try (PreparedStatement ps = conn.prepareStatement(
                        "INSERT INTO t_borrow_record (equipment_id, user_id, borrow_date, due_date, status) " +
                        "VALUES (?, ?, ?, ?, 'borrowed')")) {
                    ps.setInt(1, equipmentId);
                    ps.setInt(2, userId);
                    ps.setString(3, borrowDate);
                    ps.setString(4, dueDate);
                    ps.executeUpdate();
                }

                try (PreparedStatement ps = conn.prepareStatement(
                        "UPDATE t_equipment SET status = 'borrowed' WHERE id = ?")) {
                    ps.setInt(1, equipmentId);
                    ps.executeUpdate();
                }

                conn.commit();
                return true;
            } catch (SQLException e) {
                conn.rollback();
                throw e;
            } finally {
                conn.setAutoCommit(oldAutoCommit);
            }
        }
    }

    public BorrowRecord findById(int id) throws SQLException {
        String sql = "SELECT id, equipment_id, user_id, borrow_date, due_date, return_date, status, operator_name " +
                     "FROM t_borrow_record WHERE id = ?";
        try (Connection conn = DBUtil.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? map(rs) : null;
            }
        }
    }

    /**
     * 归还事务：锁定记录 → 校验 borrowed → 写归还日期与经办人 → 设备恢复 available。
     *
     * @return true 归还成功；false 记录已归还或不存在
     */
    public boolean returnRecord(int recordId, int operatorId, String operatorName) throws SQLException {
        try (Connection conn = DBUtil.getConnection()) {
            boolean oldAutoCommit = conn.getAutoCommit();
            conn.setAutoCommit(false);
            try {
                int equipmentId = 0;
                String status = null;
                try (PreparedStatement ps = conn.prepareStatement(
                        "SELECT equipment_id, status FROM t_borrow_record WHERE id = ? FOR UPDATE")) {
                    ps.setInt(1, recordId);
                    try (ResultSet rs = ps.executeQuery()) {
                        if (rs.next()) {
                            equipmentId = rs.getInt("equipment_id");
                            status = rs.getString("status");
                        }
                    }
                }
                if (!"borrowed".equals(status)) {
                    conn.rollback();
                    return false;
                }

                try (PreparedStatement ps = conn.prepareStatement(
                        "UPDATE t_borrow_record SET status = 'returned', return_date = CURDATE(), " +
                        "operator_id = ?, operator_name = ? WHERE id = ?")) {
                    ps.setInt(1, operatorId);
                    ps.setString(2, operatorName);
                    ps.setInt(3, recordId);
                    ps.executeUpdate();
                }

                try (PreparedStatement ps = conn.prepareStatement(
                        "UPDATE t_equipment SET status = 'available' WHERE id = ?")) {
                    ps.setInt(1, equipmentId);
                    ps.executeUpdate();
                }

                conn.commit();
                return true;
            } catch (SQLException e) {
                conn.rollback();
                throw e;
            } finally {
                conn.setAutoCommit(oldAutoCommit);
            }
        }
    }

    public List<BorrowRecord> findByUser(int userId) throws SQLException {
        return query(BASE_SQL + " WHERE br.user_id = ? ORDER BY br.id DESC", userId);
    }

    public List<BorrowRecord> findAll() throws SQLException {
        return query(BASE_SQL + " ORDER BY br.id DESC", null);
    }

    private List<BorrowRecord> query(String sql, Integer userId) throws SQLException {
        List<BorrowRecord> list = new ArrayList<>();
        try (Connection conn = DBUtil.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            if (userId != null) {
                ps.setInt(1, userId);
            }
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    list.add(mapJoin(rs));
                }
            }
        }
        return list;
    }

    private BorrowRecord map(ResultSet rs) throws SQLException {
        BorrowRecord r = new BorrowRecord();
        r.setId(rs.getInt("id"));
        r.setEquipmentId(rs.getInt("equipment_id"));
        r.setUserId(rs.getInt("user_id"));
        r.setBorrowDate(date(rs, "borrow_date"));
        r.setDueDate(date(rs, "due_date"));
        r.setReturnDate(date(rs, "return_date"));
        r.setStatus(rs.getString("status"));
        r.setOperatorName(rs.getString("operator_name"));
        return r;
    }

    private BorrowRecord mapJoin(ResultSet rs) throws SQLException {
        BorrowRecord r = map(rs);
        r.setEquipmentName(rs.getString("eq_name"));
        r.setBorrowerName(rs.getString("borrower_name"));
        return r;
    }

    private String date(ResultSet rs, String column) throws SQLException {
        java.sql.Date d = rs.getDate(column);
        return d == null ? null : d.toString();
    }
}
