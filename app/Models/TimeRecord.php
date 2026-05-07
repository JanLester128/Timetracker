<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Carbon\Carbon;

class TimeRecord extends Model
{
    use HasFactory;

    protected $fillable = [
        'record_date',
        'morning_time_in',
        'morning_time_out',
        'afternoon_time_in',
        'afternoon_time_out',
        'user_id',
    ];

    protected $casts = [
        'record_date' => 'date',
    ];

    protected static function boot()
    {
        parent::boot();

        static::saving(function ($record) {
            $record->total_minutes = $record->calculateTotalMinutes();
        });
    }

    public function calculateTotalMinutes(): int
    {
        $total = 0;

        // Calculate morning duration (Time Out - Time In)
        if ($this->morning_time_in && $this->morning_time_out) {
            $morningIn = Carbon::parse($this->morning_time_in);
            $morningOut = Carbon::parse($this->morning_time_out);
            $total += $morningIn->diffInMinutes($morningOut);
        }

        // Calculate afternoon duration (Time Out - Time In)
        if ($this->afternoon_time_in && $this->afternoon_time_out) {
            $afternoonIn = Carbon::parse($this->afternoon_time_in);
            $afternoonOut = Carbon::parse($this->afternoon_time_out);
            $total += $afternoonIn->diffInMinutes($afternoonOut);
        }

        return max(0, $total);
    }

    public function getTotalHoursAttribute(): float
    {
        return round($this->total_minutes / 60, 2);
    }

    public function getMorningDurationAttribute(): ?int
    {
        if ($this->morning_time_in && $this->morning_time_out) {
            $in = Carbon::parse($this->morning_time_in);
            $out = Carbon::parse($this->morning_time_out);
            return max(0, $in->diffInMinutes($out));
        }
        return null;
    }

    public function getAfternoonDurationAttribute(): ?int
    {
        if ($this->afternoon_time_in && $this->afternoon_time_out) {
            $in = Carbon::parse($this->afternoon_time_in);
            $out = Carbon::parse($this->afternoon_time_out);
            return max(0, $in->diffInMinutes($out));
        }
        return null;
    }

    public function getCompletionPercentageAttribute(): float
    {
        $targetMinutes = ($this->target_hours ?? 200) * 60;
        if ($targetMinutes <= 0) return 0;
        return round(($this->total_minutes / $targetMinutes) * 100, 2);
    }

    public function getRemainingHoursAttribute(): float
    {
        $targetHours = $this->target_hours ?? 200;
        $renderedHours = $this->total_hours;
        return max(0, $targetHours - $renderedHours);
    }
}
