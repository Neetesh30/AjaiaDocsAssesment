<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Document;
use App\Models\DocumentShare;
use App\Models\User;
use Illuminate\Http\Request;

class DocumentShareController extends Controller
{
    public function store(Request $request, Document $document)
    {
        if ($document->owner_id !== $request->user()->id) {
            return response()->json(['message' => 'Only the owner can share this document.'], 403);
        }

        $validated = $request->validate([
            'email' => ['required', 'email', 'exists:users,email'],
        ]);

        $user = User::where('email', $validated['email'])->first();

        if ($document->owner_id === $user->id) {
            return response()->json(['message' => 'You already own this document.'], 422);
        }

        $document->shares()->firstOrCreate(['user_id' => $user->id]);

        return response()->json(['message' => 'Document shared successfully']);
    }
}
