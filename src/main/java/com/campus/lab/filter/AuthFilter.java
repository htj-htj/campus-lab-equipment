package com.campus.lab.filter;

import javax.servlet.Filter;
import javax.servlet.FilterChain;
import javax.servlet.ServletException;
import javax.servlet.ServletRequest;
import javax.servlet.ServletResponse;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.IOException;

/**
 * 登录拦截过滤器（javax.servlet.Filter，JavaEE8）。
 *
 * 安全审查点：AI 初版只在页面上隐藏入口，直接访问 /equipment、/borrow 仍可操作，
 * 属于典型的“前端隐藏 ≠ 权限控制”。此处对受保护路径统一做 Session 校验。
 * /login、/logout、/health、静态资源不在拦截范围内。
 */
public class AuthFilter implements Filter {

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        HttpServletRequest req = (HttpServletRequest) request;
        HttpServletResponse resp = (HttpServletResponse) response;
        HttpSession session = req.getSession(false);
        Object user = session == null ? null : session.getAttribute("loginUser");
        if (user == null) {
            resp.sendRedirect(req.getContextPath() + "/login");
            return;
        }
        chain.doFilter(request, response);
    }
}
