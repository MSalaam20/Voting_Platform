<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Organization extends Model
{
    use HasFactory;

    protected $fillable = [
        'name', 'slug', 'email', 'phone', 'address', 'logo_url', 'invite_domain', 'settings',
    ];

    protected $casts = [
        'settings' => 'array',
    ];

    public function elections()
    {
        return $this->hasMany(Election::class);
    }

    public function voters()
    {
        return $this->hasMany(Voter::class);
    }

    public function candidates()
    {
        return $this->hasMany(Candidate::class);
    }
}
