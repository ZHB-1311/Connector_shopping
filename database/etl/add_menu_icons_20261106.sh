#!/bin/bash
# add_menu_icons_20261106.sh —— 给后台侧边栏 17 个可见子菜单补 icon（sp_admin_node）
# 用法：root 在服务器上执行。先整表备份 -> 写行级回滚 -> 事务内逐条 UPDATE -> 复核。
# 所有 UPDATE 带 AND icon='' 护栏：重复执行不会覆盖已填值（幂等）。
set -e

TS=$(date +%Y%m%d_%H%M%S)
BK=/www/wwwroot/backups/new.dzyjzj.com/database
P=$(grep -E '^PASSWORD' /www/wwwroot/new.dzyjzj.com/.env | head -1 | sed 's/^PASSWORD *= *//' | tr -d '\r')

M() { docker exec mysql8-new mysql -uroot -p"$P" nshop_tp8_v2 --default-character-set=utf8mb4 -N -e "$1" 2>/dev/null; }

IDS="156 160 192 193 194 198 241 242 251 271 180 345 354 341 337 357 367"
IDC="156,160,192,193,194,198,241,242,251,271,180,345,354,341,337,357,367"

echo "== 执行前 =="
echo -n "sp_admin_node 总行数: "; M "SELECT COUNT(*) FROM sp_admin_node;"
echo -n "17 个目标中仍缺 icon 的行数: "; M "SELECT COUNT(*) FROM sp_admin_node WHERE id IN ($IDC) AND (icon='' OR icon IS NULL);"

# 1) 整表备份（表很小，整表最稳）；--skip-extended-insert 让每行一条 INSERT，便于核对行数
BKFILE="$BK/sp_admin_node_before_icons_$TS.sql.gz"
docker exec mysql8-new mysqldump -uroot -p"$P" --skip-extended-insert nshop_tp8_v2 sp_admin_node 2>/dev/null | gzip > "$BKFILE"
ROWS=$(zcat "$BKFILE" | grep -c '^INSERT INTO')
echo "备份完成: $BKFILE （含 $ROWS 行 INSERT，应等于总行数）"

# 2) 行级回滚文件（先写回滚，再改库；改动前这 17 行 icon 全部是空串 ''，无 NULL）
RBFILE="$BK/sp_admin_node_icons_${TS}.rollback.sql"
{
  echo "-- 回滚 add_menu_icons_$TS：把 17 个子菜单 icon 还原为空串（改动前值均为 ''）"
  for id in $IDS; do
    echo "UPDATE sp_admin_node SET icon='' WHERE id=$id;"
  done
} > "$RBFILE"
echo "回滚文件: $RBFILE"

# 3) 事务内逐条更新
M "START TRANSACTION;
UPDATE sp_admin_node SET icon='el-icon-AlarmClock' WHERE id=156  AND icon='';
UPDATE sp_admin_node SET icon='el-icon-Timer'      WHERE id=160  AND icon='';
UPDATE sp_admin_node SET icon='el-icon-Ticket'     WHERE id=198  AND icon='';
UPDATE sp_admin_node SET icon='el-icon-Goods'      WHERE id=194  AND icon='';
UPDATE sp_admin_node SET icon='el-icon-Checked'    WHERE id=193  AND icon='';
UPDATE sp_admin_node SET icon='el-icon-Setting'    WHERE id=192  AND icon='';
UPDATE sp_admin_node SET icon='el-icon-WalletFilled' WHERE id=271 AND icon='';
UPDATE sp_admin_node SET icon='el-icon-Coin'       WHERE id=180  AND icon='';
UPDATE sp_admin_node SET icon='el-icon-Postcard'   WHERE id=345  AND icon='';
UPDATE sp_admin_node SET icon='el-icon-List'       WHERE id=242  AND icon='';
UPDATE sp_admin_node SET icon='el-icon-Position'   WHERE id=241  AND icon='';
UPDATE sp_admin_node SET icon='el-icon-Picture'    WHERE id=354  AND icon='';
UPDATE sp_admin_node SET icon='el-icon-Reading'    WHERE id=341  AND icon='';
UPDATE sp_admin_node SET icon='el-icon-Collection' WHERE id=337  AND icon='';
UPDATE sp_admin_node SET icon='el-icon-Memo'       WHERE id=357  AND icon='';
UPDATE sp_admin_node SET icon='el-icon-Comment'    WHERE id=367  AND icon='';
UPDATE sp_admin_node SET icon='el-icon-Operation'  WHERE id=251  AND icon='';
COMMIT;"
echo "== 已提交 =="

# 4) 复核：目标 17 行应全部有值（再查缺 icon 应为 0 行，即幂等复核）
echo -n "复核-仍缺 icon 的行数(应为0): "; M "SELECT COUNT(*) FROM sp_admin_node WHERE id IN ($IDC) AND (icon='' OR icon IS NULL);"
echo -n "复核-总行数(应与执行前一致): "; M "SELECT COUNT(*) FROM sp_admin_node;"
echo "== 17 行最终值 =="
M "SELECT CONCAT(id,'  ',name,'  ->  ',icon) FROM sp_admin_node WHERE id IN ($IDC) ORDER BY FIELD(id,$IDC);"
echo "完成。回滚方法: docker exec -i mysql8-new mysql -uroot -p'\$P' nshop_tp8_v2 < $RBFILE"
