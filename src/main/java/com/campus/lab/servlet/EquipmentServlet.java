package com.campus.lab.servlet;

import com.campus.lab.entity.Equipment;
import com.campus.lab.entity.User;
import com.campus.lab.service.EquipmentService;
import com.campus.lab.util.BusinessException;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.IOException;
import java.util.List;

/**
 * 设备控制器：列表 + 新增。
 * 新增设备仅管理员可操作；列表需登录（由 AuthFilter 拦截）。
 */
@WebServlet("/equipment")
public class EquipmentServlet extends HttpServlet {

    private final EquipmentService equipmentService = new EquipmentService();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        String action = req.getParameter("action");
        if ("add".equals(action)) {
            if (!requireAdmin(req, resp)) {
                return;
            }
            req.getRequestDispatcher("/WEB-INF/jsp/equipmentForm.jsp").forward(req, resp);
            return;
        }
        try {
            String keyword = req.getParameter("keyword");
            String status = req.getParameter("status");
            List<Equipment> list = equipmentService.search(keyword, status);
            req.setAttribute("equipmentList", list);
            req.setAttribute("keyword", keyword);
            req.setAttribute("status", status);
        } catch (BusinessException be) {
            req.setAttribute("error", be.getMessage());
        }
        req.getRequestDispatcher("/WEB-INF/jsp/equipmentList.jsp").forward(req, resp);
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        if (!"add".equals(req.getParameter("action"))) {
            resp.sendRedirect(req.getContextPath() + "/equipment");
            return;
        }
        if (!requireAdmin(req, resp)) {
            return;
        }
        try {
            equipmentService.add(
                    req.getParameter("eqName"),
                    req.getParameter("model"),
                    req.getParameter("labName"),
                    req.getParameter("purchaseDate"),
                    req.getParameter("remark"));
            // 新增成功后重定向到列表（PRG 模式，避免刷新重复提交）
            resp.sendRedirect(req.getContextPath() + "/equipment?msg=added");
        } catch (BusinessException be) {
            req.setAttribute("error", be.getMessage());
            req.getRequestDispatcher("/WEB-INF/jsp/equipmentForm.jsp").forward(req, resp);
        }
    }

    /**
     * 后端角色校验：即使绕过页面直接请求添加接口也会被拒绝。
     */
    private boolean requireAdmin(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        HttpSession session = req.getSession(false);
        User user = session == null ? null : (User) session.getAttribute("loginUser");
        if (user == null || !user.isAdmin()) {
            req.setAttribute("exception", new BusinessException("仅管理员可新增设备"));
            req.getRequestDispatcher("/WEB-INF/jsp/error.jsp").forward(req, resp);
            return false;
        }
        return true;
    }
}
