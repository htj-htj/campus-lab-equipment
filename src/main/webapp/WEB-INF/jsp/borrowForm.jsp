<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>借用申请 - 校园实验室设备借用系统</title>
    <link rel="stylesheet" href="${pageContext.request.contextPath}/css/style.css">
</head>
<body>
<nav class="navbar">
    <div class="brand">校园实验室设备借用系统</div>
    <div class="nav-right">
        <a href="${pageContext.request.contextPath}/equipment" class="btn-link">返回设备列表</a>
        <a href="${pageContext.request.contextPath}/borrow" class="btn-link">借用记录</a>
        <a href="${pageContext.request.contextPath}/logout" class="btn-link">退出</a>
    </div>
</nav>

<div class="container" style="max-width:640px">
    <h1>借用申请</h1>

    <c:if test="${not empty error}">
        <div class="error-msg">${error}</div>
    </c:if>

    <c:choose>
        <c:when test="${empty equipment}">
            <div class="error-msg">设备不存在或不可借用，请返回列表重新选择。</div>
        </c:when>
        <c:otherwise>
            <div class="info-card">
                <p><strong>设备：</strong><c:out value="${equipment.eqName}"/></p>
                <p><strong>型号：</strong><c:out value="${equipment.model}" default="-"/></p>
                <p><strong>实验室：</strong><c:out value="${equipment.labName}" default="-"/></p>
                <p><strong>当前状态：</strong>
                    <c:choose>
                        <c:when test="${equipment.status == 'available'}"><span class="badge badge-ok">可借用</span></c:when>
                        <c:otherwise><span class="badge badge-warn">${equipment.status}</span></c:otherwise>
                    </c:choose>
                </p>
            </div>

            <form action="${pageContext.request.contextPath}/borrow" method="post" class="form-box">
                <input type="hidden" name="action" value="borrow">
                <input type="hidden" name="equipmentId" value="${equipment.id}">

                <div class="form-row">
                    <label>借用日期 *</label>
                    <input type="date" name="borrowDate" value="${today}" min="${today}" required>
                </div>

                <div class="form-row">
                    <label>预计归还日期 *</label>
                    <input type="date" name="dueDate" min="${today}" required>
                </div>

                <div class="rule-box">
                    <p><strong>业务规则：</strong></p>
                    <p>1. 借用日期不能早于当前日期；</p>
                    <p>2. 预计归还日期必须晚于借用日期；</p>
                    <p>3. 借出成功后，该设备状态自动变为“已借出”，不可再次借用。</p>
                </div>

                <button type="submit" class="btn-primary">提交借用申请</button>
            </form>
        </c:otherwise>
    </c:choose>
</div>
</body>
</html>
