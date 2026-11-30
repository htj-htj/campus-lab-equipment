package com.campus.lab.service;

import com.campus.lab.dao.EquipmentDao;
import com.campus.lab.entity.Equipment;
import com.campus.lab.util.BusinessException;

import java.sql.SQLException;
import java.util.List;

/**
 * 设备业务层：校验参数、组装实体，异常统一转换为 BusinessException。
 */
public class EquipmentService {

    private final EquipmentDao equipmentDao = new EquipmentDao();

    public List<Equipment> listAll() {
        try {
            return equipmentDao.findAll();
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
