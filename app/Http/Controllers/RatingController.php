<?php

namespace App\Http\Controllers;

use App\Http\Requests\RatingRequest;
use App\Http\Resources\RatingResource;
use App\Models\Media;
use App\Models\Rating;

class RatingController extends Controller
{
    // GET /ratings : rating milik user yang login
    public function index()
    {
        $ratings = Rating::with('media')
            ->where('user_id', auth('api')->id())
            ->latest()
            ->paginate(10);

        return RatingResource::collection($ratings);
    }

    // POST /media/{media}/rating : beri rating
    public function store(RatingRequest $request, Media $media)
    {
        if ($this->findMine($media)) {
            return response()->json([
                'message' => 'Kamu sudah memberi rating pada konten ini. Gunakan ubah rating.',
            ], 409);
        }

        $rating = Rating::create([
            'user_id' => auth('api')->id(),
            'media_id' => $media->id,
            'rating' => $request->validated('rating'),
        ]);

        return (new RatingResource($rating->load('media')))
            ->response()
            ->setStatusCode(201);
    }

    // PUT /media/{media}/rating : ubah rating
    public function update(RatingRequest $request, Media $media)
    {
        $rating = $this->findMine($media);

        if (! $rating) {
            return response()->json(['message' => 'Kamu belum memberi rating pada konten ini.'], 404);
        }

        $rating->update(['rating' => $request->validated('rating')]);

        return new RatingResource($rating->load('media'));
    }

    // DELETE /media/{media}/rating : hapus rating
    public function destroy(Media $media)
    {
        $rating = $this->findMine($media);

        if (! $rating) {
            return response()->json(['message' => 'Kamu belum memberi rating pada konten ini.'], 404);
        }

        $rating->delete();

        return response()->json(['message' => 'Rating berhasil dihapus.']);
    }

    private function findMine(Media $media): ?Rating
    {
        return Rating::where('user_id', auth('api')->id())
            ->where('media_id', $media->id)
            ->first();
    }
}
