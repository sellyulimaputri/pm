<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ClientRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [

            'name'=>'required|max:100',

            'company'=>'required|max:100',

            'contact'=>'nullable|max:100',

            'email'=>'nullable|email',

            'phone'=>'nullable|max:30'

        ];
    }
}