package com.campus.lab.util;

/**
 * 业务异常 —— DAO/Service 统一抛出，Servlet 捕获后回显提示。
 */
public class BusinessException extends RuntimeException {
    public BusinessException(String msg) { super(msg); }
    public BusinessException(String msg, Throwable cause) { super(msg, cause); }
}
