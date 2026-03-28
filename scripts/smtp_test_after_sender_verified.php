<?php
$base = dirname(__DIR__);
require $base.'/vendor/autoload.php';
$app = require $base.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

try {
    Illuminate\Support\Facades\Mail::raw('Verification delivery test from verified sender', function ($m) {
        $m->to('abdulsalamkudus2007@gmail.com')->subject('Verification delivery test');
    });
    echo "MAIL_OK\n";
} catch (Throwable $e) {
    echo "MAIL_ERR: {$e->getMessage()}\n";
}
