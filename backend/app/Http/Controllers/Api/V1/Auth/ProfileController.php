<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\UpdatePreferencesRequest;
use App\Http\Requests\Auth\UpdateProfileRequest;
use App\Http\Resources\UserResource;
use Illuminate\Support\Facades\Hash;

class ProfileController extends Controller
{
    public function update(UpdateProfileRequest $request)
    {
        $user = $request->user();

        $data = $request->validated();

        if (isset($data['current_password']) && isset($data['new_password'])) {
            if (! Hash::check($data['current_password'], $user->password)) {
                return response()->json([
                    'message' => 'Mật khẩu hiện tại không chính xác',
                    'errors' => ['current_password' => ['Mật khẩu hiện tại không chính xác']],
                ], 422);
            }

            $user->password = Hash::make($data['new_password']);
            unset($data['current_password'], $data['new_password'], $data['new_password_confirmation']);
        }

        $user->fill($data);
        $user->save();

        return response()->json([
            'data' => new UserResource($user->load('preferences')),
            'message' => 'Cập nhật hồ sơ thành công',
        ]);
    }

    public function updatePreferences(UpdatePreferencesRequest $request)
    {
        $user = $request->user();

        $preferences = $user->preferences()->firstOrCreate(
            ['user_id' => $user->id],
            ['interests' => []]
        );

        $preferences->fill($request->validated());
        $preferences->save();

        return response()->json([
            'data' => new UserResource($user->load('preferences')),
            'message' => 'Cập nhật sở thích thành công',
        ]);
    }
}
