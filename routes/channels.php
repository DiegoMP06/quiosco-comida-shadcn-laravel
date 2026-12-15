<?php

use App\Models\User;
use Illuminate\Support\Facades\Broadcast;

Broadcast::channel("App.Models.User.{id}", function ($user, $id) {
    return (int) $user->id === (int) $id;
});

Broadcast::channel("orders.admin", function (User $user) {
    return $user->isActive() && ($user->isAdmin() || $user->isEmployee());
});
