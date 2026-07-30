<?php

use App\Http\Controllers\Api\AiTaskController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\TaskController;
use App\Http\Controllers\Api\TimeLogController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public Routes
|--------------------------------------------------------------------------
*/
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

/*
|--------------------------------------------------------------------------
| Authenticated Routes (All Roles)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {
    // Auth & Profile
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/profile', [AuthController::class, 'profile']);

    // Tasks (Bisa diakses Admin & Member untuk baca data)
    Route::get('/tasks', [TaskController::class, 'index']);
    Route::get('/tasks/{task}', [TaskController::class, 'show']);
    Route::patch('/tasks/{task}/status', [TaskController::class, 'updateStatus']);

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::patch('/notifications/{notification}', [NotificationController::class, 'read']);
});

/*
|--------------------------------------------------------------------------
| Member Specific Routes
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:sanctum', 'role:member'])->group(function () {
    Route::post('/tasks/{task}/time-logs', [TimeLogController::class, 'store']);
});

/*
|--------------------------------------------------------------------------
| Admin Specific Routes
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:sanctum', 'role:admin'])->group(function () {
    Route::get('/admin-test', function () {
        return response()->json(['message' => 'Admin OK']);
    });

    // Resources khusus Admin
    Route::apiResource('clients', ClientController::class);
    Route::apiResource('projects', ProjectController::class);
    
    // CRUD Task untuk Admin (kecuali index & show yang sudah publik di atas)
    Route::apiResource('tasks', TaskController::class)->except(['index', 'show']);
    
    // Task Management
    Route::post('/projects/{project}/tasks', [TaskController::class, 'store']);
    Route::get('/projects/{project}/tasks', [TaskController::class, 'index']);
    Route::post('/projects/{project}/tasks/generate', [AiTaskController::class, 'generate']);

    // Dashboard & User Mgmt
    Route::get('dashboard/summary', [DashboardController::class, 'summary']);
    Route::patch('/tasks/{task}/assign', [TaskController::class, 'assignTask']);
    Route::get('/users', [UserController::class, 'index']);
});