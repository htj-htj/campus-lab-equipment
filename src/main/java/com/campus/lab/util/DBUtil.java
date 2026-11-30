package com.campus.lab.util;

import java.io.IOException;
import java.io.InputStream;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.Properties;

/**
 * 数据库工具类：集中注册驱动、获取连接、释放资源。
 * AI 初版曾建议使用 jakarta.* + HikariCP 连接池，因超出 JavaEE8/Tomcat9 基线且
 * 增加额外依赖，本项目保留 JDBC + DriverManager 的课程基线写法。
 */
public final class DBUtil {

    private static final String URL;
    private static final String USER;
    private static final String PWD;

    static {
        Properties props = new Properties();
        try (InputStream in = DBUtil.class.getClassLoader().getResourceAsStream("db.properties")) {
            if (in == null) throw new IOException("db.properties 未找到");
            props.load(in);
            Class.forName(props.getProperty("jdbc.driver"));
            URL = props.getProperty("jdbc.url");
            USER = props.getProperty("jdbc.username");
            PWD = props.getProperty("jdbc.password");
        } catch (Exception e) {
            throw new ExceptionInInitializerError("DBUtil 初始化失败: " + e.getMessage());
        }
    }

    private DBUtil() {}

    public static Connection getConnection() throws SQLException {
        return DriverManager.getConnection(URL, USER, PWD);
    }

    /** 统一资源释放，顺序 ResultSet → Statement → Connection，单条失败不影响后续关闭。 */
    public static void close(AutoCloseable... closeables) {
        if (closeables == null) return;
        for (AutoCloseable c : closeables) {
            if (c != null) {
                try { c.close(); } catch (Exception ignored) { /* 实验简化 */ }
            }
        }
    }
}
