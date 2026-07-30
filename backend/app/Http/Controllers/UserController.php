<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller
{
    public function index()
    {
        // Mengambil semua data user (id, name, email, role)
        $users = User::select('id', 'name', 'email', 'role')->get();

        return response()->json([
            'status' => 'success',
            'data' => $users
        ]);
    }
}