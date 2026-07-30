<?php

namespace App\Services\AI;

use Illuminate\Support\Facades\Http;

class AiTaskService
{
    public function generate(string $brief): array
    {
        $apiKey = config('services.gemini.key');

        if (empty($apiKey)) {
            throw new \Exception('API Key Gemini belum dikonfigurasi di file .env.');
        }

        $prompt = "Kamu adalah Project Manager expert. Pecah brief proyek berikut menjadi daftar task JSON array.\n"
            . "Setiap item HARUS memiliki kunci JSON persis seperti ini:\n"
            . "- title (string)\n"
            . "- description (string)\n"
            . "- category (pilih salah satu: 'frontend', 'backend', 'design', 'qa')\n"
            . "- estimated_hours (integer)\n\n"
            . "Brief Klien:\n" . $brief;

        $availableModels = [
            'gemini-flash-latest',
            'gemini-1.5-flash-latest',
            'gemini-2.0-flash-lite',
            'gemini-2.0-flash-lite-001'
        ];

        $lastError = null;

        foreach ($availableModels as $model) {
            try {
                $response = Http::timeout(30)
                    ->post(
                        "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent?key=" . $apiKey,
                        [
                            "contents" => [
                                [
                                    "parts" => [
                                        ["text" => $prompt]
                                    ]
                                ]
                            ],
                            "generationConfig" => [
                                "response_mime_type" => "application/json"
                            ]
                        ]
                    );
                if ($response->successful()) {
                    $text = data_get($response->json(), 'candidates.0.content.parts.0.text');

                    if (!empty($text)) {
                        $tasks = json_decode(trim($text), true);

                        if (json_last_error() === JSON_ERROR_NONE) {
                            return $tasks;
                        }
                    }
                }

                $errorDetail = $response->json('error.message') ?? $response->body();
                $lastError = "Model {$model} Error ({$response->status()}): {$errorDetail}";

            } catch (\Throwable $e) {
                $lastError = $e->getMessage();
            }
        }

        throw new \Exception('Gagal memproses request AI: ' . $lastError);
    }
}