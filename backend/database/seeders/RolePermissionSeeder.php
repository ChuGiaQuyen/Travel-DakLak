<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RolePermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        app()['cache']->forget('spatie.permission.cache');

        $permissions = [
            'view dashboard',
            'manage users',
            'manage categories',
            'manage destinations',
            'manage articles',
            'manage reviews',
            'manage ai settings',
            'view own profile',
            'update own profile',
            'manage own favorites',
            'manage own itineraries',
            'manage own chat sessions',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission, 'guard_name' => 'web']);
        }

        $adminRole = Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']);
        $adminRole->givePermissionTo($permissions);

        $editorRole = Role::firstOrCreate(['name' => 'editor', 'guard_name' => 'web']);
        $editorRole->givePermissionTo([
            'manage categories',
            'manage destinations',
            'manage articles',
            'manage reviews',
        ]);

        $userRole = Role::firstOrCreate(['name' => 'user', 'guard_name' => 'web']);
        $userRole->givePermissionTo([
            'view own profile',
            'update own profile',
            'manage own favorites',
            'manage own itineraries',
            'manage own chat sessions',
        ]);
    }
}
