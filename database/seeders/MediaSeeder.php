<?php

namespace Database\Seeders;

use App\Models\Media;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MediaSeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            // Anime
            ['Attack on Titan', 'anime', 'Action, Drama', 'Umat manusia bertahan di balik tembok raksasa dari ancaman para titan.'],
            ['Demon Slayer', 'anime', 'Action, Fantasy', 'Tanjiro memburu iblis demi menyelamatkan adiknya yang berubah menjadi iblis.'],
            ['Your Name', 'anime', 'Romance, Fantasy', 'Dua remaja yang tidak saling kenal tiba-tiba bertukar tubuh.'],
            ['Haikyuu!!', 'anime', 'Sports, Comedy', 'Perjalanan tim voli SMA Karasuno menuju turnamen nasional.'],
            ['Violet Evergarden', 'anime', 'Drama, Fantasy', 'Mantan prajurit belajar memahami perasaan lewat surat-surat yang ia tulis.'],
            ['Spy x Family', 'anime', 'Comedy, Action', 'Mata-mata, pembunuh bayaran, dan anak telepatis berpura-pura jadi keluarga.'],

            // Drama
            ['Crash Landing on You', 'drama', 'Romance, Comedy', 'Pewaris chaebol Korea Selatan mendarat darurat di Korea Utara.'],
            ['Goblin', 'drama', 'Fantasy, Romance', 'Seorang goblin abadi mencari pengantin yang bisa mengakhiri hidupnya.'],
            ['Reply 1988', 'drama', 'Drama, Comedy', 'Kehidupan lima keluarga bertetangga di Seoul pada akhir 1980-an.'],
            ['Squid Game', 'drama', 'Thriller, Drama', 'Peserta yang terlilit utang bertaruh nyawa di permainan anak-anak.'],
            ['Itaewon Class', 'drama', 'Drama, Romance', 'Mantan narapidana membangun kedai demi membalas dendam.'],
            ['My Mister', 'drama', 'Drama, Slice of Life', 'Dua orang yang sama-sama lelah dengan hidup saling menguatkan.'],

            // Manga
            ['One Piece', 'manga', 'Action, Adventure', 'Luffy dan kru bajak lautnya mencari harta karun legendaris One Piece.'],
            ['Chainsaw Man', 'manga', 'Action, Horror', 'Denji menyatu dengan iblis gergaji demi hidup yang lebih baik.'],
            ['Vagabond', 'manga', 'Action, Drama', 'Kisah Miyamoto Musashi dalam pencarian jalan pedang sejati.'],
            ['Blue Period', 'manga', 'Drama, Slice of Life', 'Siswa SMA menemukan gairah baru lewat dunia seni lukis.'],
            ['Dr. Stone', 'manga', 'Adventure, Fantasy', 'Dunia membatu selama ribuan tahun dan sains menjadi harapan membangunnya kembali.'],
            ['Kaguya-sama: Love Is War', 'manga', 'Romance, Comedy', 'Dua murid jenius saling berebut agar pihak lain menyatakan cinta duluan.'],

            // Light novel
            ['Sword Art Online', 'light novel', 'Action, Fantasy', 'Pemain terjebak di dalam game VR dan harus menamatkannya untuk keluar.'],
            ['Re:Zero', 'light novel', 'Fantasy, Drama', 'Subaru terjebak dalam siklus mati lalu kembali ke titik awal di dunia lain.'],
            ['Overlord', 'light novel', 'Fantasy, Action', 'Pemain game terjebak di dunia game sebagai penguasa guild kuat.'],
            ['Konosuba', 'light novel', 'Comedy, Fantasy', 'Petualangan kocak party yang berisi anggota-anggota bermasalah.'],
            ['Spice and Wolf', 'light novel', 'Romance, Adventure', 'Pedagang keliling bertemu dewi serigala yang ingin pulang ke utara.'],
            ['Classroom of the Elite', 'light novel', 'Drama, Psychological', 'Sekolah elit yang menilai siswanya lewat persaingan dan strategi.'],
        ];

        foreach ($items as [$title, $type, $genre, $description]) {
            $data = ['type' => $type, 'genre' => $genre, 'description' => $description];

            // Cari gambar sampul di database/seeders/covers/{slug-judul}.{ekstensi}
            $slug = Str::slug($title);
            $cover = collect(['jpg', 'jpeg', 'png', 'webp'])
                ->map(fn ($ext) => database_path("seeders/covers/{$slug}.{$ext}"))
                ->first(fn ($path) => File::exists($path));

            if ($cover) {
                $target = 'thumbnails/' . basename($cover);
                Storage::disk('public')->put($target, File::get($cover));
                $data['thumbnail'] = $target;
            } else {
                $this->command->warn("Tidak ada cover untuk: {$title} (dicari: {$slug}.jpg/png/webp)");
            }

            Media::updateOrCreate(['title' => $title], $data);
        }
    }
}
