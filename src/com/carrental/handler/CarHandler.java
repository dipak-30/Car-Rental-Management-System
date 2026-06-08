package com.carrental.handler;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.carrental.model.Car;
import com.carrental.model.User;
import com.carrental.repository.CarRepository;
import com.carrental.util.JsonUtil;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class CarHandler extends BaseHandler implements HttpHandler {
    private final CarRepository carRepo;

    public CarHandler(CarRepository carRepo) { this.carRepo = carRepo; }

    @Override
    public void handle(HttpExchange ex) throws IOException {
        String method = ex.getRequestMethod();
        String path   = ex.getRequestURI().getPath();

        if (method.equals("OPTIONS")) { sendOptions(ex); return; }

        // GET /api/cars  or  GET /api/cars?adminId=admin1  or  GET /api/cars?available=true
        if (method.equals("GET") && path.equals("/api/cars")) {
            handleGetCars(ex); return;
        }
        // POST /api/cars  — admin adds car
        if (method.equals("POST") && path.equals("/api/cars")) {
            handleAddCar(ex); return;
        }
        // PUT /api/cars/{id}
        if (method.equals("PUT") && path.startsWith("/api/cars/")) {
            handleUpdateCar(ex, path.substring("/api/cars/".length())); return;
        }
        // DELETE /api/cars/{id}
        if (method.equals("DELETE") && path.startsWith("/api/cars/")) {
            handleDeleteCar(ex, path.substring("/api/cars/".length())); return;
        }
        sendJson(ex, 404, JsonUtil.error("Not found"));
    }

    private void handleGetCars(HttpExchange ex) throws IOException {
        String adminId   = getQueryParam(ex, "adminId");
        String available = getQueryParam(ex, "available");

        List<Car> cars;
        if (adminId != null)         cars = carRepo.findByAdminId(adminId);
        else if ("true".equals(available)) cars = carRepo.findAvailable();
        else                         cars = carRepo.findAll();

        List<String> jsons = new ArrayList<>();
        for (Car c : cars) jsons.add(c.toJson());
        sendJson(ex, 200, JsonUtil.ok(JsonUtil.arrayWrap(jsons)));
    }

    private void handleAddCar(HttpExchange ex) throws IOException {
        User user = getAuthUser(ex);
        if (user == null || !user.getRole().equals("admin")) {
            sendJson(ex, 403, JsonUtil.error("Admin access required")); return;
        }
        String body = readBody(ex);
        try {
            String name   = JsonUtil.getField(body, "name");
            String type   = JsonUtil.getField(body, "type");
            String fuel   = JsonUtil.getField(body, "fuelType");
            String color  = JsonUtil.getField(body, "color");
            String plate  = JsonUtil.getField(body, "numberPlate");
            int seats     = Integer.parseInt(JsonUtil.getField(body, "seats"));
            double price  = Double.parseDouble(JsonUtil.getField(body, "pricePerHour"));

            Car car = new Car(carRepo.generateId(), name,
                Car.CarType.valueOf(type.toUpperCase()),
                seats,
                Car.FuelType.valueOf(fuel.toUpperCase()),
                price, user.getId(), color, plate);
            carRepo.save(car);
            sendJson(ex, 201, JsonUtil.ok(car.toJson()));
        } catch (Exception e) {
            sendJson(ex, 400, JsonUtil.error("Invalid car data: " + e.getMessage()));
        }
    }

    private void handleUpdateCar(HttpExchange ex, String carId) throws IOException {
        User user = getAuthUser(ex);
        if (user == null || !user.getRole().equals("admin")) {
            sendJson(ex, 403, JsonUtil.error("Admin access required")); return;
        }
        Optional<Car> opt = carRepo.findById(carId);
        if (opt.isEmpty()) { sendJson(ex, 404, JsonUtil.error("Car not found")); return; }
        Car car = opt.get();
        if (!car.getAdminId().equals(user.getId())) {
            sendJson(ex, 403, JsonUtil.error("Not your car")); return;
        }

        String body = readBody(ex);
        String name   = JsonUtil.getField(body, "name");
        String type   = JsonUtil.getField(body, "type");
        String fuel   = JsonUtil.getField(body, "fuelType");
        String color  = JsonUtil.getField(body, "color");
        String plate  = JsonUtil.getField(body, "numberPlate");
        String status = JsonUtil.getField(body, "status");
        String seats  = JsonUtil.getField(body, "seats");
        String price  = JsonUtil.getField(body, "pricePerHour");

        if (name   != null) car.setName(name);
        if (type   != null) car.setType(Car.CarType.valueOf(type.toUpperCase()));
        if (fuel   != null) car.setFuelType(Car.FuelType.valueOf(fuel.toUpperCase()));
        if (color  != null) car.setColor(color);
        if (plate  != null) car.setNumberPlate(plate);
        if (status != null) car.setStatus(Car.Status.valueOf(status.toUpperCase()));
        if (seats  != null) car.setSeats(Integer.parseInt(seats));
        if (price  != null) car.setPricePerHour(Double.parseDouble(price));

        sendJson(ex, 200, JsonUtil.ok(car.toJson()));
    }

    private void handleDeleteCar(HttpExchange ex, String carId) throws IOException {
        User user = getAuthUser(ex);
        if (user == null || !user.getRole().equals("admin")) {
            sendJson(ex, 403, JsonUtil.error("Admin access required")); return;
        }
        Optional<Car> opt = carRepo.findById(carId);
        if (opt.isEmpty()) { sendJson(ex, 404, JsonUtil.error("Car not found")); return; }
        Car car = opt.get();
        if (!car.getAdminId().equals(user.getId())) {
            sendJson(ex, 403, JsonUtil.error("Not your car")); return;
        }
        if (car.getStatus() == Car.Status.BOOKED) {
            sendJson(ex, 400, JsonUtil.error("Cannot remove a currently booked car")); return;
        }
        carRepo.remove(carId);
        sendJson(ex, 200, JsonUtil.okMessage("Car removed successfully"));
    }
}
