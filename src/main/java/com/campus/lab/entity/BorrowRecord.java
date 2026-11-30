package com.campus.lab.entity;

import java.io.Serializable;

/**
 * 借用记录：设备与用户之间的业务凭据。
 * 业务规则：设备借出后 t_equipment.status 变为 borrowed；
 * 归还时记录操作人（operatorName），便于追溯。
 */
public class BorrowRecord implements Serializable {

    private Integer id;
    private Integer equipmentId;
    private String equipmentName;   // 关联查询得到，便于列表展示
    private Integer userId;
    private String borrowerName;    // 关联查询得到
    private String borrowDate;      // yyyy-MM-dd
    private String dueDate;         // yyyy-MM-dd
    private String returnDate;      // yyyy-MM-dd，未归还为空
    private String status;          // borrowed / returned
    private String operatorName;    // 归还经办人

    public BorrowRecord() {}

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public Integer getEquipmentId() { return equipmentId; }
    public void setEquipmentId(Integer equipmentId) { this.equipmentId = equipmentId; }

    public String getEquipmentName() { return equipmentName; }
    public void setEquipmentName(String equipmentName) { this.equipmentName = equipmentName; }

    public Integer getUserId() { return userId; }
    public void setUserId(Integer userId) { this.userId = userId; }

    public String getBorrowerName() { return borrowerName; }
    public void setBorrowerName(String borrowerName) { this.borrowerName = borrowerName; }

    public String getBorrowDate() { return borrowDate; }
    public void setBorrowDate(String borrowDate) { this.borrowDate = borrowDate; }

    public String getDueDate() { return dueDate; }
    public void setDueDate(String dueDate) { this.dueDate = dueDate; }

    public String getReturnDate() { return returnDate; }
    public void setReturnDate(String returnDate) { this.returnDate = returnDate; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getOperatorName() { return operatorName; }
    public void setOperatorName(String operatorName) { this.operatorName = operatorName; }
}
