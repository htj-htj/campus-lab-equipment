package com.campus.lab.service;

import com.campus.lab.dao.EquipmentDao;
import com.campus.lab.entity.Equipment;
import com.campus.lab.util.BusinessException;

import java.sql.SQLException;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * 设备业务层：校验参数、组装实体，异常统一转换为 BusinessException。
 */
public class EquipmentService {

    private static final Set<String> ALLOWED_STATUS =
            new HashSet<>(Arrays.asList("available", "borrowed", "maintenance"));

    private final EquipmentDao equipmentDao = new EquipmentDao();

    public List<Equipment> listAll() {
        return search(null, null);
    }

    /**
     * 按关键字与状态筛选设备。
     * 人工审查点：AI 初版直接拼 status 到 SQL，既有注入风险也会查询出非法状态；
     * 此处先做白名单校验，DAO 再使用参数化查询。
     */
    public List<Equipment> search(String keyword, String status) {
        String normalizedStatus = status == null ? "" : status.trim();
        if (!normalizedStatus.isEmpty() && !ALLOWED_STATUS.contains(normalizedStatus)) {
            throw new BusinessException("设备状态参数不合法");
        }
        try {
            return equipmentDao.search(keyword, normalizedStatus.isEmpty() ? null : normalizedStatus);
        } catch (SQLException e) {
            throw new BusinessException("查询设备列表失败", e);
        }
    }

    /** 按主键查询设备，借用表单使用。 */
    public Equipment getById(int id) {
        try {
            return equipmentDao.findById(id);
        } catch (SQLException e) {
            throw new BusinessException("查询设备失败", e);
        }
    }

    /**
     * 新增设备。
     * 人工审查点：AI 初版把 status 直接取表单值，表单不传时为 null，
     * 数据库 NOT NULL 会报错；此处改为显式默认 available。
     */
    public Equipment add(String eqName, String model, String labName,
                         String purchaseDate, String remark) {
        if (eqName == null || eqName.trim().isEmpty()) {
            throw new BusinessException("设备名称不能为空");
        }
        Equipment e = new Equipment();
        e.setEqName(eqName.trim());
        e.setModel(trimToNull(model));
        e.setLabName(trimToNull(labName));
        e.setStatus("available");
        e.setPurchaseDate(trimToNull(purchaseDate));
        e.setRemark(trimToNull(remark));
        try {
            equipmentDao.insert(e);
            return e;
        } catch (SQLException ex) {
            throw new BusinessException("新增设备失败", ex);
        }
    }

    private String trimToNull(String s) {
        if (s == null) return null;
        String t = s.trim();
        return t.isEmpty() ? null : t;
    }
}
