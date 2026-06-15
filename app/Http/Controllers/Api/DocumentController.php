<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Document;

class DocumentController extends Controller
{
    private function userCanAccess(Document $document, Request $request): bool
    {
        if ($document->owner_id === $request->user()->id) {
            return true;
        }

        return $document->shares()->where('user_id', $request->user()->id)->exists();
    }

    // GET /api/documents
    public function index(Request $request)
    {
        $owned = Document::where('owner_id', $request->user()->id)
            ->latest()
            ->get();

        $shared = Document::whereHas('shares', function ($query) use ($request) {
            $query->where('user_id', $request->user()->id);
        })->latest()->get();

        return $owned->merge($shared)->unique('id')->values();
    }

    // POST /api/documents
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'nullable|string',
        ]);

        $document = Document::create([
            'owner_id' => $request->user()->id,
            'title' => $validated['title'],
            'content' => $validated['content'] ?? '',
        ]);

        return response()->json($document, 201);
    }

    // GET /api/documents/{id}
    public function show(Request $request, Document $document)
    {
        if (! $this->userCanAccess($document, $request)) {
            return response()->json([
                'message' => 'Unauthorized'
            ], 403);
        }

        return response()->json($document);
    }

    // PUT /api/documents/{id}
    public function update(Request $request, Document $document)
    {
        if (! $this->userCanAccess($document, $request)) {
            return response()->json([
                'message' => 'Unauthorized'
            ], 403);
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'nullable|string',
        ]);

        $document->update($validated);

        return response()->json([
            'message' => 'Document updated successfully',
            'document' => $document,
        ]);
    }

    // DELETE /api/documents/{id} (optional)
    public function destroy(Request $request, Document $document)
    {
        if (! $this->userCanAccess($document, $request)) {
            return response()->json([
                'message' => 'Unauthorized'
            ], 403);
        }

        $document->delete();

        return response()->json([
            'message' => 'Document deleted successfully',
        ]);
    }
}
