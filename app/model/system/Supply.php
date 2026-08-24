<?php

namespace app\model\system;

use app\model\BaseModel;
use app\model\seller\Seller;

class Supply extends BaseModel
{
    public function seller()
    {
        return $this->hasOne(Seller::class, 'id', 'seller_id')->visible(['id', 'name', 'shop_logo']);
    }

}


?>