package com.course.tankbattle.controller;

import com.course.tankbattle.service.GameConfigService;
import com.course.tankbattle.util.JsonUtil;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;

@WebServlet("/api/config")
public class ConfigServlet extends HttpServlet {
    private final GameConfigService gameConfigService = new GameConfigService();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write(JsonUtil.toJson(gameConfigService.defaultConfig()));
    }
}
