package com.course.tankbattle.model;

import java.time.LocalDateTime;

public class ScoreRecord {
    private long id;
    private String playerName;
    private int score;
    private int level;
    private int durationSeconds;
    private LocalDateTime createdAt;

    public ScoreRecord() {
    }

    public ScoreRecord(String playerName, int score, int level, int durationSeconds) {
        this.playerName = playerName;
        this.score = score;
        this.level = level;
        this.durationSeconds = durationSeconds;
    }

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public String getPlayerName() {
        return playerName;
    }

    public void setPlayerName(String playerName) {
        this.playerName = playerName;
    }

    public int getScore() {
        return score;
    }

    public void setScore(int score) {
        this.score = score;
    }

    public int getLevel() {
        return level;
    }

    public void setLevel(int level) {
        this.level = level;
    }

    public int getDurationSeconds() {
        return durationSeconds;
    }

    public void setDurationSeconds(int durationSeconds) {
        this.durationSeconds = durationSeconds;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
