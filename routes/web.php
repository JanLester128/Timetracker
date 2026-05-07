<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\TimeRecordController;

Route::get('/', function () {
    return redirect('/select-user');
});

Route::get('/select-user', [TimeRecordController::class, 'selectUser'])
    ->name('time-records.select-user');

Route::patch('/time-records/update-target', [TimeRecordController::class, 'updateTargetHours'])
    ->name('time-records.update-target');

Route::post('/time-records/update-profile-photo', [TimeRecordController::class, 'updateProfilePhoto'])
    ->name('time-records.update-profile-photo');

Route::post('/time-records/update-user-name', [TimeRecordController::class, 'updateUserName'])
    ->name('time-records.update-user-name');

Route::post('/time-records/add-user', [TimeRecordController::class, 'addUser'])
    ->name('time-records.add-user');

Route::post('/time-records/delete-user', [TimeRecordController::class, 'deleteUser'])
    ->name('time-records.delete-user');

Route::post('/time-records/bulk', [TimeRecordController::class, 'bulkStore'])
    ->name('time-records.bulk');

Route::post('/time-records/bulk-delete', [TimeRecordController::class, 'bulkDelete'])
    ->name('time-records.bulk-delete');

Route::get('/time-records/other-user', [TimeRecordController::class, 'otherUser'])
    ->name('time-records.other-user');

Route::resource('time-records', TimeRecordController::class);
