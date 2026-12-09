<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\Document;
use App\Models\User;

/**
 * Articles and minutes belong to whoever generated them: an encoder sees,
 * edits, downloads and deletes only their own; admins all of them. There is
 * no approval step.
 */
class DocumentPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->is_active && $user->hasRole(UserRole::Encoder);
    }

    /**
     * Writing costs AI tokens; the route is rate-limited as well.
     */
    public function create(User $user): bool
    {
        return $this->viewAny($user);
    }

    public function view(User $user, Document $document): bool
    {
        return $this->viewAny($user) && ($user->isAdmin() || $document->created_by === $user->id);
    }

    public function update(User $user, Document $document): bool
    {
        return $this->view($user, $document);
    }

    public function delete(User $user, Document $document): bool
    {
        return $this->view($user, $document);
    }
}
