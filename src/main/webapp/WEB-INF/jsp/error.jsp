<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>操作失败</title>
    <link rel="stylesheet" href="${pageContext.request.contextPath}/css/style.css">
</head>
<body>
<div class="container" style="max-width:600px;text-align:center;margin-top:80px">
    <h1>操作失败</h1>
    <p class="error-msg">${requestScope.exception.message}</p>
    <a href="javascript:history.back()" class="btn-link" style="color:#2c7be5">返回上一页</a>
</div>
</body>
</html>
