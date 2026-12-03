<?php

namespace App\Http\Requests\Api\V1\User;

use App\Models\Review;
use Illuminate\Foundation\Http\FormRequest;

class StoreReviewRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('create', Review::class);
    }

    public function rules(): array
    {
        $destination = $this->route('destination');

        return [
            'rating' => ['required', 'integer', 'between:1,5'],
            'comment' => ['nullable', 'string', 'max:2000'],
        ];
    }

    public function messages(): array
    {
        return [
            'rating.required' => 'Vui lòng chọn số sao đánh giá',
            'rating.between' => 'Đánh giá phải từ 1 đến 5 sao',
            'comment.max' => 'Bình luận không quá 2000 ký tự',
        ];
    }

    protected function prepareForValidation(): void
    {
        //
    }
}
