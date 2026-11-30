package com.campus.lab.service;

import com.campus.lab.dao.BorrowDao;
import com.campus.lab.entity.BorrowRecord;
import com.campus.lab.entity.User;
import com.campus.lab.util.BusinessException;

import java.sql.SQLException;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.List;

/**
 * 借用/归还业务层：承载真实业务规则，而不是只做 CRUD 转发。
 *
 * 业务规则：
 * 1. 借用日期不能早于当前日期；
 * 2. 预计归还日期必须晚于借用日期；
 * 3. 设备被借出后状态变为 borrowed，变为不可预约；
 * 4. 只有借用人本人或管理员可以归还，且不能重复归还；
 * 5. 归还时记录经办人（operatorName），便于追溯。
 */
public class BorrowService {

    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    private final BorrowDao borrowDao = new BorrowDao();

    public void borrow(int equipmentId, User user, String borrowDate, String dueDate) {
        if (user == null) {
            throw new BusinessException("请先登录");
        }
        if (equipmentId <= 0) {
            throw new BusinessException("设备参数不正确");
        }
        LocalDate borrow = parseDate(borrowDate, "借用日期");
        LocalDate due = parseDate(dueDate, "预计归还日期");
        LocalDate today = LocalDate.now();

        // 规则 1：借用日期不能早于当前日期
        if (borrow.isBefore(today)) {
            throw new BusinessException("借用日期不能早于今天（" + today + "）");
        }
        // 规则 2：预计归还日期必须晚于借用日期
        if (!due.isAfter(borrow)) {
            throw new BusinessException("预计归还日期必须晚于借用日期");
        }
        try {
            boolean ok = borrowDao.borrow(equipmentId, user.getId(), borrow.toString(), due.toString());
            if (!ok) {
                // 规则 3：只有 available 设备可借，借出后不可再预约
                throw new BusinessException("该设备已被借出或维护中，当前不可借用，请刷新后重试");
            }
        } catch (SQLException e) {
            throw new BusinessException("提交借用失败", e);
        }
    }

    public void returnEquipment(int recordId, User user) {
        if (user == null) {
            throw new BusinessException("请先登录");
        }
        if (recordId <= 0) {
            throw new BusinessException("借用记录参数不正确");
        }
        try {
            BorrowRecord record = borrowDao.findById(recordId);
            if (record == null) {
                throw new BusinessException("借用记录不存在");
            }
            if (!"borrowed".equals(record.getStatus())) {
                throw new BusinessException("该记录已归还，不能重复归还");
            }
            // 规则 4：越权控制，学生只能归还本人借用的设备
            if (!user.isAdmin() && !user.getId().equals(record.getUserId())) {
                throw new BusinessException("无权归还他人借用的设备");
            }
            boolean ok = borrowDao.returnRecord(recordId, user.getId(), user.getRealName());
            if (!ok) {
                throw new BusinessException("归还失败，请刷新后重试");
            }
        } catch (SQLException e) {
            throw new BusinessException("归还失败", e);
        }
    }

    /** 管理员看全部记录，学生只看本人记录。 */
    public List<BorrowRecord> listFor(User user) {
        if (user == null) {
            throw new BusinessException("请先登录");
        }
        try {
            return user.isAdmin() ? borrowDao.findAll() : borrowDao.findByUser(user.getId());
        } catch (SQLException e) {
            throw new BusinessException("查询借用记录失败", e);
        }
    }

    private LocalDate parseDate(String value, String fieldName) {
        if (value == null || value.trim().isEmpty()) {
            throw new BusinessException(fieldName + "不能为空");
        }
        try {
            return LocalDate.parse(value.trim(), DATE_FORMAT);
        } catch (DateTimeParseException e) {
            throw new BusinessException(fieldName + "格式不正确，应为 yyyy-MM-dd");
        }
    }
}
