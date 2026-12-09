<?php

namespace App\Enums;

/**
 * The files a document can be downloaded as.
 */
enum DocumentExportFormat: string
{
    case Docx = 'docx';
    case Pdf = 'pdf';

    public function mimeType(): string
    {
        return match ($this) {
            self::Docx => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            self::Pdf => 'application/pdf',
        };
    }
}
