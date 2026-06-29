# JavaWeb 坦克大战课程项目

这是一个面向 Java 课程设计的坦克大战游戏，覆盖：

- Java 编程基础：实体类、集合、异常、枚举、面向对象封装。
- Java 数据访问：JDBC 基本操作、事务控制、HikariCP 数据库连接池。
- Java 三层架构：Controller(Servlet) -> Service -> DAO。
- JavaWeb 编程：Servlet、JSP、过滤器、Session、常见静态资源组织。

## 技术栈

- JDK 17+
- Tomcat 10+
- Maven 3.8+
- Servlet 6 / JSP 3
- H2 数据库
- HikariCP 连接池
- HTML5 Canvas

## 运行方式

```bash
mvn clean package
```

将生成的 `target/tank-battle.war` 部署到 Tomcat 10，然后访问：

```text
http://localhost:8080/tank-battle/
```

## 游戏玩法

- `W/A/S/D` 或方向键移动。
- 空格发射炮弹。
- 击毁敌方坦克得分，撞墙或被击中会损失生命。
- 游戏结束后输入昵称保存成绩。

## 项目结构

```text
src/main/java/com/course/tankbattle
├── controller  Servlet 控制层
├── service     业务层，包含事务控制
├── dao         JDBC 数据访问层
├── model       实体模型
├── util        连接池、事务、请求工具
└── filter      编码过滤器
```

## 课程点对应

- `DBUtil`：初始化 HikariCP 连接池。
- `TransactionManager`：统一提交和回滚事务。
- `ScoreDao`：JDBC 增删查基础操作。
- `ScoreService`：业务层封装，调用 DAO 并控制事务。
- `ScoreServlet`：Servlet 接收 AJAX 请求并返回 JSON。
- `index.jsp`：JSP 页面作为游戏入口。
