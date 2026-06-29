package com.course.tankbattle.util;

import jakarta.servlet.http.HttpServletRequest;

import java.io.BufferedReader;
import java.util.stream.Collectors;

public final class RequestBodyUtil {
    private RequestBodyUtil() {
    }

    public static String read(HttpServletRequest request) {
        try (BufferedReader reader = request.getReader()) {
            return reader.lines().collect(Collectors.joining("\n"));
        } catch (Exception e) {
            throw new IllegalArgumentException("读取请求体失败", e);
        }
    }
}
