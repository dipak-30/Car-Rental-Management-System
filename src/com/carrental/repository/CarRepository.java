package com.carrental.repository;

import com.carrental.model.Car;
import java.util.*;

public class CarRepository {
    private final List<Car> cars = new ArrayList<>();

    public CarRepository() {
        cars.add(new Car("C001","Maruti Swift",   Car.CarType.HATCHBACK,5,Car.FuelType.PETROL, 800, "admin1","Silver","MH12-AB1234"));
        cars.add(new Car("C002","Toyota Innova",  Car.CarType.SUV,      7,Car.FuelType.DIESEL, 1800,"admin1","White", "MH12-CD5678"));
        cars.add(new Car("C003","Honda City",     Car.CarType.SEDAN,    5,Car.FuelType.PETROL, 1200,"admin1","Blue",  "MH12-EF9012"));
        cars.add(new Car("C004","Mahindra Thar",  Car.CarType.SUV,      4,Car.FuelType.DIESEL, 2200,"admin2","Red",   "MH14-GH3456"));
        cars.add(new Car("C005","Hyundai Verna",  Car.CarType.SEDAN,    5,Car.FuelType.PETROL, 1100,"admin2","Grey",  "MH14-IJ7890"));
        cars.add(new Car("C006","BMW 5 Series",   Car.CarType.LUXURY,   5,Car.FuelType.PETROL, 5500,"admin3","Black", "MH01-KL2345"));
        cars.add(new Car("C007","Toyota HiAce",   Car.CarType.VAN,      12,Car.FuelType.DIESEL,2500,"admin3","White", "MH01-MN6789"));
    }

    public void save(Car c) { cars.add(c); }
    public void update(Car c) { 
        for(int i=0; i<cars.size(); i++) { 
            if(cars.get(i).getId().equals(c.getId())) { 
                cars.set(i, c); 
                return; 
            } 
        } 
    }
    public void remove(String id) { cars.removeIf(c -> c.getId().equals(id)); }
    public Optional<Car> findById(String id) { return cars.stream().filter(c->c.getId().equals(id)).findFirst(); }
    public List<Car> findAll() { return new ArrayList<>(cars); }
    public List<Car> findByAdminId(String adminId) { List<Car> r=new ArrayList<>(); for(Car c:cars) if(c.getAdminId().equals(adminId)) r.add(c); return r; }
    public List<Car> findAvailable() { List<Car> r=new ArrayList<>(); for(Car c:cars) if(c.getStatus()==Car.Status.AVAILABLE) r.add(c); return r; }

    public String generateId() {
        int max=0;
        for(Car c:cars){ try{ max=Math.max(max,Integer.parseInt(c.getId().substring(1))); }catch(Exception ignored){} }
        return String.format("C%03d",max+1);
    }
}
