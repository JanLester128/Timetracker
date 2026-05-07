<?php

namespace App\Http\Controllers;

use App\Models\TimeRecord;
use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TimeRecordController extends Controller
{
    public function index()
    {
        $timeRecords = TimeRecord::where('user_id', 1)->orderBy('record_date', 'desc')->get();
        $totalMinutes = $timeRecords->sum('total_minutes');
        $setting = Setting::first();
        $targetHours = $setting?->target_hours ?? 200;
        
        // Get user name and profile photo from users array
        $users = $setting?->users ?? [];
        $userName = $users[0]['name'] ?? 'Main User';
        $profilePhoto = $users[0]['profile_photo'] ?? null;

        return Inertia::render('TimeRecords/Index', [
            'timeRecords' => $timeRecords,
            'totalMinutes' => $totalMinutes,
            'targetHours' => $targetHours,
            'profilePhoto' => $profilePhoto,
            'userName' => $userName,
            'userId' => 1,
        ]);
    }

    public function selectUser()
    {
        $setting = Setting::first();
        
        // Get users from database or use default
        $users = $setting?->users ?? [
            ['id' => 1, 'name' => 'Main User', 'description' => 'Primary time tracker', 'color' => 'from-gray-900 to-gray-700', 'route' => '/time-records'],
            ['id' => 2, 'name' => 'Other User', 'description' => 'Additional time tracker', 'color' => 'from-blue-900 to-blue-700', 'route' => '/time-records/other-user'],
        ];

        $mainUserName = $users[0]['name'] ?? 'Main User';
        $otherUserName = $users[1]['name'] ?? 'Other User';

        return Inertia::render('TimeRecords/SelectUser', [
            'mainUserName' => $mainUserName,
            'otherUserName' => $otherUserName,
            'users' => $users,
        ]);
    }

    public function create(Request $request)
    {
        $userId = $request->query('user_id', 1);
        return Inertia::render('TimeRecords/Create', [
            'userId' => $userId,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'record_date' => 'required|date',
            'morning_time_in' => 'nullable|date_format:H:i',
            'morning_time_out' => 'nullable|date_format:H:i',
            'afternoon_time_in' => 'nullable|date_format:H:i',
            'afternoon_time_out' => 'nullable|date_format:H:i',
            'user_id' => 'nullable|integer',
        ]);

        $validated['user_id'] = $validated['user_id'] ?? 1;

        TimeRecord::create($validated);

        // Redirect to the correct user page based on user_id
        if ($validated['user_id'] === 2) {
            return redirect()->route('time-records.other-user');
        }

        return redirect()->route('time-records.index');
    }

    public function bulkStore(Request $request)
    {
        $validated = $request->validate([
            'records' => 'required|array',
            'records.*.record_date' => 'required|string',
            'records.*.morning_time_in' => 'nullable|string',
            'records.*.morning_time_out' => 'nullable|string',
            'records.*.afternoon_time_in' => 'nullable|string',
            'records.*.afternoon_time_out' => 'nullable|string',
            'user_id' => 'nullable|integer',
        ]);

        $userId = $validated['user_id'] ?? 1;

        foreach ($validated['records'] as $record) {
            // Normalize date format (handle both YYYY-MM-DD and MM/DD/YYYY)
            $recordDate = $record['record_date'];
            if (strpos($recordDate, '/') !== false) {
                // Convert MM/DD/YYYY to YYYY-MM-DD
                $dateParts = explode('/', $recordDate);
                if (count($dateParts) === 3) {
                    $recordDate = $dateParts[2] . '-' . str_pad($dateParts[0], 2, '0', STR_PAD_LEFT) . '-' . str_pad($dateParts[1], 2, '0', STR_PAD_LEFT);
                }
            }
            $record['record_date'] = $recordDate;
            $record['user_id'] = $userId;

            // Check if record already exists for this user and date
            $existingRecord = TimeRecord::where('user_id', $userId)
                ->where('record_date', $recordDate)
                ->first();

            if ($existingRecord) {
                // Update existing record
                $existingRecord->update($record);
            } else {
                // Create new record
                TimeRecord::create($record);
            }
        }

        return back();
    }

    public function show(TimeRecord $timeRecord)
    {
        return Inertia::render('TimeRecords/Show', [
            'timeRecord' => $timeRecord
        ]);
    }

    public function edit(TimeRecord $timeRecord)
    {
        return Inertia::render('TimeRecords/Edit', [
            'timeRecord' => $timeRecord
        ]);
    }

    public function update(Request $request, TimeRecord $timeRecord)
    {
        $validated = $request->validate([
            'record_date' => 'sometimes|date',
            'morning_time_in' => 'nullable|date_format:H:i',
            'morning_time_out' => 'nullable|date_format:H:i',
            'afternoon_time_in' => 'nullable|date_format:H:i',
            'afternoon_time_out' => 'nullable|date_format:H:i',
        ]);

        $timeRecord->update($validated);

        // Redirect to the correct user page based on user_id
        if ($timeRecord->user_id === 2) {
            return redirect()->route('time-records.other-user');
        }

        return redirect()->route('time-records.index');
    }

    public function destroy(TimeRecord $timeRecord)
    {
        $timeRecord->delete();
        return redirect()->route('time-records.index');
    }

    public function bulkDelete(Request $request)
    {
        \Log::info('Bulk delete request received', ['all' => $request->all(), 'ids' => $request->ids]);

        $request->validate([
            'ids' => 'required|array',
        ]);

        $ids = $request->input('ids', []);
        $userId = $request->input('user_id', 1);
        
        \Log::info('Attempting to delete records', ['ids' => $ids, 'user_id' => $userId]);

        if (empty($ids)) {
            return back()->withErrors(['ids' => 'No records selected for deletion']);
        }

        $deleted = TimeRecord::whereIn('id', $ids)->where('user_id', $userId)->delete();

        \Log::info('Records deleted', ['count' => $deleted]);

        return back();
    }

    public function otherUser()
    {
        $timeRecords = TimeRecord::where('user_id', 2)->orderBy('record_date', 'desc')->get();
        $totalMinutes = $timeRecords->sum('total_minutes');
        $setting = Setting::first();
        $targetHours = $setting?->target_hours ?? 200;
        
        // Get user name and profile photo from users array
        $users = $setting?->users ?? [];
        $userName = $users[1]['name'] ?? 'Other User';
        $profilePhoto = $users[1]['profile_photo'] ?? null;

        return Inertia::render('TimeRecords/OtherUser', [
            'timeRecords' => $timeRecords,
            'totalMinutes' => $totalMinutes,
            'targetHours' => $targetHours,
            'profilePhoto' => $profilePhoto,
            'userName' => $userName,
            'userId' => 2,
        ]);
    }

    public function updateTargetHours(Request $request)
    {
        $validated = $request->validate([
            'target_hours' => 'required|integer|min:1|max:1000',
        ]);

        \Log::info('Updating target hours to: ' . $validated['target_hours']);

        // Update or create the settings record
        $setting = Setting::updateOrCreate(
            ['id' => 1],
            ['target_hours' => $validated['target_hours']]
        );

        \Log::info('Setting saved: ', $setting->toArray());

        return back();
    }

    public function updateProfilePhoto(Request $request)
    {
        $validated = $request->validate([
            'profile_photo' => 'required|string',
            'user_id' => 'required|integer',
        ]);

        $setting = Setting::first();
        $users = $setting->users;

        // If users array is empty, initialize with default users
        if (empty($users)) {
            $users = [
                ['id' => 1, 'name' => 'Main User', 'description' => 'Primary time tracker', 'color' => 'from-gray-900 to-gray-700', 'route' => '/time-records'],
                ['id' => 2, 'name' => 'Other User', 'description' => 'Additional time tracker', 'color' => 'from-blue-900 to-blue-700', 'route' => '/time-records/other-user'],
            ];
        }

        // Find the user and update their profile photo
        $userIndex = array_search($validated['user_id'], array_column($users, 'id'));
        if ($userIndex !== false) {
            $users[$userIndex]['profile_photo'] = $validated['profile_photo'];
            $setting->users = $users;
            $setting->save();
        }

        return back();
    }

    public function updateUserName(Request $request)
    {
        $validated = $request->validate([
            'user_name' => 'required|string|max:255',
            'is_main_user' => 'required|boolean',
        ]);

        $setting = Setting::first();
        $users = $setting->users ?? [
            ['id' => 1, 'name' => 'Main User', 'description' => 'Primary time tracker', 'color' => 'from-gray-900 to-gray-700', 'route' => '/time-records'],
            ['id' => 2, 'name' => 'Other User', 'description' => 'Additional time tracker', 'color' => 'from-blue-900 to-blue-700', 'route' => '/time-records/other-user'],
        ];

        // Update the appropriate user name
        if ($validated['is_main_user']) {
            $users[0]['name'] = $validated['user_name'];
        } else {
            $users[1]['name'] = $validated['user_name'];
        }

        $setting->users = $users;
        $setting->save();

        return back();
    }

    public function addUser(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
        ]);

        $setting = Setting::first();
        $users = $setting->users ?? [
            ['id' => 1, 'name' => 'Main User', 'description' => 'Primary time tracker', 'color' => 'from-gray-900 to-gray-700', 'route' => '/time-records'],
            ['id' => 2, 'name' => 'Other User', 'description' => 'Additional time tracker', 'color' => 'from-blue-900 to-blue-700', 'route' => '/time-records/other-user'],
        ];

        $colors = [
            'from-green-900 to-green-700',
            'from-purple-900 to-purple-700',
            'from-red-900 to-red-700',
            'from-yellow-900 to-yellow-700',
            'from-pink-900 to-pink-700',
            'from-indigo-900 to-indigo-700',
        ];
        $randomColor = $colors[array_rand($colors)];

        $newId = max(array_column($users, 'id')) + 1;
        
        $users[] = [
            'id' => $newId,
            'name' => $validated['name'],
            'description' => 'Additional time tracker',
            'color' => $randomColor,
            'route' => '/time-records/other-user',
        ];

        $setting->users = $users;
        $setting->save();

        return back();
    }

    public function deleteUser(Request $request)
    {
        $validated = $request->validate([
            'id' => 'required|integer',
        ]);

        $setting = Setting::first();
        $users = $setting->users ?? [];

        // Don't allow deleting the first user (Main User)
        if ($validated['id'] === 1) {
            return back();
        }

        $users = array_filter($users, function($user) use ($validated) {
            return $user['id'] !== $validated['id'];
        });

        $setting->users = array_values($users);
        $setting->save();

        return back();
    }
}
