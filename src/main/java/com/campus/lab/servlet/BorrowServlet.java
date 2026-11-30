package com.campus.lab.servlet;

import com.campus.lab.entity.BorrowRecord;
import com.campus.lab.entity.Equipment;
import com.campus.lab.entity.User;
import com.campus.lab.service.BorrowService;
import com.campus.lab.service.EquipmentService;
import com.campus.lab.util.BusinessException;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.IOException;
import java.time.LocalDate;
import java.util.List;

/**
 * 借用/归还控制器：借用表单、提交借用、我的借用记录、归还。
 */
@WebServlet("/borrow")
public class BorrowServlet extends HttpServlet {

    private final BorrowService borrowService = new BorrowService();
    private final EquipmentService equipmentService = new EquipmentService();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        String action = req.getParameter("action");
        if ("form".equals(action)) {
            showBorrowForm(req, resp);
            return;
        }
        showBorrowList(req, resp, null);
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        String action = req.getParameter("action");
        User user = currentUser(req);
        if ("borrow".equals(action)) {
            int equipmentId = parseInt(req.getParameter("equipmentId"));
            try {
                borrowService.borrow(equipmentId, user,
                        req.getParameter("borrowDate"), req.getParameter("dueDate"));
                resp.sendRedirect(req.getContextPath() + "/borrow?msg=borrowed");
            } catch (BusinessException e) {
                Equipment equipment = equipmentId > 0 ? equipmentService.getById(equipmentId) : null;
                req.setAttribute("equipment", equipment);
                req.setAttribute("today", LocalDate.now().toString());
                req.setAttribute("error", e.getMessage());
                req.getRequestDispatcher("/WEB-INF/jsp/borrowForm.jsp").forward(req, resp);
            }
            return;
        }
        if ("return".equals(action)) {
            try {
                borrowService.returnEquipment(parseInt(req.getParameter("recordId")), user);
                resp.sendRedirect(req.getContextPath() + "/borrow?msg=returned");
            } catch (BusinessException e) {
                showBorrowList(req, resp, e.getMessage());
            }
            return;
        }
        resp.sendRedirect(req.getContextPath() + "/borrow");
    }

    private void showBorrowForm(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        int equipmentId = parseInt(req.getParameter("equipmentId"));
        Equipment equipment = equipmentId > 0 ? equipmentService.getById(equipmentId) : null;
        if (equipment == null) {
            showBorrowList(req, resp, "设备不存在");
            return;
        }
        if (!"available".equals(equipment.getStatus())) {
            showBorrowList(req, resp, "该设备当前不可借用（已借出或维护中）");
            return;
        }
        req.setAttribute("equipment", equipment);
        req.setAttribute("today", LocalDate.now().toString());
        req.getRequestDispatcher("/WEB-INF/jsp/borrowForm.jsp").forward(req, resp);
    }

    private void showBorrowList(HttpServletRequest req, HttpServletResponse resp, String error)
            throws ServletException, IOException {
        if (error != null) {
            req.setAttribute("error", error);
        }
        try {
            List<BorrowRecord> records = borrowService.listFor(currentUser(req));
            req.setAttribute("records", records);
        } catch (BusinessException e) {
            req.setAttribute("error", e.getMessage());
        }
        req.getRequestDispatcher("/WEB-INF/jsp/borrowList.jsp").forward(req, resp);
    }

    private User currentUser(HttpServletRequest req) {
        HttpSession session = req.getSession(false);
        return session == null ? null : (User) session.getAttribute("loginUser");
    }

    private int parseInt(String value) {
        try {
            return Integer.parseInt(value);
        } catch (Exception e) {
            return -1;
        }
    }
}
