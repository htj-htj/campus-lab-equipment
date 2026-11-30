package com.campus.lab.entity;

import java.io.Serializable;

/**
 * 设备实体（个人项目核心实体）
 * 字段与 t_equipment 表一一对应，便于 JSTL/EL 直接取值。
 */
public class Equipment implements Serializable {

    private Integer id;
    private String eqName;       // 设备名称
    private String model;        // 型号
    private String labName;      // 所属实验室
    private String status;       // available / borrowed / maintenance
    private String purchaseDate; // 购置日期（yyyy-MM-dd）
    private String remark;       // 备注

    public Equipment() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getEqName() { return eqName; }
    public void setEqName(String eqName) { this.eqName = eqName; }

    public String getModel() { return model; }
    public void setModel(String model) { this.model = model; }

    public String getLabName() { return labName; }
    public void setLabName(String labName) { this.labName = labName; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getPurchaseDate() { return purchaseDate; }
    public void setPurchaseDate(String purchaseDate) { this.purchaseDate = purchaseDate; }

    public String getRemark() { return remark; }
    public void setRemark(String remark) { this.remark = remark; }
}
