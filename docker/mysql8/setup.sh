#!/bin/sh
# ============================================================
# 新站专用 MySQL 8.0 实例（与共享的 5.7 实例物理隔离）
#
# 为什么独立实例：utf8mb4_0900_ai_ci 是 8.0 特性，而升级共享实例
# 会波及 /www/wwwroot/test.dzyjzj.com（硬约束：不可修改）。
# 详见 docs/db/README.md §3。
#
# 用法：sh docker/mysql8/setup.sh   （在服务器上执行）
# ============================================================
set -e

mkdir -p /b2b/mysql8/data /b2b/mysql8/conf

cat > /b2b/mysql8/conf/my.cnf <<'EOF'
[mysqld]
character-set-server=utf8mb4
collation-server=utf8mb4_0900_ai_ci
default-time-zone='+08:00'
innodb_buffer_pool_size=2G
innodb_log_file_size=512M
max_connections=500
skip-name-resolve
slow_query_log=ON
slow_query_log_file=/var/lib/mysql/slow.log
long_query_time=1
# 与源库 (5.7) 对齐：源库未开 ONLY_FULL_GROUP_BY / NO_ZERO_DATE，
# 开启会导致应用现有 GROUP BY 查询与历史零值日期插入失败。
# 收紧计划见 docs/db/README.md「sql_mode」。
sql_mode=NO_ENGINE_SUBSTITUTION
EOF

docker rm -f mysql8-new 2>/dev/null || true

docker run -d --name mysql8-new --restart unless-stopped \
  -p 3307:3306 \
  -v /b2b/mysql8/data:/var/lib/mysql \
  -v /b2b/mysql8/conf/my.cnf:/etc/mysql/conf.d/my.cnf:ro \
  -e MYSQL_ROOT_PASSWORD=huayu2024 \
  mysql:8.0

echo "waiting for mysql8-new..."
sleep 25

docker exec mysql8-new mysql -uroot -phuayu2024 -e \
  "CREATE DATABASE IF NOT EXISTS nshop_tp8_v2 CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci"

docker exec mysql8-new mysql -uroot -phuayu2024 -e "SELECT VERSION(), @@sql_mode"
echo "OK: mysql8-new on 3307, database nshop_tp8_v2"
