<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>登录 - 校园实验室设备借用系统</title>
    <link rel="stylesheet" href="${pageContext.request.contextPath}/css/style.css">
</head>
<body class="login-body">
<div class="login-card">
    <h1>校园实验室设备借用系统</h1>
    <p class="login-sub">JavaEE8 + Tomcat9 · 请先登录</p>

    <c:if test="${not empty error}">
        <div class="error-msg">${error}</div>
    </c:if>

    <form action="${pageContext.request.contextPath}/login" method="post" class="form-box">
        <div class="form-row">
            <label>用户名</label>
            <input type="text" name="username" required autofocus placeholder="请输入用户名">
        </div>
        <div class="form-row">
            <label>密码</label>
            <input type="password" name="password" required placeholder="请输入密码">
        </div>
        <button type="submit" class="btn-primary">登录</button>
    </form>

    <div class="login-hint">
        <p>演示账号（由数据库初始化脚本创建）：</p>
        <p>管理员：admin / admin123</p>
        <p>学生：student / 123456</p>
    </div>
</div>
</body>
</html>
