package com.campus.lab.filter;

import javax.servlet.Filter;
import javax.servlet.FilterChain;
import javax.servlet.FilterConfig;
import javax.servlet.ServletException;
import javax.servlet.ServletRequest;
import javax.servlet.ServletResponse;
import java.io.IOException;

/**
 * 统一 UTF-8 编码过滤器（javax.servlet.Filter，JavaEE8）。
 * 注意：导入必须是 javax.servlet.*，不能是 AI 可能给出的 jakarta.servlet.*。
 */
public class EncodingFilter implements Filter {

    @Override
    public void init(FilterConfig filterConfig) throws ServletException {
        // 预留读取 init-param 的位置
    }

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        request.setCharacterEncoding("UTF-8");
        // 只设置字符编码，不设置 contentType：
        // AI 初版在此处统一 setContentType("text/html")，导致 /css/style.css 被当作
        // text/html 返回，浏览器因 MIME 不匹配拒绝加载样式。故删除该行。
        response.setCharacterEncoding("UTF-8");
        chain.doFilter(request, response);
    }

    @Override
    public void destroy() {}
}
