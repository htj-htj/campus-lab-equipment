package com.campus.lab.util;

import java.io.IOException;
import java.io.InputStream;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.Properties;

/**
 * 数据库工具类：集中注册驱动、获取连接、释放资源。
 *
 * 安全审查点：AI 初版把数据库账号口令写在 db.properties 并提交仓库。
 * 现改为“环境变量 / JVM 系统属性优先，db.properties 仅作本地开发兜底”，
 * 仓库只保留 db.properties.example 模板，口令不再入库。
 */
public final class DBUtil {

    private static final String URL;
    private static final String USER;
    private static final String PWD;

    static {
        Properties fileProps = new Properties();
        // db.properties 不存在时不再抛异常，允许纯环境变量启动（容器/服务器部署）
        try (InputStream in = DBUtil.class.getClassLoader().getResourceAsStream("db.properties")) {
            if (in != null) {
                fileProps.load(in);
            }
        } catch (IOException e) {
            throw new ExceptionInInitializerError("读取 db.properties 失败: " + e.getMessage());
        }

        String driver = resolve("jdbc.driver", "DB_DRIVER", fileProps, "com.mysql.cj.jdbc.Driver");
        URL = resolve("jdbc.url", "DB_URL", fileProps, null);
        USER = resolve("jdbc.username", "DB_USER", fileProps, null);
        PWD = resolve("jdbc.password", "DB_PASSWORD", fileProps, null);

        if (URL == null || USER == null || PWD == null) {
            throw new ExceptionInInitializerError(
                    "数据库配置缺失：请设置 DB_URL / DB_USER / DB_PASSWORD 环境变量，" +
                    "或复制 db.properties.example 为 db.properties 后填写");
        }
        try {
            Class.forName(driver);
        } catch (ClassNotFoundException e) {
            throw new ExceptionInInitializerError("MySQL 驱动加载失败: " + driver);
        }
    }

    private DBUtil() {}

    /**
     * 配置优先级：JVM 系统属性 > 环境变量 > db.properties > 默认值。
     */
    private static String resolve(String propKey, String envKey, Properties props, String defaultValue) {
        String value = System.getProperty(propKey);
        if (isBlank(value)) value = System.getenv(envKey);
        if (isBlank(value)) value = props.getProperty(propKey);
        if (isBlank(value)) value = defaultValue;
        return isBlank(value) ? null : value.trim();
    }

    private static boolean isBlank(String s) {
        return s == null || s.trim().isEmpty();
    }

    public static Connection getConnection() throws SQLException {
        return DriverManager.getConnection(URL, USER, PWD);
    }

    /** 统一资源释放，顺序 ResultSet → Statement → Connection，单条失败不影响后续关闭。 */
    public static void close(AutoCloseable... closeables) {
        if (closeables == null) return;
        for (AutoCloseable c : closeables) {
            if (c != null) {
                try {
                    c.close();
                } catch (Exception ignored) {
                    // 关闭异常不覆盖业务异常
                }
            }
        }
    }
}
