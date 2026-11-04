#!/usr/bin/env bash
# 20261104_user_search_migrate：给 sp_user_search 增加 has_result 列与 idx_create_time 索引
# 分四步执行：dry（只读基线）→ backup（整表备份）→ apply（执行 DDL）→ verify（执行后核对+幂等复跑）
# 用法：bash 20261104_user_search_migrate.sh dry|backup|apply|verify
# 注意：MySQL DDL 隐式提交、不能包事务，安全性由「只加不删 + 整表备份 + 回滚 SQL」保证
set -euo pipefail

DB=nshop_tp8_v2
TABLE=sp_user_search
CONTAINER=mysql8-new
BACKUP_DIR=/www/wwwroot/backups/new.dzyjzj.com/database
BACKUP_LINK=$BACKUP_DIR/user_search_before_has_result_latest.sql.gz
SQL_FILE=/tmp/20261104_user_search_has_result.sql
TMP_SQL=/tmp/20261104_user_search_backup_check.sql

# runSql：把 SQL 经 stdin 交给 mysql8-new 容器自带的客户端执行（容器内 socket 不可用，必须走 TCP）
runSql() {
  printf '%s\n' "$1" | docker exec -i "$CONTAINER" sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" -h127.0.0.1 -P3306 --default-character-set=utf8mb4 -D nshop_tp8_v2 --table'
}

# checkBackup：校验最新备份的 gzip 完整性、CREATE TABLE 与记录条数，确认归档里确有预期数据
checkBackup() {
  local file
  file=$(readlink -f "$BACKUP_LINK")
  test -s "$file" || { echo "备份不存在或为空: $file"; return 1; }
  gzip -t "$file" || { echo "备份 gzip 校验失败: $file"; return 1; }
  zcat "$file" > "$TMP_SQL"
  grep -q 'CREATE TABLE' "$TMP_SQL" || { echo '备份缺 CREATE TABLE'; return 1; }
  grep -q 'INSERT INTO' "$TMP_SQL" || { echo '备份缺 INSERT INTO'; return 1; }
  echo "backup: $file"
  echo "INSERT 语句条数: $(grep -c '^INSERT INTO' "$TMP_SQL" || true)"
  echo "备份记录行数(分隔数+1): $(( $(grep -o '),(' "$TMP_SQL" | wc -l) + 1 ))"
  rm -f "$TMP_SQL"
}

