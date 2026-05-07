<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Intern extends Model
{
    use HasFactory;

    protected $fillable = [
        'first_name',
        'last_name',
        'email',
        'phone',
        'department',
        'start_date',
        'end_date',
        'is_active',
        'target_hours',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'is_active' => 'boolean',
        'target_hours' => 'integer',
    ];

    public function timeRecords(): HasMany
    {
        return $this->hasMany(TimeRecord::class);
    }

    public function getFullNameAttribute(): string
    {
        return "{$this->first_name} {$this->last_name}";
    }

    public function getTotalRenderedMinutesAttribute(): int
    {
        return $this->timeRecords->sum('total_minutes');
    }

    public function getTotalRenderedHoursAttribute(): float
    {
        return round($this->total_rendered_minutes / 60, 2);
    }

    public function getCompletionPercentageAttribute(): float
    {
        if ($this->target_hours <= 0) return 0;
        return round(($this->total_rendered_hours / $this->target_hours) * 100, 2);
    }

    public function getRemainingHoursAttribute(): float
    {
        return max(0, $this->target_hours - $this->total_rendered_hours);
    }
}
