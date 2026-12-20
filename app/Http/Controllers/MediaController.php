<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class MediaController extends Controller
{
    public function index(Request $request)
    {
        $media = Media::with('users')
            ->when($request->search, fn ($query, $search) => $query->where('title', 'like', "%{$search}%"))
            ->when($request->type, fn ($query, $type) => $query->where('type', $type))
            ->orderBy('title')
            ->paginate(10);

        return MediaResource::collection($media);
    }

    public function store(StoreMediaRequest $request)
    {
        $data = $request->validated();
        unset($data['thumbnail']);

        if ($request->hasFile('thumbnail')) {
            $data['thumbnail'] = $request->file('thumbnail')->store('thumbnails', 'public');
        }

        $media = Media::create($data);

        return (new MediaResource($media))->response()->setStatusCode(201);
    }

    public function show(Media $media)
    {
        return new MediaResource($media->load('users'));
    }

    public function update(StoreMediaRequest $request, Media $media)
    {
        $data = $request->validated();
        unset($data['thumbnail']);

        if ($request->hasFile('thumbnail')) {
            if ($media->thumbnail) {
                Storage::disk('public')->delete($media->thumbnail);
            }
            $data['thumbnail'] = $request->file('thumbnail')->store('thumbnails', 'public');
        }

        $media->update($data);

        return new MediaResource($media->load('users'));
    }

    public function destroy(Media $media)
    {
        if ($media->thumbnail) {
            Storage::disk('public')->delete($media->thumbnail);
        }

        $media->delete();

        return response()->json(['message' => 'Media berhasil dihapus']);
    }
}
