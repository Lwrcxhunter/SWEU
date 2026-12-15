<?php

namespace App\Support;

class EmotionalCheckIn
{
    public const MOODS = [
        'positive' => [
            'mood' => 'positive',
            'level' => 1,
            'label' => 'Doing Okay / Positive',
            'priority' => 'routine',
        ],
        'neutral' => [
            'mood' => 'neutral',
            'level' => 2,
            'label' => 'Neutral / Unsure',
            'priority' => 'normal',
        ],
        'struggling' => [
            'mood' => 'struggling',
            'level' => 3,
            'label' => 'Struggling / Heavy',
            'priority' => 'elevated',
        ],
        'distressed' => [
            'mood' => 'distressed',
            'level' => 4,
            'label' => 'Distressed / Need Urgent Support',
            'priority' => 'urgent',
        ],
    ];

    public const URGENCY_LABELS = [
        'asap' => 'As soon as possible (Today / Tomorrow)',
        'this_week' => 'Within this week',
        'scheduled_fine' => 'My chosen schedule is fine',
    ];

    public static function fromInput(?string $mood, ?string $urgencyPreference = null): ?array
    {
        if (! $mood || ! isset(self::MOODS[$mood])) {
            return null;
        }

        $base = self::MOODS[$mood];
        $urgency = ($urgencyPreference && isset(self::URGENCY_LABELS[$urgencyPreference]))
            ? $urgencyPreference
            : ($base['level'] >= 4 ? 'asap' : 'scheduled_fine');

        return [
            'mood' => $base['mood'],
            'level' => $base['level'],
            'label' => $base['label'],
            'priority' => $base['priority'],
            'urgency_preference' => $urgency,
            'urgency_label' => self::URGENCY_LABELS[$urgency],
        ];
    }

    /**
     * Format check-in for API/Inertia output.
     * When $includeMoodDetail is false (Staff front-desk view), emotional labels/moods
     * are omitted and only the non-clinical scheduling priority tier is returned.
     */
    public static function forViewer(?array $data, bool $includeMoodDetail = true): ?array
    {
        if (empty($data) || ! is_array($data)) {
            return null;
        }

        $priority = (string) ($data['priority'] ?? 'normal');
        $level = (int) ($data['level'] ?? 2);
        $urgency = (string) ($data['urgency_preference'] ?? 'scheduled_fine');
        $urgencyLabel = (string) ($data['urgency_label'] ?? (self::URGENCY_LABELS[$urgency] ?? self::URGENCY_LABELS['scheduled_fine']));
        $isPriority = in_array($priority, ['urgent', 'elevated'], true);

        if (! $includeMoodDetail) {
            return [
                'priority' => $priority,
                'level' => $level,
                'is_priority' => $isPriority,
                'urgency_preference' => $urgency,
                'urgency_label' => $urgencyLabel,
            ];
        }

        return [
            'mood' => $data['mood'] ?? null,
            'level' => $level,
            'label' => $data['label'] ?? null,
            'priority' => $priority,
            'is_priority' => $isPriority,
            'urgency_preference' => $urgency,
            'urgency_label' => $urgencyLabel,
        ];
    }

    public static function priorityRank(?array $data): int
    {
        return match ($data['priority'] ?? 'normal') {
            'urgent' => 4,
            'elevated' => 3,
            'normal' => 2,
            'routine' => 1,
            default => 0,
        };
    }

    public static function isPriority(?array $data): bool
    {
        return in_array($data['priority'] ?? null, ['urgent', 'elevated'], true);
    }
}
