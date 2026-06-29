package com.course.tankbattle.util;

import java.sql.Connection;

public final class TransactionManager {
    private TransactionManager() {
    }

    public static <T> T execute(TransactionCallback<T> callback) {
        try (Connection connection = DBUtil.getConnection()) {
            boolean oldAutoCommit = connection.getAutoCommit();
            connection.setAutoCommit(false);
            try {
                T result = callback.doInTransaction(connection);
                connection.commit();
                connection.setAutoCommit(oldAutoCommit);
                return result;
            } catch (Exception e) {
                connection.rollback();
                throw new IllegalStateException("事务执行失败，已回滚", e);
            }
        } catch (Exception e) {
            if (e instanceof IllegalStateException) {
                throw (IllegalStateException) e;
            }
            throw new IllegalStateException("事务资源关闭失败", e);
        }
    }

    @FunctionalInterface
    public interface TransactionCallback<T> {
        T doInTransaction(Connection connection) throws Exception;
    }
}
