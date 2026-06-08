package com.carrental.repository;

import com.carrental.model.User;
import java.util.*;

public class UserRepository {
    private final List<User> users = new ArrayList<>();

    public UserRepository() {
        users.add(new User("admin1","Rajesh Patil",   "admin123","admin","Rajesh Motors",     "9876543210"));
        users.add(new User("admin2","Suresh Shah",    "admin123","admin","Suresh Car Rentals","9876543211"));
        users.add(new User("admin3","Anita Desai",    "admin123","admin","Anita Drives",      "9876543212"));
        users.add(new User("cust1", "Priya Sharma",   "cust123", "customer",null,"9123456780"));
        users.add(new User("cust2", "Amit Kumar",     "cust123", "customer",null,"9123456781"));
    }

    public void save(User u) { users.add(u); }

    public Optional<User> findByIdAndPassword(String id, String pass) {
        return users.stream().filter(u -> u.getId().equals(id) && u.getPassword().equals(pass)).findFirst();
    }

    public Optional<User> findById(String id) {
        return users.stream().filter(u -> u.getId().equals(id)).findFirst();
    }

    public boolean existsById(String id) {
        return users.stream().anyMatch(u -> u.getId().equals(id));
    }
}
