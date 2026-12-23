<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class AdminCreate extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'admin:create
        {--name= : Display name}
        {--username= : Login username}
        {--password= : Login password (min 6 chars)}
        {--role=owner : Role: owner or staff}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Create an admin user for Nimkat panel';

    public function handle(): int
    {
        $name = $this->option('name');
        $username = $this->option('username');
        $password = $this->option('password');
        $role = $this->option('role') ?: 'owner';

        if (!$username) {
            $username = $this->ask('Username');
        }
        if (!$name) {
            $name = $this->ask('Name (display name)', $username);
        }
        if (!$password) {
            $password = $this->secret('Password (min 6 chars)');
        }

        $validator = Validator::make([
            'name' => $name,
            'username' => $username,
            'password' => $password,
            'role' => $role,
        ], [
            'name' => ['nullable', 'string', 'max:255'],
            'username' => ['required', 'string', 'max:255', Rule::unique('users', 'username')],
            'password' => ['required', 'string', 'min:6'],
            'role' => ['required', Rule::in(['owner', 'staff'])],
        ]);

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }
            return self::FAILURE;
        }

        $user = User::create([
            'name' => $name ?: $username,
            'username' => $username,
            'password' => $password, // hashed by model cast
            'role' => $role,
        ]);

        $this->info('Admin user created successfully.');
        $this->table(['ID', 'Name', 'Username', 'Role'], [[
            $user->id,
            $user->name,
            $user->username,
            $user->role,
        ]]);

        return self::SUCCESS;
    }
}
