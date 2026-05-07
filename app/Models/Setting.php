<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $fillable = [
        'target_hours',
        'profile_photo',
        'users',
    ];

    protected $casts = [
        'users' => 'array',
    ];
}
