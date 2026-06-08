package com.carrental.model;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

public class Booking {
    public enum Status { ACTIVE, COMPLETED, CANCELLED }
    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm");

    private String id, carId, customerId, customerName, destination;
    private int hours;
    private double totalPrice, pricePerHour;
    private Status status;
    private String startTime;

    public Booking(String id, String carId, String customerId, String customerName,
                   String destination, int hours, double pricePerHour) {
        this.id = id; this.carId = carId; this.customerId = customerId;
        this.customerName = customerName; this.destination = destination;
        this.hours = hours; this.pricePerHour = pricePerHour;
        this.totalPrice = hours * pricePerHour;
        this.status = Status.ACTIVE;
        this.startTime = LocalDateTime.now().format(FMT);
    }

    public String getId() { return id; }
    public String getCarId() { return carId; }
    public String getCustomerId() { return customerId; }
    public String getCustomerName() { return customerName; }
    public String getDestination() { return destination; }
    public int getHours() { return hours; }
    public double getTotalPrice() { return totalPrice; }
    public double getPricePerHour() { return pricePerHour; }
    public Status getStatus() { return status; }
    public String getStartTime() { return startTime; }

    public void setStatus(Status s) { status = s; }
    public void setDestination(String d) { destination = d; }

    public void extendRental(int extraHours) {
        this.hours += extraHours;
        this.totalPrice += extraHours * pricePerHour;
    }

    public String toJson(String carName) {
        return String.format(
            "{\"id\":\"%s\",\"carId\":\"%s\",\"carName\":\"%s\",\"customerId\":\"%s\"," +
            "\"customerName\":\"%s\",\"destination\":\"%s\",\"hours\":%d," +
            "\"totalPrice\":%.2f,\"pricePerHour\":%.2f,\"status\":\"%s\",\"startTime\":\"%s\"}",
            id, carId, carName, customerId, customerName, destination,
            hours, totalPrice, pricePerHour, status, startTime
        );
    }
}
