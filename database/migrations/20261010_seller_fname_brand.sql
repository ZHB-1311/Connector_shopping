-- 20261010 sp_seller.fname 第二批：desc 仅含品牌名/简称的商户回填
-- 库: nshop_tp8_v2（服务器 docker 容器 mysql8-new:3307，容器内端口 3306）
-- 对象: 上一批未命中（desc 无「有限公司」全称）的 152 行中，fname 为空的 60 行
--       其余 92 行 fname 已有整理好的中文品牌名，保持不变（避免被英文品牌名覆盖）
-- 规则: 取 desc 开头的品牌/简称——以拉丁字母开头则取开头连续拉丁品牌串；
--       以中文开头则截断于「成立于/是/拥有/主营/研发/生产/销售/自<数字>/标点」等分隔处；
--       清洗括号引号，剔除「我们/本公司/该品牌/研发」等无效词；
--       未能提取出有效品牌时回退用 name 字段（5 行）
-- 结果: 更新 60 行（desc 提取 55 + name 回退 5）；fname 非空 289 → 349
-- 备份: /www/wwwroot/backups/backup_sp_seller_before_fname_brand_20261010_104432.sql.gz
-- 回滚: 见 20261010_seller_fname_brand_rollback.sql（该批原值均为空 → 还原 NULL）

UPDATE sp_seller SET fname='金比莱' WHERE id=54;
UPDATE sp_seller SET fname='山旗电子' WHERE id=67;
UPDATE sp_seller SET fname='德冠电子' WHERE id=100;
UPDATE sp_seller SET fname='东莞市意丰精密电子有限公司' WHERE id=271;
UPDATE sp_seller SET fname='华连电子科技' WHERE id=329;
UPDATE sp_seller SET fname='CYLCONN' WHERE id=495;
UPDATE sp_seller SET fname='深圳市奥盛利电子有限公司' WHERE id=497;
UPDATE sp_seller SET fname='Amphenol' WHERE id=1000;
UPDATE sp_seller SET fname='APEM' WHERE id=1001;
UPDATE sp_seller SET fname='ABRACON' WHERE id=1004;
UPDATE sp_seller SET fname='亚当科技' WHERE id=1011;
UPDATE sp_seller SET fname='ABB' WHERE id=1028;
UPDATE sp_seller SET fname='Bel' WHERE id=1042;
UPDATE sp_seller SET fname='Bulgin' WHERE id=1045;
UPDATE sp_seller SET fname='Belden' WHERE id=1048;
UPDATE sp_seller SET fname='BOURNS' WHERE id=1058;
UPDATE sp_seller SET fname='CUI' WHERE id=1075;
UPDATE sp_seller SET fname='西铁城时计株式会社' WHERE id=1086;
UPDATE sp_seller SET fname='CIT Relay & Switch' WHERE id=1092;
UPDATE sp_seller SET fname='C&K' WHERE id=1095;
UPDATE sp_seller SET fname='BEL' WHERE id=1112;
UPDATE sp_seller SET fname='Detco Industries' WHERE id=1143;
UPDATE sp_seller SET fname='E-Switch' WHERE id=1151;
UPDATE sp_seller SET fname='ENGINEER' WHERE id=1168;
UPDATE sp_seller SET fname='Grayhill' WHERE id=1185;
UPDATE sp_seller SET fname='Hammond' WHERE id=1204;
UPDATE sp_seller SET fname='Harwin' WHERE id=1207;
UPDATE sp_seller SET fname='惠华电子' WHERE id=1212;
UPDATE sp_seller SET fname='HUBER+SUHNER' WHERE id=1217;
UPDATE sp_seller SET fname='IXYS' WHERE id=1241;
UPDATE sp_seller SET fname='ITT' WHERE id=1252;
UPDATE sp_seller SET fname='INCP' WHERE id=1254;
UPDATE sp_seller SET fname='JST' WHERE id=1259;
UPDATE sp_seller SET fname='Kyocera AVX' WHERE id=1283;
UPDATE sp_seller SET fname='KOA' WHERE id=1284;
UPDATE sp_seller SET fname='Kycon' WHERE id=1285;
UPDATE sp_seller SET fname='Keystone' WHERE id=1287;
UPDATE sp_seller SET fname='KET' WHERE id=1289;
UPDATE sp_seller SET fname='立创开发板' WHERE id=1305;
UPDATE sp_seller SET fname='Linx Technologies' WHERE id=1311;
UPDATE sp_seller SET fname='3M' WHERE id=1327;
UPDATE sp_seller SET fname='Mill-Max' WHERE id=1328;
UPDATE sp_seller SET fname='MEC Switches' WHERE id=1335;
UPDATE sp_seller SET fname='METZ CONNECT' WHERE id=1340;
UPDATE sp_seller SET fname='Mini-Circuits' WHERE id=1342;
UPDATE sp_seller SET fname='MOLEX' WHERE id=1343;
UPDATE sp_seller SET fname='MH CONNECTORS' WHERE id=1344;
UPDATE sp_seller SET fname='MULTICOMP' WHERE id=1356;
UPDATE sp_seller SET fname='NorComp' WHERE id=1375;
UPDATE sp_seller SET fname='On-Shore Technology' WHERE id=1376;
UPDATE sp_seller SET fname='Pasternack' WHERE id=1413;
UPDATE sp_seller SET fname='Radiall' WHERE id=1429;
UPDATE sp_seller SET fname='荣和' WHERE id=1442;
UPDATE sp_seller SET fname='SMK' WHERE id=1452;
UPDATE sp_seller SET fname='SCHURTER' WHERE id=1454;
UPDATE sp_seller SET fname='SAMTEC' WHERE id=1457;
UPDATE sp_seller SET fname='Sullins' WHERE id=1463;
UPDATE sp_seller SET fname='Switchcraft' WHERE id=1471;
UPDATE sp_seller SET fname='WIZNET' WHERE id=1528;
UPDATE sp_seller SET fname='康迈特CONNMET' WHERE id=1580;
