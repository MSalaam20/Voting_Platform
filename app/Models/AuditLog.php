<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AuditLog extends Model
{
    use HasFactory;

    public $timestamps = false;
    protected $table = 'audit_logs';
    protected $fillable = [
        'user_id', 'action', 'target_type', 'target_id', 'details', 'created_at',
    ];

    protected $casts = [
        'details' => 'array',
        'created_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(Voter::class, 'user_id');
    }

    // Prevent updates/deletes to keep append-only
    public function save(array $options = [])
    {
        if ($this->exists) {
            throw new \RuntimeException('AuditLog is append-only');
        }
        return parent::save($options);
    }

    public function delete()
    {
        throw new \RuntimeException('AuditLog is append-only');
    }
}
