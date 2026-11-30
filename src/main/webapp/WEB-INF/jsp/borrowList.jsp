<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>借用记录 - 校园实验室设备借用系统</title>
    <link rel="stylesheet" href="${pageContext.request.contextPath}/css/style.css">
</head>
<body>
<nav class="navbar">
    <div class="brand">校园实验室设备借用系统</div>
    <div class="nav-right">
        <span class="nav-user"><c:out value="${sessionScope.loginUser.realName}"/></span>
        <a href="${pageContext.request.contextPath}/equipment" class="btn-link">设备列表</a>
        <a href="${pageContext.request.contextPath}/logout" class="btn-link">退出</a>
    </div>
</nav>

<div class="container">
    <h1>
        <c:choose>
            <c:when test="${sessionScope.loginUser.role == 'admin'}">全部借用记录</c:when>
            <c:otherwise>我的借用记录</c:otherwise>
        </c:choose>
        <span class="sub-title">共 ${records.size()} 条</span>
    </h1>

    <c:if test="${not empty error}">
        <div class="error-msg">${error}</div>
    </c:if>
    <c:if test="${param.msg == 'borrowed'}">
        <div class="success-msg">借用成功，设备状态已更新为“已借出”。</div>
    </c:if>
    <c:if test="${param.msg == 'returned'}">
        <div class="success-msg">归还成功，设备已恢复为“可借用”。</div>
    </c:if>

    <table class="data-table">
        <thead>
        <tr>
            <th>记录ID</th>
            <th>设备</th>
            <c:if test="${sessionScope.loginUser.role == 'admin'}"><th>借用人</th></c:if>
            <th>借用日期</th>
            <th>预计归还</th>
            <th>实际归还</th>
            <th>状态</th>
            <th>经办人</th>
            <th>操作</th>
        </tr>
        </thead>
        <tbody>
        <c:forEach items="${records}" var="r">
            <tr>
                <td>${r.id}</td>
                <td><c:out value="${r.equipmentName}"/></td>
                <c:if test="${sessionScope.loginUser.role == 'admin'}">
                    <td><c:out value="${r.borrowerName}"/></td>
                </c:if>
                <td>${r.borrowDate}</td>
                <td>${r.dueDate}</td>
                <td><c:out value="${r.returnDate}" default="-"/></td>
                <td>
                    <c:choose>
                        <c:when test="${r.status == 'borrowed'}"><span class="badge badge-warn">借用中</span></c:when>
                        <c:otherwise><span class="badge badge-ok">已归还</span></c:otherwise>
                    </c:choose>
                </td>
                <td><c:out value="${r.operatorName}" default="-"/></td>
                <td>
                    <c:choose>
                        <c:when test="${r.status == 'borrowed' and (sessionScope.loginUser.role == 'admin' or r.userId == sessionScope.loginUser.id)}">
                            <form action="${pageContext.request.contextPath}/borrow" method="post" class="inline-form">
                                <input type="hidden" name="action" value="return">
                                <input type="hidden" name="recordId" value="${r.id}">
                                <button type="submit" class="btn-sm btn-sm-warn">归还</button>
                            </form>
                        </c:when>
                        <c:otherwise><span class="text-muted">-</span></c:otherwise>
                    </c:choose>
                </td>
            </tr>
        </c:forEach>
        <c:if test="${empty records}">
            <tr><td colspan="9" style="text-align:center;color:#999">暂无借用记录</td></tr>
        </c:if>
        </tbody>
    </table>
</div>
</body>
</html>
