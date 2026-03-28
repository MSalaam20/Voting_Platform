<?php

namespace App\Services;

use App\Models\AuditLog;
use Illuminate\Support\Facades\Hash;

class AuditLogger
{
    /**
     * Write an audit entry respecting privacy level.
     */
    public function log(?int $userId, string $action, string $targetType, ?int $targetId, array $details = [], ?int $organizationId = null): void
    {
        $level = config('audit.level', 'full');
        $payload = $details;
        $actorId = $userId;
        if ($organizationId && !isset($payload['organization_id'])) {
            $payload['organization_id'] = $organizationId;
        }

        if ($level === 'minimal') {
            $actorId = null;
        } elseif ($level === 'pseudonymized' && $userId !== null) {
            $actorId = $this->pseudonymizeId($userId);
        }

        AuditLog::create([
            'user_id' => $actorId,
            'action' => $action,
            'target_type' => $targetType,
            'target_id' => $targetId,
            'details' => $payload,
        ]);
    }

    protected function pseudonymizeId(int $id): string
    {
        $salt = config('audit.pseudonym_salt', 'change-me');
        return hash('sha256', $salt.'|'.$id);
    }
}
