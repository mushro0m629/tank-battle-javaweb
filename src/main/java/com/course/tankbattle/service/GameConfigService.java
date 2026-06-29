package com.course.tankbattle.service;

import com.course.tankbattle.model.GameConfig;

public class GameConfigService {
    public GameConfig defaultConfig() {
        return new GameConfig(960, 560, 7, 3);
    }
}
