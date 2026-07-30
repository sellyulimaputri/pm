<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Task extends Model
{
    use HasFactory;

    protected $fillable = [
        'project_id',
        'assignee_id',
        'title',
        'description',
        'category',
        'deadline',
        'estimated_hours',
        'status'
    ];

    protected function casts(): array
    {
        return [
            'deadline' => 'date',
            'estimated_hours' => 'decimal:2',
        ];
    }

    // ==========================
    // RELATIONSHIP
    // ==========================

    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    public function assignee()
    {
        return $this->belongsTo(User::class, 'assignee_id');
    }

    public function timeLogs()
    {
        return $this->hasMany(TimeLog::class);
    }
}