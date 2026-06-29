package com.course.tankbattle.model;

public class GameConfig {
    private final int mapWidth;
    private final int mapHeight;
    private final int maxEnemyCount;
    private final int playerLives;

    public GameConfig(int mapWidth, int mapHeight, int maxEnemyCount, int playerLives) {
        this.mapWidth = mapWidth;
        this.mapHeight = mapHeight;
        this.maxEnemyCount = maxEnemyCount;
        this.playerLives = playerLives;
    }

    public int getMapWidth() {
        return mapWidth;
    }

    public int getMapHeight() {
        return mapHeight;
    }

    public int getMaxEnemyCount() {
        return maxEnemyCount;
    }

    public int getPlayerLives() {
        return playerLives;
    }
}
