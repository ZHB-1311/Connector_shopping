-- 分类：商品图显示开关（0=该分类下商品图链接拼 _nophotos，让前台不显示真图）
ALTER TABLE `sp_goods_cate`
  ADD COLUMN `goods_pic_show` tinyint NOT NULL DEFAULT 1
  COMMENT '该分类下商品图显示 1显示/0不显示' AFTER `market_pic_required`;
