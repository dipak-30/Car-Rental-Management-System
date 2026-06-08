package com.carrental.handler;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;

import java.io.*;
import java.nio.file.*;

public class StaticFileHandler implements HttpHandler {
    private final String frontendDir;

    public StaticFileHandler(String frontendDir) {
        this.frontendDir = frontendDir;
    }

    @Override
    public void handle(HttpExchange ex) throws IOException {
        String uriPath = ex.getRequestURI().getPath();

        // Default to index.html
        if (uriPath.equals("/") || uriPath.isEmpty()) uriPath = "/index.html";

        File file = new File(frontendDir + uriPath);

        // SPA fallback — serve index.html for unknown routes
        if (!file.exists() || file.isDirectory()) {
            file = new File(frontendDir + "/index.html");
        }

        if (!file.exists()) {
            String msg = "404 Not Found";
            ex.sendResponseHeaders(404, msg.length());
            ex.getResponseBody().write(msg.getBytes());
            ex.getResponseBody().close();
            return;
        }

        String mime = getMimeType(file.getName());
        byte[] bytes = Files.readAllBytes(file.toPath());

        ex.getResponseHeaders().set("Content-Type", mime);
        ex.getResponseHeaders().set("Cache-Control", "no-cache");
        ex.sendResponseHeaders(200, bytes.length);
        try (OutputStream os = ex.getResponseBody()) { os.write(bytes); }
    }

    private String getMimeType(String name) {
        if (name.endsWith(".html")) return "text/html; charset=UTF-8";
        if (name.endsWith(".css"))  return "text/css; charset=UTF-8";
        if (name.endsWith(".js"))   return "application/javascript; charset=UTF-8";
        if (name.endsWith(".json")) return "application/json";
        if (name.endsWith(".png"))  return "image/png";
        if (name.endsWith(".ico"))  return "image/x-icon";
        if (name.endsWith(".svg"))  return "image/svg+xml";
        return "application/octet-stream";
    }
}
