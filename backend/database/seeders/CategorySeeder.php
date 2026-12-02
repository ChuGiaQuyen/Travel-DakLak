<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Thác nước',
                'slug' => 'thac-nuoc',
                'description' => 'Các thác nước đẹp tại Đắk Lắk như thác Dray Nur, thác Dray Sap, thác Trinh Nữ...',
                'icon' => 'waterfall',
                'is_active' => true,
            ],
            [
                'name' => 'Hồ nước',
                'slug' => 'ho-nuoc',
                'description' => 'Các hồ nước tự nhiên và nhân tạo như hồ Lắk, hồ Ea Kao, hồ Trưng...',
                'icon' => 'lake',
                'is_active' => true,
            ],
            [
                'name' => 'Vườn quốc gia & Khu bảo tồn',
                'slug' => 'vuon-quoc-gia',
                'description' => 'Vườn quốc gia Yok Don, khu bảo tồn thiên nhiên Ea So, khu bảo tồn loài vượn đen...',
                'icon' => 'park',
                'is_active' => true,
            ],
            [
                'name' => 'Di sản văn hóa',
                'slug' => 'di-san-van-hoa',
                'description' => 'Nhà dài Ede, nhà dài M\'Nông, gồng cồng chiêng, lễ hội dân tộc...',
                'icon' => 'culture',
                'is_active' => true,
            ],
            [
                'name' => 'Ẩm thực đặc sản',
                'slug' => 'am-thuc-dac-san',
                'description' => 'Các nhà hàng, quán ăn đặc sản Đắk Lắk như bò khô, cơm lam, rượu cần...',
                'icon' => 'food',
                'is_active' => true,
            ],
            [
                'name' => 'Lưu trú & Khách sạn',
                'slug' => 'luu-tru',
                'description' => 'Các khách sạn, resort, homestay, nhà nghỉ tại Đắk Lắk...',
                'icon' => 'hotel',
                'is_active' => true,
            ],
        ];

        foreach ($categories as $category) {
            Category::firstOrCreate(
                ['slug' => $category['slug']],
                $category
            );
        }
    }
}
