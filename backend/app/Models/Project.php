<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Project extends Model
{
    use HasFactory;

    protected $fillable = [
        'client_id',
        'name',
        'description',
        'deadline',
        'status'
    ];

    protected function casts(): array
    {
        return [
            'deadline' => 'date',
        ];
    }

    // ===================
    // RELATIONSHIP
    // ===================

    public function client()
    {
        return $this->belongsTo(Client::class);
    }

    public function tasks()
    {
        return $this->hasMany(Task::class);
    }
}