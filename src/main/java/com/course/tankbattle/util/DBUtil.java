package com.course.tankbattle.util;

import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.sql.Connection;
import java.sql.Statement;
import java.util.stream.Collectors;

public final class DBUtil {
    private static final HikariDataSource DATA_SOURCE;

    static {
        HikariConfig config = new HikariConfig();
        config.setJdbcUrl("jdbc:h2:file:./data/tankbattle;MODE=MySQL;DATABASE_TO_UPPER=false");
        config.setUsername("sa");
        config.setPassword("");
        config.setDriverClassName("org.h2.Driver");
        config.setMaximumPoolSize(10);
        config.setMinimumIdle(2);
        config.setPoolName("TankBattlePool");

        DATA_SOURCE = new HikariDataSource(config);
        initSchema();
    }

    private DBUtil() {
    }

    public static Connection getConnection() {
        try {
            return DATA_SOURCE.getConnection();
        } catch (Exception e) {
            throw new IllegalStateException("获取数据库连接失败", e);
        }
    }

    private static void initSchema() {
        try (InputStream input = DBUtil.class.getClassLoader().getResourceAsStream("db/schema.sql")) {
            if (input == null) {
                throw new IllegalStateException("未找到数据库初始化脚本 db/schema.sql");
            }
            String sql = new BufferedReader(new InputStreamReader(input, StandardCharsets.UTF_8))
                    .lines()
                    .collect(Collectors.joining("\n"));
            try (Connection connection = DATA_SOURCE.getConnection();
                 Statement statement = connection.createStatement()) {
                statement.execute(sql);
            }
        } catch (Exception e) {
            throw new IllegalStateException("初始化数据库失败", e);
        }
    }
}