case "${1:-}" in
  dry)
    echo '=== DRY：执行前基线，不改动任何数据 ==='
    runSql "SELECT COUNT(*) AS total_rows, SUM(id) AS id_sum, MAX(id) AS max_id, MIN(create_time) AS first_at, MAX(create_time) AS last_at FROM $TABLE;"
    echo '--- 抽样 5 行 ---'
    runSql "SELECT id, word, user_id, create_time FROM $TABLE ORDER BY id DESC LIMIT 5;"
    echo '--- 当前列 ---'
    runSql "SELECT COLUMN_NAME, COLUMN_TYPE, COLUMN_DEFAULT FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='$DB' AND TABLE_NAME='$TABLE' ORDER BY ORDINAL_POSITION;"
    echo '--- 当前索引 ---'
    runSql "SELECT DISTINCT INDEX_NAME FROM information_schema.STATISTICS WHERE TABLE_SCHEMA='$DB' AND TABLE_NAME='$TABLE';"
    echo '--- 引用该表的视图/触发器（共用数据反查）---'
    runSql "SELECT TABLE_NAME FROM information_schema.VIEWS WHERE TABLE_SCHEMA='$DB' AND VIEW_DEFINITION LIKE '%$TABLE%'; SELECT TRIGGER_NAME FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA='$DB' AND EVENT_OBJECT_TABLE='$TABLE';"
    echo '--- 备份目录可写 ---'
    test -w "$BACKUP_DIR" || { echo "NOT writable: $BACKUP_DIR"; exit 1; }
    echo "writable: $BACKUP_DIR"
    echo '--- 已有备份指针（存在则 backup 会跳过，不覆盖历史备份）---'
    if test -e "$BACKUP_LINK"; then readlink -f "$BACKUP_LINK"; else echo 'none'; fi
    echo '--- 待执行 DDL（dry 不执行）---'
    cat "$SQL_FILE"
    ;;
  checkbackup)
    echo '=== CHECK BACKUP：归档后校验 ==='
    checkBackup
    ;;
  backup)
    echo '=== BACKUP：整表 mysqldump ==='
    if test -e "$BACKUP_LINK"; then echo "已有备份，跳过：$(readlink -f "$BACKUP_LINK")"; exit 0; fi
    BACKUP_FILE=$BACKUP_DIR/user_search_before_has_result_$(date +%Y%m%d_%H%M%S).sql.gz
    if ! docker exec "$CONTAINER" sh -c 'mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" -h127.0.0.1 -P3306 --default-character-set=utf8mb4 --single-transaction nshop_tp8_v2 sp_user_search' | gzip > "$BACKUP_FILE"; then
      rm -f "$BACKUP_FILE"
      echo 'mysqldump 失败，已删除不完整备份'
      exit 1
    fi
    gzip -t "$BACKUP_FILE" || { rm -f "$BACKUP_FILE"; echo '备份 gzip 校验失败'; exit 1; }
    test -s "$BACKUP_FILE" || { rm -f "$BACKUP_FILE"; echo '备份为空'; exit 1; }
    zcat "$BACKUP_FILE" > "$TMP_SQL"
    grep -q 'CREATE TABLE' "$TMP_SQL" || { echo '备份缺 CREATE TABLE'; exit 1; }
    grep -q 'INSERT INTO' "$TMP_SQL" || { echo '备份缺 INSERT INTO'; exit 1; }
    echo "INSERT 语句条数: $(grep -c '^INSERT INTO' "$TMP_SQL" || true)"
    rm -f "$TMP_SQL"
    ln -sfn "$BACKUP_FILE" "$BACKUP_LINK"
    echo "backup: $BACKUP_FILE"
    ls -l "$BACKUP_FILE"
    ;;
  apply)
    echo '=== APPLY：执行 DDL ==='
    test -s "$BACKUP_LINK" || { echo "备份不存在或为空，拒绝执行: $BACKUP_LINK"; exit 1; }
    echo "使用备份: $(readlink -f "$BACKUP_LINK")"
    test -s "$SQL_FILE" || { echo "迁移 SQL 不存在: $SQL_FILE"; exit 1; }
    docker exec -i "$CONTAINER" sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" -h127.0.0.1 -P3306 --default-character-set=utf8mb4 -D nshop_tp8_v2' < "$SQL_FILE"
    echo 'DDL 执行完成'
    ;;
  verify)
    echo '=== VERIFY：执行后核对（total_rows / id_sum / max_id / first_at / last_at 应与 dry 完全一致）==='
    runSql "SELECT COUNT(*) AS total_rows, SUM(id) AS id_sum, MAX(id) AS max_id, MIN(create_time) AS first_at, MAX(create_time) AS last_at FROM $TABLE;"
    runSql "SELECT COUNT(*) AS total_rows, SUM(has_result = 0) AS zero_rows FROM $TABLE;"
    runSql "SELECT DISTINCT INDEX_NAME FROM information_schema.STATISTICS WHERE TABLE_SCHEMA='$DB' AND TABLE_NAME='$TABLE';"
    runSql "SELECT COLUMN_NAME, COLUMN_TYPE, COLUMN_DEFAULT FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='$DB' AND TABLE_NAME='$TABLE' ORDER BY ORDINAL_POSITION;"
    echo '--- 幂等复跑（应输出两行 skip）---'
    docker exec -i "$CONTAINER" sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" -h127.0.0.1 -P3306 --default-character-set=utf8mb4 -D nshop_tp8_v2' < "$SQL_FILE"
    echo '--- 抽样 5 行（确认业务数据未变）---'
    runSql "SELECT id, word, user_id, create_time, has_result FROM $TABLE ORDER BY id DESC LIMIT 5;"
    ;;
  *)
    echo 'usage: bash 20261104_user_search_migrate.sh dry|backup|apply|verify'
    exit 1
    ;;
esac
