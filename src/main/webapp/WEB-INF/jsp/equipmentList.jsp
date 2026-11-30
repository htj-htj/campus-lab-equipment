<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>设备列表 - 校园实验室设备借用系统</title>
    <link rel="stylesheet" href="${pageContext.request.contextPath}/css/style.css">
</head>
<body>
<nav class="navbar">
    <div class="brand">校园实验室设备借用系统 · MVP</div>
    <div class="nav-right">
        <a href="${pageContext.request.contextPath}/equipment?action=add" class="btn-link">+ 新增设备</a>
    </div>
</nav>

<div class="container">
    <h1>设备列表 <span class="sub-title">共 ${equipmentList.size()} 台</span></h1>

    <c:if test="${not empty error}">
        <div class="error-msg">${error}</div>
    </c:if>

    <table class="data-table">
        <thead>
        <tr>
            <th>ID</th><th>设备名称</th><th>型号</th><th>所属实验室</th>
            <th>状态</th><th>购置日期</th><th>备注</th>
        </tr>
        </thead>
        <tbody>
        <c:forEach items="${equipmentList}" var="e">
            <tr>
                <td>${e.id}</td>
                <td>${e.eqName}</td>
                <td><c:out value="${e.model}" default="-"/></td>
                <td><c:out value="${e.labName}" default="未分配"/></td>
                <td>
                    <c:choose>
                        <c:when test="${e.status == 'available'}">
                            <span class="badge badge-ok">可借用</span>
                        </c:when>
                        <c:when test="${e.status == 'borrowed'}">
                            <span class="badge badge-warn">已借出</span>
                        </c:when>
                        <c:when test="${e.status == 'maintenance'}">
                            <span class="badge badge-bad">维护中</span>
                        </c:when>
                        <c:otherwise>${e.status}</c:otherwise>
                    </c:choose>
                </td>
                <td><c:out value="${e.purchaseDate}" default="-"/></td>
                <td><c:out value="${e.remark}" default="-"/></td>
            </tr>
        </c:forEach>
        <c:if test="${empty equipmentList}">
            <tr><td colspan="7" style="text-align:center;color:#999">暂无设备数据</td></tr>
        </c:if>
        </tbody>
    </table>
</div>
</body>
</html>
