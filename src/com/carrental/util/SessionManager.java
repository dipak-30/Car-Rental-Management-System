package com.carrental.util;

import com.carrental.model.User;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

public class SessionManager {
    private static final Map<String, User> sessions = new ConcurrentHashMap<>();

    public static String createSession(User user) {
        String token = UUID.randomUUID().toString();
        sessions.put(token, user);
        return token;
    }

    public static User getUser(String token) {
        if (token == null) return null;
        return sessions.get(token.trim());
    }

    public static void removeSession(String token) {
        if (token != null) sessions.remove(token.trim());
    }

    public static boolean isValid(String token) {
        return token != null && sessions.containsKey(token.trim());
    }
}
