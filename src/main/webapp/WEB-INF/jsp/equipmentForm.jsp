<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>新增设备 - 校园实验室设备借用系统</title>
    <link rel="stylesheet" href="${pageContext.request.contextPath}/css/style.css">
</head>
<body>
<nav class="navbar">
    <div class="brand">校园实验室设备借用系统 · MVP</div>
    <div class="nav-right">
        <a href="${pageContext.request.contextPath}/equipment" class="btn-link">返回列表</a>
    </div>
</nav>

<div class="container" style="max-width:600px">
    <h1>新增设备</h1>

    <c:if test="${not empty error}">
        <div class="error-msg">${error}</div>
    </c:if>

    <form action="${pageContext.request.contextPath}/equipment" method="post" class="form-box">
        <input type="hidden" name="action" value="add">

        <div class="form-row">
            <label>设备名称 *</label>
            <input type="text" name="eqName" required placeholder="如: 示波器">
        </div>

        <div class="form-row">
            <label>型号</label>
            <input type="text" name="model" placeholder="如: Tektronix TBS2000">
        </div>

        <div class="form-row">
            <label>所属实验室</label>
            <input type="text" name="labName" placeholder="如: 硬件实验室C108">
        </div>

        <div class="form-row">
            <label>购置日期</label>
            <input type="date" name="purchaseDate">
        </div>

        <div class="form-row">
            <label>备注</label>
            <textarea name="remark" rows="2" placeholder="可选"></textarea>
        </div>

        <button type="submit" class="btn-primary">保存</button>
    </form>
</div>
</body>
</html>
