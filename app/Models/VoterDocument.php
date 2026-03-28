<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class VoterDocument extends Model
{
    use HasFactory;

    protected $fillable = [
        'organization_id', 'voter_id', 'doc_type', 'file_path', 'original_name', 'mime_type', 'file_size',
    ];

    public function voter()
    {
        return $this->belongsTo(Voter::class);
    }

    public function organization()
    {
        return $this->belongsTo(Organization::class);
    }
}
