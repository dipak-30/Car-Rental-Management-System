package com.carrental.handler;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.carrental.model.*;
import com.carrental.repository.*;
import com.carrental.util.JsonUtil;

import java.io.IOException;
import java.util.*;

public class BookingHandler extends BaseHandler implements HttpHandler {
    private final BookingRepository bookingRepo;
    private final CarRepository carRepo;

    public BookingHandler(BookingRepository bookingRepo, CarRepository carRepo) {
        this.bookingRepo = bookingRepo; this.carRepo = carRepo;
    }

    @Override
    public void handle(HttpExchange ex) throws IOException {
        String method = ex.getRequestMethod();
        String path   = ex.getRequestURI().getPath();

        if (method.equals("OPTIONS")) { sendOptions(ex); return; }

        if (method.equals("GET")  && path.equals("/api/bookings"))                          { handleGetBookings(ex); return; }
        if (method.equals("POST") && path.equals("/api/bookings"))                          { handleCreateBooking(ex); return; }
        if (method.equals("PUT")  && path.startsWith("/api/bookings/") && path.endsWith("/cancel"))  { handleCancel(ex, extractId(path, "/cancel")); return; }
        if (method.equals("PUT")  && path.startsWith("/api/bookings/") && path.endsWith("/complete")){ handleComplete(ex, extractId(path, "/complete")); return; }
        if (method.equals("PUT")  && path.startsWith("/api/bookings/") && path.endsWith("/extend"))  { handleExtend(ex, extractId(path, "/extend")); return; }
        if (method.equals("PUT")  && path.startsWith("/api/bookings/") && path.endsWith("/destination")){ handleDestination(ex, extractId(path, "/destination")); return; }

        sendJson(ex, 404, JsonUtil.error("Not found"));
    }

    private String extractId(String path, String suffix) {
        String p = path.substring("/api/bookings/".length());
        return p.substring(0, p.length() - suffix.length());
    }

    private void handleGetBookings(HttpExchange ex) throws IOException {
        User user = getAuthUser(ex);
        if (user == null) { sendJson(ex, 401, JsonUtil.error("Unauthorized")); return; }

        List<Booking> bookings;
        if (user.getRole().equals("customer")) {
            bookings = bookingRepo.findByCustomerId(user.getId());
        } else {
            // admin: get bookings for their cars only
            bookings = new ArrayList<>();
            for (Car car : carRepo.findByAdminId(user.getId())) {
                bookings.addAll(bookingRepo.findByCarId(car.getId()));
            }
        }

        List<String> jsons = new ArrayList<>();
        for (Booking b : bookings) {
            String carName = carRepo.findById(b.getCarId()).map(Car::getName).orElse("N/A");
            jsons.add(b.toJson(carName));
        }
        sendJson(ex, 200, JsonUtil.ok(JsonUtil.arrayWrap(jsons)));
    }

    private void handleCreateBooking(HttpExchange ex) throws IOException {
        User user = getAuthUser(ex);
        if (user == null || !user.getRole().equals("customer")) {
            sendJson(ex, 403, JsonUtil.error("Customer login required")); return;
        }
        String body   = readBody(ex);
        String carId  = JsonUtil.getField(body, "carId");
        String dest   = JsonUtil.getField(body, "destination");
        String hoursS = JsonUtil.getField(body, "hours");

        if (carId == null || dest == null || hoursS == null) {
            sendJson(ex, 400, JsonUtil.error("carId, destination and hours required")); return;
        }
        Optional<Car> opt = carRepo.findById(carId);
        if (opt.isEmpty())                                       { sendJson(ex, 404, JsonUtil.error("Car not found")); return; }
        if (opt.get().getStatus() != Car.Status.AVAILABLE)      { sendJson(ex, 400, JsonUtil.error("Car is not available")); return; }

        int hours = Integer.parseInt(hoursS);
        if (hours < 1) { sendJson(ex, 400, JsonUtil.error("Minimum 1 hour required")); return; }

        Car car = opt.get();
        Booking booking = new Booking(bookingRepo.generateId(), carId, user.getId(),
                user.getName(), dest, hours, car.getPricePerHour());
        bookingRepo.save(booking);
        car.setStatus(Car.Status.BOOKED);
        carRepo.update(car);

        String carName = car.getName();
        sendJson(ex, 201, JsonUtil.ok(booking.toJson(carName)));
    }

