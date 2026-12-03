<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UploadImageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'image' => ['required', 'file', 'image', 'mimes:jpeg,png,jpg,webp', 'max:5120'],
        ];
    }

    public function messages(): array
    {
        return [
            'image.required' => 'Vui lòng chọn hình ảnh',
            'image.file' => 'Tệp không hợp lệ',
            'image.image' => 'Tệp phải là hình ảnh',
            'image.mimes' => 'Định dạng hỗ trợ: jpeg, png, jpg, webp',
            'image.max' => 'Kích thước tối đa 5MB',
        ];
    }
}
