<%@ page contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<!doctype html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>JavaWeb 坦克大战</title>
    <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/game.css">
</head>
<body>
<main class="shell">
    <section class="hud">
        <div>
            <h1>JavaWeb 坦克大战</h1>
            <p>Servlet + JSP + JDBC + 三层架构课程项目</p>
        </div>
        <div class="stats">
            <span>得分 <strong id="score">0</strong></span>
            <span>生命 <strong id="lives">3</strong></span>
            <span>关卡 <strong id="level">1</strong></span>
            <span>时间 <strong id="time">0s</strong></span>
        </div>
    </section>

    <section class="game-layout">
        <div class="battlefield">
            <canvas id="gameCanvas" width="960" height="560" aria-label="坦克大战游戏画布"></canvas>
            <div id="overlay" class="overlay">
                <h2>准备战斗</h2>
                <p>W/A/S/D 或方向键移动，空格发射炮弹。</p>
                <button id="startBtn" type="button">开始游戏</button>
            </div>
        </div>

        <aside class="panel">
            <form id="scoreForm" class="score-form">
                <label for="playerName">玩家昵称</label>
                <input id="playerName" name="playerName" maxlength="32" placeholder="Player" autocomplete="nickname">
                <button type="submit">保存成绩</button>
            </form>

            <div class="leaderboard">
                <h2>排行榜</h2>
                <ol id="leaderboard"></ol>
            </div>
        </aside>
    </section>
</main>

<script>
    window.APP_CONTEXT = '${pageContext.request.contextPath}';
</script>
<script src="${pageContext.request.contextPath}/assets/js/game.js"></script>
</body>
</html>
