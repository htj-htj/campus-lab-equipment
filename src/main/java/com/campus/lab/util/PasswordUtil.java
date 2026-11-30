package com.campus.lab.util;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

/**
 * 口令摘要工具：SHA-256(salt + 明文)。
 *
 * 安全审查点：AI 初版登录直接比对明文口令，且 SQL 使用字符串拼接。
 * 现在数据库只保存加盐摘要，登录使用 PreparedStatement 参数化查询。
 */
public final class PasswordUtil {

    private PasswordUtil() {}

    public static String sha256(String salt, String rawPassword) {
        if (rawPassword == null) {
            throw new BusinessException("口令不能为空");
        }
        String text = (salt == null ? "" : salt) + rawPassword;
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest(text.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(digest.length * 2);
            for (byte b : digest) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("当前 JDK 不支持 SHA-256", e);
        }
    }
}
