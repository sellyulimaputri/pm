<?php

namespace App\Services;

use App\Models\Notification;

class NotificationService
{
    public function create(
        int $userId,
        string $title,
        string $message
    )
    {
        return Notification::create([

            'user_id'=>$userId,

            'title'=>$title,

            'message'=>$message

        ]);
    }
}