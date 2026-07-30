<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Http\Request;
use OpenApi\Annotations as OA;

class AuthController extends Controller
{

    public function register(RegisterRequest $request)
    {

        $user = User::create([

            'name' => $request->name,

            'email' => $request->email,

            'password' => Hash::make($request->password),

            'role' => $request->role

        ]);

        $token = $user->createToken('projectpulse')->plainTextToken;

        return response()->json([

            'success' => true,

            'message' => 'Register Success',

            'token' => $token,

            'user' => $user

        ], 201);
    }
    /**
     * @OA\Post(
     *     path="/api/auth/login",
     *     operationId="login",
     *     tags={"Authentication"},
     *     summary="Login User",
     *     description="Login sebagai Admin atau Member",
     *
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\JsonContent(
     *             required={"email","password"},
     *             @OA\Property(
     *                 property="email",
     *                 type="string",
     *                 example="admin@example.com"
     *             ),
     *             @OA\Property(
     *                 property="password",
     *                 type="string",
     *                 example="password"
     *             )
     *         )
     *     ),
     *
     *     @OA\Response(
     *         response=200,
     *         description="Login berhasil"
     *     ),
     *
     *     @OA\Response(
     *         response=401,
     *         description="Email atau password salah"
     *     )
     * )
     */
    public function login(LoginRequest $request)
    {

        $user = User::where('email', $request->email)->first();

        if (!$user) {

            return response()->json([

                'success' => false,

                'message' => 'Email tidak ditemukan'

            ], 401);
        }

        if (!Hash::check($request->password, $user->password)) {

            return response()->json([

                'success' => false,

                'message' => 'Password salah'

            ], 401);
        }

        $token = $user->createToken('projectpulse')->plainTextToken;

        return response()->json([

            'success' => true,

            'message' => 'Login berhasil',

            'token' => $token,

            'user' => $user

        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Logout berhasil'
        ]);
    }

    public function profile(Request $request)
    {
        return response()->json([
            'success' => true,
            'data' => $request->user()
        ]);
    }
}