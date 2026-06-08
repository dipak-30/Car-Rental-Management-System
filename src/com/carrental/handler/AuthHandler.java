package com.carrental.handler;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.carrental.model.User;
import com.carrental.repository.UserRepository;
import com.carrental.util.JsonUtil;
import com.carrental.util.SessionManager;

import java.io.IOException;
import java.util.Optional;

public class AuthHandler extends BaseHandler implements HttpHandler {
    private final UserRepository userRepo;

    public AuthHandler(UserRepository userRepo) { this.userRepo = userRepo; }

    @Override
    public void handle(HttpExchange ex) throws IOException {
        String method = ex.getRequestMethod();
        String path   = ex.getRequestURI().getPath();

        if (method.equals("OPTIONS")) { sendOptions(ex); return; }

        if (method.equals("POST") && path.equals("/api/auth/login")) {
            handleLogin(ex);
        } else if (method.equals("POST") && path.equals("/api/auth/register")) {
            handleRegister(ex);
        } else if (method.equals("POST") && path.equals("/api/auth/logout")) {
            handleLogout(ex);
        } else {
            sendJson(ex, 404, JsonUtil.error("Not found"));
        }
    }

    private void handleLogin(HttpExchange ex) throws IOException {
        String body = readBody(ex);
        String id   = JsonUtil.getField(body, "id");
        String pass = JsonUtil.getField(body, "password");

        if (id == null || pass == null) {
            sendJson(ex, 400, JsonUtil.error("ID and password required")); return;
        }

        Optional<User> opt = userRepo.findByIdAndPassword(id.trim(), pass);
        if (opt.isEmpty()) {
            sendJson(ex, 401, JsonUtil.error("Invalid credentials")); return;
        }

        User user = opt.get();
        String token = SessionManager.createSession(user);
        String json = String.format(
            "{\"success\":true,\"token\":\"%s\",\"user\":%s}", token, user.toJson()
        );
        sendJson(ex, 200, json);
    }

    private void handleRegister(HttpExchange ex) throws IOException {
        String body  = readBody(ex);
        String id    = JsonUtil.getField(body, "id");
        String name  = JsonUtil.getField(body, "name");
        String pass  = JsonUtil.getField(body, "password");
        String phone = JsonUtil.getField(body, "phone");

        if (id == null || name == null || pass == null) {
            sendJson(ex, 400, JsonUtil.error("ID, name and password required")); return;
        }
        if (userRepo.existsById(id.trim())) {
            sendJson(ex, 409, JsonUtil.error("User ID already exists")); return;
        }

        User user = new User(id.trim(), name, pass, "customer", null, phone != null ? phone : "");
        userRepo.save(user);
        String token = SessionManager.createSession(user);
        String json  = String.format("{\"success\":true,\"token\":\"%s\",\"user\":%s}", token, user.toJson());
        sendJson(ex, 201, json);
    }

    private void handleLogout(HttpExchange ex) throws IOException {
        User user = getAuthUser(ex);
        if (user != null) {
            String auth = ex.getRequestHeaders().getFirst("Authorization");
            SessionManager.removeSession(auth.substring(7));
        }
        sendJson(ex, 200, JsonUtil.okMessage("Logged out successfully"));
    }
}
