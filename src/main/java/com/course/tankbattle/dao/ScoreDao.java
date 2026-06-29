package com.course.tankbattle.dao;

import com.course.tankbattle.model.ScoreRecord;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;
import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.List;

public class ScoreDao {
    public long insert(Connection connection, ScoreRecord record) throws Exception {
        String sql = """
                INSERT INTO scores(player_name, score, level, duration_seconds)
                VALUES (?, ?, ?, ?)
                """;
        try (PreparedStatement statement = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            statement.setString(1, record.getPlayerName());
            statement.setInt(2, record.getScore());
            statement.setInt(3, record.getLevel());
            statement.setInt(4, record.getDurationSeconds());
            statement.executeUpdate();
            try (ResultSet keys = statement.getGeneratedKeys()) {
                return keys.next() ? keys.getLong(1) : 0L;
            }
        }
    }

    public List<ScoreRecord> findTop(Connection connection, int limit) throws Exception {
        String sql = """
                SELECT id, player_name, score, level, duration_seconds, created_at
                FROM scores
                ORDER BY score DESC, duration_seconds ASC, created_at ASC
                LIMIT ?
                """;
        try (PreparedStatement statement = connection.prepareStatement(sql)) {
            statement.setInt(1, limit);
            try (ResultSet rs = statement.executeQuery()) {
                List<ScoreRecord> records = new ArrayList<>();
                while (rs.next()) {
                    records.add(mapRow(rs));
                }
                return records;
            }
        }
    }

    private ScoreRecord mapRow(ResultSet rs) throws Exception {
        ScoreRecord record = new ScoreRecord();
        record.setId(rs.getLong("id"));
        record.setPlayerName(rs.getString("player_name"));
        record.setScore(rs.getInt("score"));
        record.setLevel(rs.getInt("level"));
        record.setDurationSeconds(rs.getInt("duration_seconds"));
        Timestamp createdAt = rs.getTimestamp("created_at");
        if (createdAt != null) {
            record.setCreatedAt(createdAt.toLocalDateTime());
        }
        return record;
    }
}
