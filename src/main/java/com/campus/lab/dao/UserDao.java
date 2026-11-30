package com.campus.lab.dao;

import com.campus.lab.entity.User;
import com.campus.lab.util.DBUtil;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

/**
 * 用户数据访问层。
 *
 * 安全审查点：AI 初版使用字符串拼接 SQL（"where username='" + name + "'"），
 * 存在 SQL 注入风险；此处改为 PreparedStatement 参数化查询。
 */
public class UserDao {

    public User findByUsername(String username) throws SQLException {
        String sql = "SELECT id, username, real_name, role, salt, password_hash FROM t_user WHERE username = ?";
        try (Connection conn = DBUtil.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, username);
            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next()) {
                    return null;
                }
                User u = new User();
                u.setId(rs.getInt("id"));
                u.setUsername(rs.getString("username"));
                u.setRealName(rs.getString("real_name"));
                u.setRole(rs.getString("role"));
                u.setSalt(rs.getString("salt"));
                u.setPasswordHash(rs.getString("password_hash"));
                return u;
            }
        }
    }
}
