package com.course.tankbattle.service;

import com.course.tankbattle.dao.ScoreDao;
import com.course.tankbattle.model.ScoreRecord;
import com.course.tankbattle.util.TransactionManager;

import java.util.List;

public class ScoreService {
    private final ScoreDao scoreDao = new ScoreDao();

    public ScoreRecord saveScore(ScoreRecord record) {
        validate(record);
        return TransactionManager.execute(connection -> {
            long id = scoreDao.insert(connection, record);
            record.setId(id);
            return record;
        });
    }

    public List<ScoreRecord> topScores(int limit) {
        int safeLimit = Math.max(1, Math.min(limit, 20));
        return TransactionManager.execute(connection -> scoreDao.findTop(connection, safeLimit));
    }

    private void validate(ScoreRecord record) {
        if (record == null) {
            throw new IllegalArgumentException("成绩不能为空");
        }
        String playerName = record.getPlayerName() == null ? "" : record.getPlayerName().trim();
        if (playerName.isBlank()) {
            playerName = "Player";
        }
        if (playerName.length() > 32) {
            playerName = playerName.substring(0, 32);
        }
        record.setPlayerName(playerName);
        record.setScore(Math.max(0, record.getScore()));
        record.setLevel(Math.max(1, record.getLevel()));
        record.setDurationSeconds(Math.max(0, record.getDurationSeconds()));
    }
}
