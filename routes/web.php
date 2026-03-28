<?php

use App\Models\InvitationToken;
use Illuminate\Support\Facades\Route;

Route::get('/results/{id?}', function ($id = 1) {
    return view('results', ['electionId' => $id]);
});

Route::get('/', function () {
    return view('home');
});

Route::get('/about', function () {
    return view('about');
});

Route::get('/transparency/{id?}', function ($id = 1) {
    return view('transparency', ['electionId' => $id]);
});

Route::get('/status', function () {
    return view('status');
});

Route::get('/vote/{token}', function (string $token) {
    $record = InvitationToken::where('token_hash', hash('sha256', $token))->first();
    if (!$record || $record->revoked_at || now()->greaterThan($record->expires_at)) {
        return redirect('/app/login?invite_error=invalid_or_expired');
    }

    $signature = hash_hmac('sha256', $token.'|'.$record->election_id.'|'.$record->voter_id, (string) config('app.key'));
    return redirect('/app/login?invite_token='.urlencode($token).'&election_id='.$record->election_id.'&voter_id='.$record->voter_id.'&sig='.$signature);
});

Route::get('/app/{any?}', function () {
    return view('app');
})->where('any', '.*');
