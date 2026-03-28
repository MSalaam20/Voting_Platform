<?php

namespace App\Http\Middleware;

use Illuminate\Http\Middleware\HandleCors as Middleware;

class HandleCors extends Middleware
{
    /**
     * The paths that should not be protected by CORS.
     *
     * @var array<int, string>
     */
    protected $except = [
        //
    ];
}
