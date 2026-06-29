package com.course.tankbattle.controller;

import com.course.tankbattle.model.ScoreRecord;
import com.course.tankbattle.service.ScoreService;
import com.course.tankbattle.util.JsonUtil;
import com.course.tankbattle.util.RequestBodyUtil;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.util.Map;

@WebServlet("/api/scores")
public class ScoreServlet extends HttpServlet {
    private final ScoreService scoreService = new ScoreService();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) throws IOException {
        int limit = parseLimit(request.getParameter("limit"));
        writeJson(response, scoreService.topScores(limit));
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            ScoreRecord record = JsonUtil.fromJson(RequestBodyUtil.read(request), ScoreRecord.class);
            writeJson(response, scoreService.saveScore(record));
        } catch (RuntimeException e) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            writeJson(response, Map.of("message", e.getMessage()));
        }
    }

    private int parseLimit(String value) {
        try {
            return value == null ? 10 : Integer.parseInt(value);
        } catch (NumberFormatException e) {
            return 10;
        }
    }

    private void writeJson(HttpServletResponse response, Object value) throws IOException {
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write(JsonUtil.toJson(value));
    }
}
