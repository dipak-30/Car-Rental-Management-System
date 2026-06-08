package com.carrental.server;

import com.sun.net.httpserver.HttpServer;
import com.carrental.handler.*;
import com.carrental.repository.*;

import java.io.File;
import java.net.InetSocketAddress;
import java.util.concurrent.Executors;

public class Main {
    static final int PORT = 8080;

    public static void main(String[] args) throws Exception {
        // Repositories
        UserRepository    userRepo    = new UserRepository();
        CarRepository     carRepo     = new CarRepository();
        BookingRepository bookingRepo = new BookingRepository();

        // Resolve frontend directory relative to the JAR / working directory
        String frontendDir = resolveFrontendDir();

        // Create HTTP server
        HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);

        // API routes
        AuthHandler    authHandler    = new AuthHandler(userRepo);
        CarHandler     carHandler     = new CarHandler(carRepo);
        BookingHandler bookingHandler = new BookingHandler(bookingRepo, carRepo);

        server.createContext("/api/auth",     authHandler);
        server.createContext("/api/cars",     carHandler);
        server.createContext("/api/bookings", bookingHandler);

        // Static frontend
        server.createContext("/", new StaticFileHandler(frontendDir));

        server.setExecutor(Executors.newFixedThreadPool(10));
        server.start();

        System.out.println("╔══════════════════════════════════════════════════╗");
        System.out.println("║     DriveEase Car Rental — Server Started        ║");
        System.out.println("╠══════════════════════════════════════════════════╣");
        System.out.printf( "║   Open browser: http://localhost:%d               ║%n", PORT);
        System.out.println("║   Press Ctrl+C to stop                           ║");
        System.out.println("╠══════════════════════════════════════════════════╣");
        System.out.println("║  Demo Logins:                                    ║");
        System.out.println("║  Admin:    admin1 / admin2 / admin3  pw:admin123 ║");
        System.out.println("║  Customer: cust1 / cust2             pw:cust123  ║");
        System.out.println("╚══════════════════════════════════════════════════╝");
    }

    private static String resolveFrontendDir() {
        // Try common locations
        String[] candidates = {
            "frontend",
            "../frontend",
            "CarRentalWeb/frontend"
        };
        for (String c : candidates) {
            File f = new File(c);
            if (f.exists() && f.isDirectory()) return f.getAbsolutePath();
        }
        // fallback: same dir as running location
        return new File("frontend").getAbsolutePath();
    }
}
