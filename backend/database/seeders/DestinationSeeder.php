<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Destination;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DestinationSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = Category::where('is_active', true)->get()->keyBy('slug');

        $destinations = [
            // Thác nước
            [
                'category_id' => $categories['thac-nuoc']->id,
                'name' => 'Thác Dray Nur',
                'slug' => 'thac-dray-nur',
                'short_description' => 'Một trong những thác nước đẹp nhất và lớn nhất tại Đắk Lắk với chảy nước trắng xóa giữa rừng nguyên sinh.',
                'description' => 'Thác Dray Nur nằm ở xã Ea H\'leo, huyện Ea H\'leo, cách trung tâm thành phố Buôn Ma Thuột khoảng 25km. Thác nước có chiều cao khoảng 30m, rộng khoảng 100m, chảy từ hồ Ea Kao xuống sông Serepok. Nước thác trắng xóa, xung quanh là rừng nguyên sinh xanh mát quanh năm. Đây là điểm du lịch sinh thái hấp dẫn thu hút nhiều du khách trong và ngoài nước.',
                'address' => 'Xã Ea H\'leo, Huyện Ea H\'leo, Tỉnh Đắk Lắk',
                'province_name' => 'Đắk Lắk',
                'latitude' => 12.8833,
                'longitude' => 108.1500,
                'opening_hours' => ['07:00-17:00'],
                'ticket_price_min' => 40000,
                'ticket_price_max' => 40000,
                'estimated_visit_minutes' => 120,
                'contact_phone' => '0262 3899 999',
                'verification_status' => 'verified',
                'source_name' => 'Sở Văn hóa Thể thao và Du lịch Đắk Lắk',
                'source_url' => 'https://dulich.daklak.gov.vn',
                'verified_at' => now(),
                'status' => 'published',
            ],
            [
                'category_id' => $categories['thac-nuoc']->id,
                'name' => 'Thác Dray Sap',
                'slug' => 'thac-dray-sap',
                'short_description' => 'Thác nước kỳ vĩ nằm ngay cạnh thác Dray Nur, nổi tiếng với màn nước rộng và tiếng gầm rống ngập trời.',
                'description' => 'Thác Dray Sap (nghĩa là thác khói) cách thác Dray Nur khoảng 1km. Thác có chiều cao khoảng 20m, rộng hơn 100m. Nước chảy từ hồ Ea Kao qua khe núi đá vôi tạo nên màn nước trắng toát, bốc khói suốt sớm hôm. Du khách có thể đi bộ đường dạo quanh thác để ngắm cảnh hoặc chèo xuồng kayak gần chân thác.',
                'address' => 'Xã Ea H\'leo, Huyện Ea H\'leo, Tỉnh Đắk Lắk',
                'province_name' => 'Đắk Lắk',
                'latitude' => 12.8750,
                'longitude' => 108.1450,
                'opening_hours' => ['07:00-17:00'],
                'ticket_price_min' => 30000,
                'ticket_price_max' => 30000,
                'estimated_visit_minutes' => 90,
                'contact_phone' => '0262 3899 999',
                'verification_status' => 'verified',
                'source_name' => 'Sở Văn hóa Thể thao và Du lịch Đắk Lắk',
                'source_url' => 'https://dulich.daklak.gov.vn',
                'verified_at' => now(),
                'status' => 'published',
            ],
            [
                'category_id' => $categories['thac-nuoc']->id,
                'name' => 'Thác Trinh Nữ',
                'slug' => 'thac-trinh-nu',
                'short_description' => 'Thác nước nhỏ xinh, lãng mạn với truyền thuyết đẹp về tình yêu trung thành của người dân tộc Ede.',
                'description' => 'Thác Trinh Nữ (Dray Nai) nằm ở thôn Mliê, xã Ea Kly, huyện Krông Ana. Thác có chiều cao khoảng 10m, nước chảy nhẹ nhàng, êm đềm giữa rừng thông. Theo truyền thuyết người Ede, đây là nơi cô gái Trinh Nữ đã hy sinh để cứu người yêu, hóa thành thác nước để bảo vệ làng xã. Không khí trong lành, thích hợp cho cắm trại và picnic.',
                'address' => 'Thôn Mliê, Xã Ea Kly, Huyện Krông Ana, Tỉnh Đắk Lắk',
                'province_name' => 'Đắk Lắk',
                'latitude' => 12.6500,
                'longitude' => 108.4500,
                'opening_hours' => ['06:00-18:00'],
                'ticket_price_min' => 10000,
                'ticket_price_max' => 15000,
                'estimated_visit_minutes' => 60,
                'contact_phone' => null,
                'verification_status' => 'verified',
                'source_name' => 'Sở Văn hóa Thể thao và Du lịch Đắk Lắk',
                'source_url' => 'https://dulich.daklak.gov.vn',
                'verified_at' => now(),
                'status' => 'published',
            ],
            // Hồ nước
            [
                'category_id' => $categories['ho-nuoc']->id,
                'name' => 'Hồ Lắk',
                'slug' => 'ho-lak',
                'short_description' => 'Hồ nước tự nhiên lớn nhất Tây Nguyên, là biểu tượng du lịch của Đắk Lắk với cảnh quan thơ mộng.',
                'description' => 'Hồ Lắk (Ako Dhông) nằm ở xã Lắk, huyện Lắk, cách Buôn Ma Thuột khoảng 56km. Hồ có diện tích hơn 600ha, nước trong xanh quanh năm, four周围 là rừng nguyên sinh và thôn bản người M\'Nông. Du khách có thể chèo thuyền kayak, câu cá, cưỡi voi, lưu trú tại nhà dài homestay và thưởng thức rượu cần, cơm lam. Hồ Lắk được công nhận là Di tích Quốc gia năm 2014.',
                'address' => 'Xã Lắk, Huyện Lắk, Tỉnh Đắk Lắk',
                'province_name' => 'Đắk Lắk',
                'latitude' => 12.5167,
                'longitude' => 108.1167,
                'opening_hours' => ['06:00-20:00'],
                'ticket_price_min' => 20000,
                'ticket_price_max' => 50000,
                'estimated_visit_minutes' => 180,
                'contact_phone' => '0262 3899 999',
                'verification_status' => 'verified',
                'source_name' => 'Sở Văn hóa Thể thao và Du lịch Đắk Lắk',
                'source_url' => 'https://dulich.daklak.gov.vn',
                'verified_at' => now(),
                'status' => 'published',
            ],
            [
                'category_id' => $categories['ho-nuoc']->id,
                'name' => 'Hồ Ea Kao',
                'slug' => 'ho-ea-kao',
                'short_description' => 'Hồ thủy điện nhân tạo lớn, cung cấp nguồn nước cho các thác Dray Nur, Dray Sap với cảnh quan hùng vĩ.',
                'description' => 'Hồ Ea Kao nằm ở xã Ea H\'leo, huyện Ea H\'leo. Đây là hồ chứa của công trình thủy điện Ea Kao, diện tích hồ chứa khoảng 1.200ha. Nước hồ xanh ngọc bích, four周围 là đồi núi và rừng thông. Du khách có thể cắm trại, BBQ, chèo thuyền, câu cá. Từ hồ Ea Kao có thể nhìn thấy toàn cảnh các thác nước Dray Nur, Dray Sap chảy xuống.',
                'address' => 'Xã Ea H\'leo, Huyện Ea H\'leo, Tỉnh Đắk Lắk',
                'province_name' => 'Đắk Lắk',
                'latitude' => 12.9000,
                'longitude' => 108.1600,
                'opening_hours' => ['06:00-18:00'],
                'ticket_price_min' => 15000,
                'ticket_price_max' => 20000,
                'estimated_visit_minutes' => 120,
                'contact_phone' => '0262 3899 999',
                'verification_status' => 'unverified',
                'source_name' => 'Công ty Cổ phần Thủy điện Ea Kao',
                'source_url' => null,
                'verified_at' => null,
                'status' => 'published',
            ],
            // Vườn quốc gia
            [
                'category_id' => $categories['vuon-quoc-gia']->id,
                'name' => 'Vườn quốc gia Yok Don',
                'slug' => 'vuon-quoc-gia-yok-don',
                'short_description' => 'Vườn quốc gia lớn nhất Việt Nam về diện tích rừng khô nhiệt đới, nơi sinh sống của voi, trâu rừng và nhiều loài quý hiếm.',
                'description' => 'Vườn quốc gia Yok Don nằm ở huyện Krông Ana, Ea Sup và Buôn Đôn, cách Buôn Ma Thuột khoảng 40km. Diện tích hơn 115.000ha, là khu rừng khô nhiệt đới đại diện duy nhất tại Việt Nam. Có hơn 850 loài thực vật, 300 loài chim, 93 loài thú bao gồm voi châu Á, trâu rừng, bò tót, báo hoa mai... Du khách có thể tham gia tour ngắm voi tự nhiên, trekking rừng, homestay tại bản Krông Knô, trải nghiệm văn hóa người Ede, M\'Nông.',
                'address' => 'Huyện Krông Ana, Ea Sup, Buôn Đôn, Tỉnh Đắk Lắk',
                'province_name' => 'Đắk Lắk',
                'latitude' => 12.7500,
                'longitude' => 107.8500,
                'opening_hours' => ['07:00-17:00'],
                'ticket_price_min' => 80000,
                'ticket_price_max' => 200000,
                'estimated_visit_minutes' => 480,
                'contact_phone' => '0262 3899 999',
                'verification_status' => 'verified',
                'source_name' => 'Vườn quốc gia Yok Don',
                'source_url' => 'https://yokdonnationalpark.vn',
                'verified_at' => now(),
                'status' => 'published',
            ],
            // Di sản văn hóa
            [
                'category_id' => $categories['di-san-van-hoa']->id,
                'name' => 'Nhà dài Ede ở bản Ako Dhông',
                'slug' => 'nha-dai-ede-ako-dhong',
                'short_description' => 'Nhà dài truyền thống người Ede dài nhất Đắk Lắk, nơi bảo lưu văn hóa gồng cồng chiêng, kể chuyện h epic.',
                'description' => 'Nhà dài ở bản Ako Dhông (thôn Jun, xã Lắk) dài hơn 60m, rộng 8m, được xây từ gỗ lim, tre, lá ngồi. Đây là nơi sinh sống của nhiều thế hệ người Ede, bảo lưu 거의 nguyên vẹn kiến trúc nhà dài truyền thống. Du khách có thể nghe ông làng kể chuyện h epic Đăm San, xem biểu diễn gồng cồng chiêng, nhảy múa truyền thống, thưởng thức rượu cần, cơm lam.',
                'address' => 'Thôn Jun, Xã Lắk, Huyện Lắk, Tỉnh Đắk Lắk',
                'province_name' => 'Đắk Lắk',
                'latitude' => 12.5200,
                'longitude' => 108.1200,
                'opening_hours' => ['08:00-17:00'],
                'ticket_price_min' => 30000,
                'ticket_price_max' => 50000,
                'estimated_visit_minutes' => 90,
                'contact_phone' => '0262 3899 999',
                'verification_status' => 'verified',
                'source_name' => 'Sở Văn hóa Thể thao và Du lịch Đắk Lắk',
                'source_url' => 'https://dulich.daklak.gov.vn',
                'verified_at' => now(),
                'status' => 'published',
            ],
            // Ẩm thực
            [
                'category_id' => $categories['am-thuc-dac-san']->id,
                'name' => 'Nhà hàng Bò Khô Đắk Lắk',
                'slug' => 'nha-hang-bo-kho-dak-lak',
                'short_description' => 'Chuyên các món bò khô, bò nướng, bò lá lốt - đặc sản nổi tiếng của vùng đất cơm lúa.',
                'description' => 'Nhà hàng nằm trung tâm thành phố Buôn Ma Thuột, phục vụ các món ăn đặc sản Đắk Lắk: bò khô hun khói, bò nướng nghệ, bò lá lốt, gà nướng muối ớt, cơm lam, rượu cần. Không gian nhà hàng mang đậm văn hóa Tây Nguyên với trang trí gỗ, tre, gồng cồng. Phục vụ từ 10:00-22:00 mỗi ngày.',
                'address' => '123 Nguyễn Du, Thành phố Buôn Ma Thuột, Đắk Lắk',
                'province_name' => 'Đắk Lắk',
                'latitude' => 12.6667,
                'longitude' => 108.0500,
                'opening_hours' => ['10:00-22:00'],
                'ticket_price_min' => 100000,
                'ticket_price_max' => 300000,
                'estimated_visit_minutes' => 90,
                'contact_phone' => '0262 3822 222',
                'verification_status' => 'demo',
                'source_name' => 'Demo data',
                'source_url' => null,
                'verified_at' => null,
                'status' => 'published',
            ],
            // Lưu trú
            [
                'category_id' => $categories['luu-tru']->id,
                'name' => 'Resort Hồ Lắk',
                'slug' => 'resort-ho-lak',
                'short_description' => 'Resort nghỉ dưỡng cao cấp bên bờ hồ Lắk với villa riêng, bể bơi vô cực, spa và dịch vụ cưỡi voi.',
                'description' => 'Resort Hồ Lắk tọa lạc ngay bờ hồ Lắk, bao gồm 50 villa độc lập thiết kế nhà dài hiện đại, bể bơi vô cực nhìn ra hồ, spa, nhà hàng phục vụ ẩm thực Tây Nguyên - Âu. Dịch vụ đặc biệt: cưỡi voi tham quan hồ, chèo kayak, câu cá, cắm trại BBQ, tour văn hóa bản làng. Phù hợp cho gia đình, nhóm bạn, team building.',
                'address' => 'Bờ hồ Lắk, Xã Lắk, Huyện Lắk, Đắk Lắk',
                'province_name' => 'Đắk Lắk',
                'latitude' => 12.5150,
                'longitude' => 108.1150,
                'opening_hours' => ['24/7'],
                'ticket_price_min' => 1500000,
                'ticket_price_max' => 5000000,
                'estimated_visit_minutes' => 1440,
                'contact_phone' => '0262 3899 888',
                'verification_status' => 'verified',
                'source_name' => 'Resort Hồ Lắk',
                'source_url' => 'https://resortholak.vn',
                'verified_at' => now(),
                'status' => 'published',
            ],
        ];

        foreach ($destinations as $destination) {
            Destination::firstOrCreate(
                ['slug' => $destination['slug']],
                $destination
            );
        }
    }
}