    private void handleCancel(HttpExchange ex, String bookingId) throws IOException {
        User user = getAuthUser(ex);
        if (user == null) { sendJson(ex, 401, JsonUtil.error("Unauthorized")); return; }
        Optional<Booking> opt = bookingRepo.findById(bookingId);
        if (opt.isEmpty()) { sendJson(ex, 404, JsonUtil.error("Booking not found")); return; }
        Booking b = opt.get();
        if (!b.getCustomerId().equals(user.getId()) && !user.getRole().equals("admin")) {
            sendJson(ex, 403, JsonUtil.error("Not authorized")); return;
        }
        if (b.getStatus() != Booking.Status.ACTIVE) { sendJson(ex, 400, JsonUtil.error("Booking is not active")); return; }
        b.setStatus(Booking.Status.CANCELLED);
        carRepo.findById(b.getCarId()).ifPresent(c -> { c.setStatus(Car.Status.AVAILABLE); carRepo.update(c); });
        sendJson(ex, 200, JsonUtil.okMessage("Booking cancelled"));
    }

    private void handleComplete(HttpExchange ex, String bookingId) throws IOException {
        User user = getAuthUser(ex);
        if (user == null || !user.getRole().equals("admin")) { sendJson(ex, 403, JsonUtil.error("Admin required")); return; }
        Optional<Booking> opt = bookingRepo.findById(bookingId);
        if (opt.isEmpty()) { sendJson(ex, 404, JsonUtil.error("Booking not found")); return; }
        Booking b = opt.get();
        if (b.getStatus() != Booking.Status.ACTIVE) { sendJson(ex, 400, JsonUtil.error("Not active")); return; }
        b.setStatus(Booking.Status.COMPLETED);
        carRepo.findById(b.getCarId()).ifPresent(c -> { c.setStatus(Car.Status.AVAILABLE); carRepo.update(c); });
        sendJson(ex, 200, JsonUtil.okMessage("Booking completed"));
    }

    private void handleExtend(HttpExchange ex, String bookingId) throws IOException {
        User user = getAuthUser(ex);
        if (user == null) { sendJson(ex, 401, JsonUtil.error("Unauthorized")); return; }
        Optional<Booking> opt = bookingRepo.findById(bookingId);
        if (opt.isEmpty()) { sendJson(ex, 404, JsonUtil.error("Booking not found")); return; }
        Booking b = opt.get();
        if (!b.getCustomerId().equals(user.getId())) { sendJson(ex, 403, JsonUtil.error("Not your booking")); return; }
        if (b.getStatus() != Booking.Status.ACTIVE)  { sendJson(ex, 400, JsonUtil.error("Booking is not active")); return; }

        String body   = readBody(ex);
        String extraS = JsonUtil.getField(body, "extraHours");
        if (extraS == null) { sendJson(ex, 400, JsonUtil.error("extraHours required")); return; }
        int extra = Integer.parseInt(extraS);
        if (extra < 1) { sendJson(ex, 400, JsonUtil.error("Minimum 1 hour")); return; }
        b.extendRental(extra);
        String carName = carRepo.findById(b.getCarId()).map(Car::getName).orElse("N/A");
        sendJson(ex, 200, JsonUtil.ok(b.toJson(carName)));
    }

    private void handleDestination(HttpExchange ex, String bookingId) throws IOException {
        User user = getAuthUser(ex);
        if (user == null) { sendJson(ex, 401, JsonUtil.error("Unauthorized")); return; }
        Optional<Booking> opt = bookingRepo.findById(bookingId);
        if (opt.isEmpty()) { sendJson(ex, 404, JsonUtil.error("Booking not found")); return; }
        Booking b = opt.get();
        if (!b.getCustomerId().equals(user.getId())) { sendJson(ex, 403, JsonUtil.error("Not your booking")); return; }
        if (b.getStatus() != Booking.Status.ACTIVE)  { sendJson(ex, 400, JsonUtil.error("Booking is not active")); return; }

        String body = readBody(ex);
        String dest = JsonUtil.getField(body, "destination");
        if (dest == null || dest.isBlank()) { sendJson(ex, 400, JsonUtil.error("Destination required")); return; }
        b.setDestination(dest);
        String carName = carRepo.findById(b.getCarId()).map(Car::getName).orElse("N/A");
        sendJson(ex, 200, JsonUtil.ok(b.toJson(carName)));
    }
}
