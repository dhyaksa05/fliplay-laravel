<?php

namespace Database\Seeders;

use App\Models\Media;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::factory()->create([
            'name' => 'Abi',
            'email' => 'abi@example.com',
        ]);
        User::factory(2)->create();

        $this->call(MediaSeeder::class);

        $this->call(CreatorSeeder::class);
    }
}
