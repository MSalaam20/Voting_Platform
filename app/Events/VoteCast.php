<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Broadcasting\ShouldBroadcast;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class VoteCast implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public int $electionId,
        public int $votesCast,
        public int $remaining,
        public float $turnout,
        public array $tallySummary = [] // optional aggregate
    ) {}

    public function broadcastOn(): Channel
    {
        return new Channel('election.'.$this->electionId.'.stats');
    }

    public function broadcastAs(): string
    {
        return 'VoteCast';
    }

    public function broadcastWith(): array
    {
        return [
            'election_id' => $this->electionId,
            'votes_cast' => $this->votesCast,
            'remaining' => $this->remaining,
            'turnout' => $this->turnout,
            'tally_summary' => $this->tallySummary,
        ];
    }
}
