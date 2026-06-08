package com.carrental.model;

public class Car {
    public enum Status { AVAILABLE, BOOKED, MAINTENANCE }
    public enum FuelType { PETROL, DIESEL, ELECTRIC, CNG }
    public enum CarType { SEDAN, SUV, HATCHBACK, LUXURY, VAN, PICKUP }

    private String id, name, adminId, color, numberPlate;
    private CarType type;
    private FuelType fuelType;
    private int seats;
    private double pricePerHour;
    private Status status;

    public Car(String id, String name, CarType type, int seats, FuelType fuelType,
               double pricePerHour, String adminId, String color, String numberPlate) {
        this.id = id; this.name = name; this.type = type; this.seats = seats;
        this.fuelType = fuelType; this.pricePerHour = pricePerHour;
        this.adminId = adminId; this.color = color; this.numberPlate = numberPlate;
        this.status = Status.AVAILABLE;
    }

    public String getId() { return id; }
    public String getName() { return name; }
    public CarType getType() { return type; }
    public int getSeats() { return seats; }
    public FuelType getFuelType() { return fuelType; }
    public double getPricePerHour() { return pricePerHour; }
    public Status getStatus() { return status; }
    public String getAdminId() { return adminId; }
    public String getColor() { return color; }
    public String getNumberPlate() { return numberPlate; }

    public void setName(String v) { name = v; }
    public void setType(CarType v) { type = v; }
    public void setSeats(int v) { seats = v; }
    public void setFuelType(FuelType v) { fuelType = v; }
    public void setPricePerHour(double v) { pricePerHour = v; }
    public void setStatus(Status v) { status = v; }
    public void setColor(String v) { color = v; }
    public void setNumberPlate(String v) { numberPlate = v; }

    public String toJson() {
        return String.format(
            "{\"id\":\"%s\",\"name\":\"%s\",\"type\":\"%s\",\"seats\":%d," +
            "\"fuelType\":\"%s\",\"pricePerHour\":%.2f,\"adminId\":\"%s\"," +
            "\"color\":\"%s\",\"numberPlate\":\"%s\",\"status\":\"%s\"}",
            id, name, type, seats, fuelType, pricePerHour, adminId, color, numberPlate, status
        );
    }
}
