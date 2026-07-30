<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ClientResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [

            'id'=>$this->id,

            'name'=>$this->name,

            'company'=>$this->company,

            'contact'=>$this->contact,

            'email'=>$this->email,

            'phone'=>$this->phone,

            'created_at'=>$this->created_at

        ];
    }
}