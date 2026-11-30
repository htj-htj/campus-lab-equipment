package com.campus.lab.entity;

import java.io.Serializable;

/**
 * 用户实体：登录主体，区分学生与管理员。
 * 只保存口令摘要与盐，不保存明文口令。
 */
public class User implements Serializable {

    private Integer id;
    private String username;
    private String realName;
    private String role;        // student / admin
    private String salt;
    private String passwordHash;

    public User() {}

    public boolean isAdmin() {
        return "admin".equals(role);
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getRealName() { return realName; }
    public void setRealName(String realName) { this.realName = realName; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getSalt() { return salt; }
    public void setSalt(String salt) { this.salt = salt; }

    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
}
