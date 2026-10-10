-- 20261010 sp_seller 商户 logo 本地化：shop_logo 改为 /storage/seller_photos_source/<id>/<文件名>
-- 库: nshop_tp8_v2（服务器 docker 容器 mysql8-new:3307，容器内端口 3306）
-- 背景: 华秋/立创导入时 shop_logo 写的是外链，本批下载到本地并改写路径
-- 素材目录: /www/wwwroot/new.dzyjzj.com/public/storage/seller_photos_source/<商户id>/
-- 文件命名: 取源 URL 的文件名（与既有目录风格一致）；已存在且非空的文件跳过下载
-- 执行: 88 行外链全部下载成功（新下载 42、已存在 46、失败 0），校验 88/88 为 image/*
--       更新后 shop_logo 外链数 88 -> 0；本地 logo 数 223 -> 311
-- 备份: /www/wwwroot/backups/backup_sp_seller_after_local_logo_20261010_110247.sql.gz（改动后快照）
--       （改动前 shop_logo 原值在回滚脚本中逐行保留）
-- 回滚: 见 20261010_seller_logo_localize_rollback.sql（还原 88 行外链；图片文件可留在服务器）

START TRANSACTION;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/165/0FEA704249AB6B983B6E892AF19F4833.png' WHERE id=165;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/496/E56934B51F4BED242FDECB25F4F8F7A8.png' WHERE id=496;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1000/1484288692302.jpg' WHERE id=1000;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1001/902DBBEFBA5AD6201A4B7F846ED67D98.jpg' WHERE id=1001;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1009/E75D0F03349342FAF4FE26EBF05891E0.png' WHERE id=1009;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1035/pYYBAGR4kYmAaFvQAAAfYAzuzJg820.png' WHERE id=1035;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1045/1480930641634.jpg' WHERE id=1045;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1058/1385619882749.jpg' WHERE id=1058;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1059/99869A2C0A933B7E64335EB276DA4F36.jpg' WHERE id=1059;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1068/87C5BBC627E58BFBBB67906D1274BF03.jpg' WHERE id=1068;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1075/1486538546867.png' WHERE id=1075;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1078/o4YBAFwsk8GAZIYiAAAWgJUdx3I925.png' WHERE id=1078;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1084/poYBAGJBLMWAElbDAADlNI6ALCw529.jpg' WHERE id=1084;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1088/o4YBAFyHXVGARNOhAAAhvJC6B1w890.png' WHERE id=1088;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1089/wKgzI2hk2yuAJQrVAABzceVK_ls5906888355495.png' WHERE id=1089;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1095/pIYBAFyHXTSAcSOuAAALHFPj7Z0601.png' WHERE id=1095;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1101/D19C126B01DD9A10101A60DFC3AB360C.jpg' WHERE id=1101;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1104/993EC34B7A9F7AC5E3BF73CB9A9120A6.png' WHERE id=1104;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1129/48D9EB639DB7DAF00B7EF287C950FB73.jpg' WHERE id=1129;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1138/322B4DCE034B0130C0CF7C6DDB6DFD83.png' WHERE id=1138;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1151/1501488220325.png' WHERE id=1151;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1174/9B98717164FBFAA8013B472800E8F4B1.jpg' WHERE id=1174;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1186/791FC87BE10D4B1A41BE42C0A8CDFC41.png' WHERE id=1186;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1195/DF7B78920598C68D5B081ED8BDB02EC9.png' WHERE id=1195;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1205/pIYBAFyHXVqAFKVIAAAiANdb6ss091.jpg' WHERE id=1205;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1207/21F8AD4BC6361F1F476AE461337CB067.jpg' WHERE id=1207;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1208/74DED8BE1C3D77AD322830FB33334187.jpg' WHERE id=1208;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1209/F084DF63B43D3776D78C067337FAA596.png' WHERE id=1209;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1211/7AB5CD693A79EE37F63EC5474D690A91.png' WHERE id=1211;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1215/pYYBAGR4jFuAAIGiAABg5w1bzuE267.png' WHERE id=1215;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1220/4E1F34C194D218AA8B962E06031CA7BB.png' WHERE id=1220;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1222/1513568269906.png' WHERE id=1222;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1225/o4YBAFyHXViAJDRhAAAiAJ18Ucc269.png' WHERE id=1225;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1227/07DC0E149405B8630C5820235B130D07.png' WHERE id=1227;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1232/5F8DFCAD668925CDE6BD9069FB37A78D.png' WHERE id=1232;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1238/72932E2CE35E2A4B73794BA4E695F239.png' WHERE id=1238;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1239/3CF533B2CB279B86EDC3853BBF427656.png' WHERE id=1239;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1256/A515AD985B6FA5971EB26FC4C00172BF.png' WHERE id=1256;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1259/1484289268215.jpg' WHERE id=1259;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1260/76E72A4DC6DB19A515019E75968B7BF5.png' WHERE id=1260;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1261/1507434232750.png' WHERE id=1261;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1265/C9065C76F58B40081CC187B69721C3F0.jpg' WHERE id=1265;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1267/3D59137E86F24CB2C50C63C4EA47C334.png' WHERE id=1267;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1278/AEFAF845D81D1E4BE90929441EAE6780.png' WHERE id=1278;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1281/426114D6422ACC4992FB84117AB59870.png' WHERE id=1281;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1287/o4YBAFyHXSmAO9YZAABPPrj6uLg724.png' WHERE id=1287;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1289/poYBAGR4jGaAZXApAAAgw3z9Ipc087.png' WHERE id=1289;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1290/o4YBAFyI2f2AGImqAAAu95Tjops290.png' WHERE id=1290;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1297/68962781015532EE4C1BD0AB3F522F73.jpg' WHERE id=1297;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1302/AFDCFC58828EBFBE65DBDACC575DF29E.png' WHERE id=1302;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1325/C263DFF756154732697CA635C57581F4.png' WHERE id=1325;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1327/o4YBAFwaP3iAFJExAAAY3w1Rywc058.png' WHERE id=1327;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1332/1F923015D537F6078DB0BF568C8E1FBB.jpg' WHERE id=1332;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1343/o4YBAF9pdNOARDNfAAAYkoCU1Rg451.png' WHERE id=1343;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1347/pYYBAGGSL_uANStNAAARAOKoH3A983.png' WHERE id=1347;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1358/FCBB8F0621EA7E274B30BD46ECB2446C.png' WHERE id=1358;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1363/1462348973344.jpg' WHERE id=1363;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1364/pIYBAFyHXVSAHMR4AABKMTNkAK8437.png' WHERE id=1364;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1368/D9439ED418C3D15CF4CBE98A4094B42B.png' WHERE id=1368;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1380/1385716215115.jpg' WHERE id=1380;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1383/o4YBAFyHXUSAPqhaAAB7YzwydFg583.png' WHERE id=1383;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1402/pIYBAFyHXTWAAwTDAAARnk0o_QI557.png' WHERE id=1402;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1411/pIYBAF9pu8qAQDBqAAAb6oXNteY274.png' WHERE id=1411;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1437/BE391C914F2F259DF3E051D0AD9DB1B9.jpg' WHERE id=1437;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1446/1494398056338.png' WHERE id=1446;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1454/1501488953365.png' WHERE id=1454;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1456/poYBAGJiDZaAAoKoAAA2zua-IeM351.png' WHERE id=1456;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1457/1501488935689.png' WHERE id=1457;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1471/o4YBAFyHXSqAU_HMAAAQ9rtJz2Q288.jpg' WHERE id=1471;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1479/5B80F287C7E683E2D202E993F2F70AB0.jpg' WHERE id=1479;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1487/B0315ABD9021DCCD7A7FA1F2BCDD8EE0.png' WHERE id=1487;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1504/o4YBAF9oIJWAGt6dAAALPhR79X8630.png' WHERE id=1504;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1510/pIYBAFyHXV6AdqMFAAALUrukT94987.png' WHERE id=1510;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1540/wKgZomaDxkmAV-P6AALFJHgX0js269.png' WHERE id=1540;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1542/o4YBAF7Zo5-AY6osAADWTHJaho8409.png' WHERE id=1542;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1544/A9715D0E3C85CE1BDC927215225D80E8.png' WHERE id=1544;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1545/2621CDEE84436F9ADE52500EAF51D754.png' WHERE id=1545;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1548/3F4E920BB62F2F6EDC0573F9F895F9CC.jpg' WHERE id=1548;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1555/o4YBAFyHXV-AAX0BAAAGVouUAQw642.png' WHERE id=1555;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1558/pYYBAGFvx6iAOtMjAABW3NDKfaQ781.png' WHERE id=1558;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/1563/5A33549E2F2414A3D91688371750D6F7.png' WHERE id=1563;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/2074/o4YBAFw2omaAMPXKAAAmhw_z6B0404.png' WHERE id=2074;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/2205/30371A09BCD47C165062BCDFC27C1720.png' WHERE id=2205;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/2305/pIYBAFyHXTaAbR3mAAAKMYa2op0139.png' WHERE id=2305;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/2326/poYBAGDcFueAe0zjAAAq4-BhSLc923.png' WHERE id=2326;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/2327/o4YBAF5XmLWAQDCCAABRLE8YnUY179.png' WHERE id=2327;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/2328/pYYBAGJPnEaAFs0ZAABgOqpl5Q0122.png' WHERE id=2328;
UPDATE sp_seller SET shop_logo='/storage/seller_photos_source/2329/pIYBAFxFGNuATzueAAAoV7VTFn0475.png' WHERE id=2329;
COMMIT;
