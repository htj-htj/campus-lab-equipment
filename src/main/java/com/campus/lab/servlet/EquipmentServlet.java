package com.campus.lab.servlet;

import com.campus.lab.entity.Equipment;
import com.campus.lab.service.EquipmentService;
import com.campus.lab.util.BusinessException;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;

/**
 * 设备控制器：列表 + 新增（实验四初始 MVP 的两个核心用例）。
 * 分层：Servlet 只做参数接收与页面转发，业务与 SQL 全部下沉到 Service / DAO。
 */
@WebServlet("/equipment")
public class EquipmentServlet extends HttpServlet {

    private final EquipmentService equipmentService = new EquipmentService();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        String action = req.getParameter("action");
        if ("add".equals(action)) {
            req.getRequestDispatcher("/WEB-INF/jsp/equipmentForm.jsp").forward(req, resp);
            return;
        }
        try {
            List<Equipment> list = equipmentService.listAll();
            req.setAttribute("equipmentList", list);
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
        try {
            equipmentService.add(
                    req.getParameter("eqName"),
                    req.getParameter("model"),
                    req.getParameter("labName"),
                    req.getParameter("purchaseDate"),
                    req.getParameter("remark"));
            // 新增成功后重定向到列表（PRG 模式，避免刷新重复提交）
            resp.sendRedirect(req.getContextPath() + "/equipment");
        } catch (BusinessException be) {
            req.setAttribute("error", be.getMessage());
            req.getRequestDispatcher("/WEB-INF/jsp/equipmentForm.jsp").forward(req, resp);
        }
    }
}
