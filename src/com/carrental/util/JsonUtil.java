package com.carrental.util;

import java.util.List;

public class JsonUtil {

    public static String ok(String dataJson) {
        return "{\"success\":true,\"data\":" + dataJson + "}";
    }

    public static String okMessage(String message) {
        return "{\"success\":true,\"message\":\"" + escape(message) + "\"}";
    }

    public static String error(String message) {
        return "{\"success\":false,\"message\":\"" + escape(message) + "\"}";
    }

    public static String arrayWrap(List<String> items) {
        return "[" + String.join(",", items) + "]";
    }

    public static String escape(String s) {
        if (s == null) return "";
        return s.replace("\\", "\\\\").replace("\"", "\\\"")
                .replace("\n", "\\n").replace("\r", "\\r").replace("\t", "\\t");
    }

    public static String getField(String json, String key) {
        String search = "\"" + key + "\"";
        int idx = json.indexOf(search);
        if (idx < 0) return null;
        idx += search.length();
        while (idx < json.length() && (json.charAt(idx) == ':' || json.charAt(idx) == ' ')) {
            idx++;
        }
        if (idx >= json.length()) return null;
        char first = json.charAt(idx);
        int QUOTE = 34;
        int BACKSLASH = 92;
        if (first == QUOTE) {
            int end = idx + 1;
            while (end < json.length()) {
                if (json.charAt(end) == QUOTE && json.charAt(end - 1) != BACKSLASH) {
                    break;
                }
                end++;
            }
            return json.substring(idx + 1, end);
        } else {
            int end = idx;
            while (end < json.length()) {
                char ch = json.charAt(end);
                if (ch == ',' || ch == ']') {
                    break;
                }
                end++;
            }
            return json.substring(idx, end).trim();
        }
    }
}
