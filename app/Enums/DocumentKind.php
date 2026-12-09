<?php

namespace App\Enums;

/**
 * What a generated document is: a news article or meeting minutes.
 */
enum DocumentKind: string
{
    case Article = 'article';
    case Minutes = 'minutes';

    public function label(): string
    {
        return match ($this) {
            self::Article => 'Article',
            self::Minutes => 'Minutes',
        };
    }
}
