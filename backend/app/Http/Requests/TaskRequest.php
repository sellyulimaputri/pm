<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TaskRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }
    public function rules(): array
    {
        return [
            'project_id'      => 'required|exists:projects,id',
            'assignee_id'     => 'nullable|exists:users,id',
            'title'           => 'required|string|max:255',
            'description'     => 'nullable|string',
            'category'        => 'required|in:frontend,backend,design,qa',
            'deadline'        => 'nullable|date',
            'estimated_hours' => 'required|numeric|min:0.1', // Diubah dari min:1 ke min:0.1
            'status'          => 'required|in:todo,in_progress,review,done',
        ];
    }
}