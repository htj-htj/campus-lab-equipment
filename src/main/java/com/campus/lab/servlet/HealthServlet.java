package com.campus.lab.servlet;

import com.campus.lab.util.DBUtil;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.Statement;
import java.time.LocalDateTime;

/**
 * 健康检查端点：部署后验证脚本与人工排障使用。
 * 只暴露 UP/DOWN 状态，不返回任何数据库口令或连接串。
 */
@WebServlet("/health")
public class HealthServlet extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        boolean dbUp = false;
        try (Connection conn = DBUtil.getConnection();
             Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery("SELECT 1")) {
            dbUp = rs.next();
        } catch (Exception ignored) {
            // 数据库不可用时返回 DOWN，便于外部监控判断
        }
        resp.setContentType("application/json;charset=UTF-8");
        resp.setStatus(dbUp ? HttpServletResponse.SC_OK : HttpServletResponse.SC_SERVICE_UNAVAILABLE);
        resp.getWriter().write("{\"status\":\"" + (dbUp ? "UP" : "DOWN")
                + "\",\"app\":\"campus-lab-equipment\",\"db\":\"" + (dbUp ? "UP" : "DOWN")
                + "\",\"time\":\"" + LocalDateTime.now() + "\"}");
    }
}
