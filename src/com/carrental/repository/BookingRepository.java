package com.carrental.repository;

import com.carrental.model.Booking;
import java.util.*;

public class BookingRepository {
    private final List<Booking> bookings = new ArrayList<>();

    public void save(Booking b) { bookings.add(b); }
    public Optional<Booking> findById(String id) { return bookings.stream().filter(b->b.getId().equals(id)).findFirst(); }
    public List<Booking> findAll() { return new ArrayList<>(bookings); }
    public List<Booking> findByCustomerId(String cid) { List<Booking> r=new ArrayList<>(); for(Booking b:bookings) if(b.getCustomerId().equals(cid)) r.add(b); return r; }
    public List<Booking> findByCarId(String cid) { List<Booking> r=new ArrayList<>(); for(Booking b:bookings) if(b.getCarId().equals(cid)) r.add(b); return r; }

    public String generateId() {
        int max=0;
        for(Booking b:bookings){ try{ max=Math.max(max,Integer.parseInt(b.getId().substring(1))); }catch(Exception ignored){} }
        return String.format("B%03d",max+1);
    }
}
