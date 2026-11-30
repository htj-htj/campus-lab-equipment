package com.campus.lab.service;

import com.campus.lab.dao.UserDao;
import com.campus.lab.entity.User;
import com.campus.lab.util.BusinessException;
import com.campus.lab.util.PasswordUtil;

import java.sql.SQLException;

/**
 * 登录业务层：参数校验、口令摘要比对、统一异常。
 */
public class AuthService {

    private final UserDao userDao = new UserDao();

    public User login(String username, String password) {
        if (username == null || username.trim().isEmpty()) {
            throw new BusinessException("用户名不能为空");
        }
        if (password == null || password.isEmpty()) {
            throw new BusinessException("密码不能为空");
        }
        User user;
        try {
            user = userDao.findByUsername(username.trim());
        } catch (SQLException e) {
            throw new BusinessException("登录查询失败", e);
        }
        // 统一提示，不区分“用户不存在/密码错误”，避免账号枚举
        if (user == null || !PasswordUtil.sha256(user.getSalt(), password).equals(user.getPasswordHash())) {
            throw new BusinessException("用户名或密码错误");
        }
        return user;
    }
}
