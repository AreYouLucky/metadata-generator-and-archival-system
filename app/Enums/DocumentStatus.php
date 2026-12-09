<?php

namespace App\Enums;

/**
 * A document while the AI writes it, once it can be edited, or when writing failed.
 */
enum DocumentStatus: string
{
    case Generating = 'generating';
    case Ready = 'ready';
    case Failed = 'failed';
}
