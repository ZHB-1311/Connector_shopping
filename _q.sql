SELECT type, GROUP_CONCAT(`key` ORDER BY id SEPARATOR ',') AS ks
FROM sp_sys_setting
GROUP BY type;
