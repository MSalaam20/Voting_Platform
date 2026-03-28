<?php

$base = dirname(__DIR__);
require $base.'/vendor/autoload.php';
$app = require $base.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

try {
    Illuminate\Support\Facades\Mail::raw('SMTP test after key update', function ($m) {
        $m->to('abdulsalammuhammad1234@gmail.com')->subject('SMTP test after key update');
    });
    echo "MAIL_OK\n";
} catch (Throwable $e) {
    echo "MAIL_ERR: {$e->getMessage()}\n";
}
