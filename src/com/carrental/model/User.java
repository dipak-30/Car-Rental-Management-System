package com.carrental.model;

public class User {
    private String id;
    private String name;
    private String password;
    private String role; // "admin" or "customer"
    private String shopName;
    private String phone;

    public User(String id, String name, String password, String role, String shopName, String phone) {
        this.id = id; this.name = name; this.password = password;
        this.role = role; this.shopName = shopName; this.phone = phone;
    }

    public String getId() { return id; }
    public String getName() { return name; }
    public String getPassword() { return password; }
    public String getRole() { return role; }
    public String getShopName() { return shopName; }
    public String getPhone() { return phone; }
    public void setName(String name) { this.name = name; }
    public void setShopName(String shopName) { this.shopName = shopName; }

    public String toJson() {
        return String.format(
            "{\"id\":\"%s\",\"name\":\"%s\",\"role\":\"%s\",\"shopName\":\"%s\",\"phone\":\"%s\"}",
            id, name, role, shopName != null ? shopName : "", phone != null ? phone : ""
        );
    }
}
