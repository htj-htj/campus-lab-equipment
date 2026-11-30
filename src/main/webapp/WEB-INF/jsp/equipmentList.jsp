<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>
<%@ taglib uri="http://java.sun.com/jsp/jstl/functions" prefix="fn" %>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>设备列表 - 校园实验室设备借用系统</title>
    <link rel="stylesheet" href="${pageContext.request.contextPath}/css/style.css">
</head>
<body>
<nav class="navbar">
    <div class="brand">校园实验室设备借用系统</div>
    <div class="nav-right">
        <span class="nav-user">
            <c:out value="${sessionScope.loginUser.realName}"/>
            <c:choose>
                <c:when test="${sessionScope.loginUser.role == 'admin'}">（管理员）</c:when>
                <c:otherwise>（学生）</c:otherwise>
            </c:choose>
        </span>
        <a href="${pageContext.request.contextPath}/borrow" class="btn-link">借用记录</a>
        <c:if test="${sessionScope.loginUser.role == 'admin'}">
            <a href="${pageContext.request.contextPath}/equipment?action=add" class="btn-link">+ 新增设备</a>
        </c:if>
        <a href="${pageContext.request.contextPath}/logout" class="btn-link">退出</a>
    </div>
</nav>

<div class="container">
    <h1>设备列表 <span class="sub-title">共 ${equipmentList.size()} 台</span></h1>

    <c:if test="${not empty error}">
        <div class="error-msg">${error}</div>
    </c:if>
    <c:if test="${param.msg == 'added'}">
        <div class="success-msg">设备新增成功。</div>
    </c:if>

    <form class="filter-bar" method="get" action="${pageContext.request.contextPath}/equipment">
        <input type="text" name="keyword" placeholder="按名称 / 型号 / 实验室搜索"
               value="${fn:escapeXml(keyword)}">
        <select name="status">
            <option value="">全部状态</option>
            <option value="available" ${status == 'available' ? 'selected' : ''}>可借用</option>
            <option value="borrowed" ${status == 'borrowed' ? 'selected' : ''}>已借出</option>
            <option value="maintenance" ${status == 'maintenance' ? 'selected' : ''}>维护中</option>
        </select>
        <button type="submit" class="btn-sm">筛选</button>
        <a href="${pageContext.request.contextPath}/equipment" class="btn-link">重置</a>
    </form>

    <table class="data-table">
        <thead>
        <tr>
            <th>ID</th><th>设备名称</th><th>型号</th><th>所属实验室</th>
            <th>状态</th><th>购置日期</th><th>备注</th><th>操作</th>
        </tr>
        </thead>
        <tbody>
        <c:forEach items="${equipmentList}" var="e">
            <tr>
                <td>${e.id}</td>
                <td><c:out value="${e.eqName}"/></td>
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
                <td>
                    <c:choose>
                        <c:when test="${e.status == 'available'}">
                            <a class="btn-sm"
                               href="${pageContext.request.contextPath}/borrow?action=form&equipmentId=${e.id}">借用</a>
                        </c:when>
                        <c:otherwise><span class="text-muted">不可借</span></c:otherwise>
                    </c:choose>
                </td>
            </tr>
        </c:forEach>
        <c:if test="${empty equipmentList}">
            <tr><td colspan="8" style="text-align:center;color:#999">暂无设备数据</td></tr>
        </c:if>
        </tbody>
    </table>
</div>
</body>
</html>
