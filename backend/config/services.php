<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'routing' => [
        // Optional routing/directions provider (e.g. "osrm", "openrouteservice").
        // When empty, directions are disabled and the API returns null routes.
        'provider' => env('ROUTING_PROVIDER'),
        'key' => env('ROUTING_API_KEY'),
    ],

    'ai' => [
        // Active provider: "mock" (no key, local dev) or "gemini".
        'provider' => env('AI_PROVIDER', 'mock'),
        'timeout' => (int) env('AI_TIMEOUT', 30),
        'rate_limit' => [
            'chat_per_minute' => (int) env('AI_CHAT_PER_MINUTE', 10),
        ],
        'openai' => [
            'key' => env('OPENAI_API_KEY'),
            'model' => env('OPENAI_MODEL', 'gpt-4o-mini'),
        ],
        'gemini' => [
            'key' => env('GEMINI_API_KEY'),
            'model' => env('GEMINI_MODEL', 'gemini-1.5-flash'),
        ],
    ],

];
