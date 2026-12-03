<?php

namespace Database\Seeders;

use App\Models\Article;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class ArticleSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $author = User::where('email', 'editor@daklak-travel.vn')->first() ?? User::where('email', 'admin@daklak-travel.vn')->first();

        $articles = [
            [
                'title' => 'Hướng dẫn du lịch Đắk Lắk 3 ngày 2 đêm tiết kiệm',
                'slug' => 'huong-dan-du-lich-dak-lak-3-ngay-2-dem-tiet-kiem',
                'excerpt' => 'Lịch trình chi tiết khám phá Đắk Lắk trong 3 ngày với ngân sách tiết kiệm: thác Dray Nur, hồ Lắk, vườn quốc gia Yok Don, ẩm thực đặc sản.',
                'content' => '<h2>Ngày 1: Khám phá thành phố Buôn Ma Thuột</h2><p>Sáng: Đến Buôn Ma Thuột, check-in khách sạn. Ghé thăm Bảo tàng Đắk Lắk, tìm hiểu văn hóa người Ede, M\'Nông.</p><p>Trưa: Thưởng thức cơm lam, bò khô tại nhà hàng địa phương.</p><p>Chiều: Tham quan Trung tâm du lịch sinh thái Ako Dhông, trải nghiệm văn hóa nhà dài, nghe gồng cồng chiêng.</p><p>Tối: Dạo phố Buôn Ma Thuột, uống cà phê Buôn Ma Thuột nổi tiếng.</p><h2>Ngày 2: Thác nước & Hồ Lắk</h2><p>Sáng sớm: Khởi hành đi thác Dray Nur, Dray Sap (cách trung tâm 25km). Ngắm thác nước, chụp ảnh check-in.</p><p>Trưa: Ăn trưa tại nhà dân quanh thác.</p><p>Chiều: Đi hồ Lắk (cách thác 30km). Chèo kayak, câu cá, cưỡi voi (nếu có). Check-in resort/homestay bên hồ.</p><p>Tối: BBQ bên hồ, uống rượu cần, nghe người dân địa phương kể chuyện.</p><h2>Ngày 3: Vườn quốc gia Yok Don & Về</h2><p>Sáng sớm: Đi vườn quốc gia Yok Don (cách hồ Lắk 30km). Tour ngắm voi tự nhiên, trekking rừng khô nhiệt đới.</p><p>Trưa: Ăn trưa tại vườn, mua quà lưu niệm đặc sản.</p><p>Chiều: Khởi hành về Buôn Ma Thuột, đón xe/ tàu về.</p><h2>Chi phí tham khảo (1 người)</h2><ul><li>Vé tham quan: ~300.000đ</li><li>Ăn uống: ~500.000đ</li><li>Lưu trú 2 đêm: ~400.000 - 800.000đ</li><li>Di chuyển: ~300.000đ</li><li><strong>Tổng: ~1.500.000 - 1.900.000đ</strong></li></ul>',
                'cover_image' => null,
                'author_id' => $author->id,
                'status' => 'published',
                'published_at' => now()->subDays(5),
            ],
            [
                'title' => 'Top 10 đặc sản Đắk Lắk phải ăn một lần trong đời',
                'slug' => 'top-10-dac-san-dak-lak-phai-an-mot-lan-trong-doi',
                'excerpt' => 'Tổng hợp 10 món ăn ngon, độc đáo của Đắk Lắk: bò khô, cơm lam, rượu cần, gà nướng muối ớt, bánh mì kẹp bò...',
                'content' => '<h2>1. Bò khô Đắk Lắk</h2><p>Đặc sản nổi tiếng nhất, làm từ bò vàng Tây Nguyên, ướp gia vị đặc biệt, sấy hoặc hun khói. Thịt bò dai, ngọt, thơm nức mũi.</p><h2>2. Cơm lam</h2><p>Gạo nếp nuống trong ống tre non, ăn kèm muối vừng, bò khô. Mùi tre, gạo nếp dẻo ngon đặc trưng.</p><h2>3. Rượu cần</h2><p>Rượu gạo nếp men theo phương pháp truyền thống người M\'Nông, uống qua ống tre (cần). Vị nhẹ, say thoáng.</p><h2>4. Gà nướng muối ớt</h2><p>Gà ta nuống than hồng, tẩm muối ớt, sả, lá chanh. Da giòn, thịt ngọt, cay nồng.</p><h2>5. Bánh mì kẹp bò</h2><p>Bánh mì nướng giòn, kẹp bò khô, rau sống, pate, trứng ốp la. Kết hợp hài hòa vị béo, mặn, cay.</p><h2>6. Cháo vịt</h2><p>Cháo gạo nếp nấu với xương vịt, thịt vịt tách xé, ăn kèm quẩy, giá, rau thơm.</p><h2>7. Bún riêu ốc</h2><p>Bún riêu cua đồng, ốc hương, chả trứng, rau sống. Nước dùng thanh ngọt, chua nhẹ.</p><h2>8. Nem nướng Đắk Lắk</h2><p>Nem heo nướng than hoa, cuốn bánh tráng với rau sống, chả trứng, bún, chấm tương ớt.</p><h2>9. Xôi gấc</h2><p>Xôi gấc tự nhiên, ăn kèm chè đậu xanh, dừa khô, mè rang. Màu đỏ tươi mắt.</p><h2>10. Cà phê Buôn Ma Thuột</h2><p>Cà phê Robusta rang xay truyền thống, đậm đà, béo, thơm nồng nàn. Uống đen hoặc sữa đá.</p>',
                'cover_image' => null,
                'author_id' => $author->id,
                'status' => 'published',
                'published_at' => now()->subDays(10),
            ],
            [
                'title' => 'Vườn quốc gia Yok Don: Hướng dẫn trải nghiệm đầy đủ',
                'slug' => 'vuon-quoc-gia-yok-don-huong-dan-trai-nghiem-day-du',
                'excerpt' => 'Chi tiết về tour ngắm voi, trekking, homestay bản làng, văn hóa người Ede tại vườn quốc gia lớn nhất Việt Nam.',
                'content' => '<h2>Giới thiệu</h2><p>Vườn quốc gia Yok Don là vườn quốc gia lớn nhất Việt Nam về diện tích rừng khô nhiệt đới (115.545 ha), nằm ở huyện Krông Ana, Ea Sup, Buôn Đôn, cách Buôn Ma Thuột 40km.</p><h2>Các trải nghiệm không thể bỏ lỡ</h2><h3>1. Tour ngắm voi tự nhiên (800.000 - 1.200.000đ/người)</h3><p>Đi bộ hoặc xe đường rừng vào khu vực voi ăn cỏ tự nhiên. Hướng dẫn viên sẽ giúp tìm đàn voi, quan sát từ xa an toàn. Thời gian: 3-4 tiếng.</p><h3>2. Trekking rừng khô nhiệt đới (400.000 - 600.000đ/người)</h3><p>Đi bộ qua rừng thông, rừng lá rụng theo các lộ trình 5km, 10km, 20km. Ngắm cảnh đẹp, tìm hiểu đa dạng sinh học.</p><h3>3. Homestay bản Krông Knô (300.000 - 500.000đ/đêm)</h3><p>Lưu trú tại nhà dài người Ede, tham gia nấu ăn, uống rượu cần, nghe kể chuyện epic Đăm San, nhảy múa gồng cồng.</p><h3>4. Chèo xuồng kayak trên sông Serepok (200.000đ/người)</h3><p>Chèo xuồng nhẹ nhàng ngắm cảnh bờ sông, quan sát chim, thú đến uống nước.</p><h2>Lưu ý quan trọng</h2><ul><li>Mang theo chống nắng, mũ nón, giày đi bộ tốt, chống muỗi.</li><li>Không tự đi rừng nếu không có hướng dẫn viên.</li><li>Giữ vệ sinh, không rác rưởi, không làm phiền động vật.</li><li>Đặt tour trước qua website Yok Don hoặc tổng đài 0262 3899 999.</li></ul>',
                'cover_image' => null,
                'author_id' => $author->id,
                'status' => 'published',
                'published_at' => now()->subDays(15),
            ],
            [
                'title' => 'Hồ Lắk - Biểu tượng du lịch Đắk Lắk: Cẩm nang đầy đủ',
                'slug' => 'ho-lak-bieu-tuong-du-lich-dak-lak-cam-nang-day-du',
                'excerpt' => 'Hồ nước tự nhiên lớn nhất Tây Nguyên với hoạt động chèo kayak, cưỡi voi, homestay nhà dài, ẩm thực bản địa.',
                'content' => '<h2>Giới thiệu</h2><p>Hồ Lắk (Ako Dhông) diện tích 600ha, nằm xã Lắk, huyện Lắk, cách Buôn Ma Thuột 56km. Hồ được bao quanh bởi rừng nguyên sinh và thôn bản người M\'Nông. Được công nhận Di tích Quốc gia 2014.</p><h2>Các hoạt động tại hồ Lắk</h2><h3>1. Chèo kayak (50.000 - 100.000đ/giờ)</h3><p>Thuê kayak đơn hoặc đôi, tự chèo khám phá hồ. Tốt nhất lúc bình minh hoặc hoàng hôn.</p><h3>2. Cưỡi voi (200.000 - 300.000đ/lượt)</h3><p>Cưỡi voi đi quanh hồ, vào rừng, qua suối. Voi được chăm sóc tốt, hướng dẫn viên đi kèm.</p><h3>3. Câu cá (miễn phí - tự mang cần)</h3><p>Hồ có nhiều loài cá: cá trắm, cá rô, cá chép. Câu từ bờ hoặc trên thuyền.</p><h3>4. Homestay nhà dài (300.000 - 600.000đ/đêm)</h3><p>Ngủ nhà dài truyền thống, tắm suối, ăn cơm lam, uống rượu cần. Bản Jun, bản Ako Dhông phổ biến nhất.</p><h2>Ăn uống đặc sản</h2><ul><li>Cơm lam, gà nướng, bò khô, rượu cần</li><li>Cá hồ nướng, cá kho tộ</li><li>Rau rừng, nấm tự nhiên</li></ul><h2>Cách di chuyển</h2><p>Từ Buôn Ma Thuột: Xe buýt, xe khách, thuê xe máy (150.000đ/ngày) hoặc xe ô tô 4-7 chỗ (800.000 - 1.200.000đ/ngày). Đi đường TL456, TL457 đẹp, an toàn.</p>',
                'cover_image' => null,
                'author_id' => $author->id,
                'status' => 'published',
                'published_at' => now()->subDays(20),
            ],
            [
                'title' => 'Văn hóa gồng cồng chiêng Tây Nguyên - Di sản nhân loại',
                'slug' => 'van-hoa-cong-chieng-tay-nguyen-di-san-nhan-loai',
                'excerpt' => 'Tìm hiểu về gồng cồng chiêng được UNESCO công nhận, ý nghĩa trong đời sống tinh thần người Ede, M\'Nông, Gia Rai.',
                'content' => '<h2>Được UNESCO công nhận năm 2005</h2><p>Không gian văn hóa gồng cồng chiêng Tây Nguyên là di sản văn hóa phi vật thể đại diện của nhân loại. Gồm các tỉnh: Đắk Lắk, Đắk Nông, Gia Lai, Kon Tum, Lâm Đồng.</p><h2>Công cụ nhạc</h2><ul><li><strong>Cồng (Cong):</strong> Làm từ hợp kim đồng, hình tròn, mặt phẳng. Có cồng mẹ (to, âm trầm), cồng con (nhỏ, âm cao).</li><li><strong>Chiêng (Ching):</strong> Hình nón cụt, có núm giữa. Có chiêng to, chiêng nhỏ. Bộ chiêng thường 3, 6, 9, 12 cái.</li></ul><h2>Ý nghĩa văn hóa</h2><p>Gồng chiêng hiện diện trong mọi lễ hội: lễ cúng nhà mới, lễ cưới, lễ tốt nghiệp, lễ cầu mưa, lễ tạ ơn... Âm thanh gồng chiêng kết nối con người với thần linh, tổ tiên, thiên nhiên.</p><h2>Nơi trải nghiệm tại Đắk Lắk</h2><ul><li>Bản Ako Dhông (huyện Lắk): Biểu diễn định kỳ hàng ngày</li><li>Trung tâm Du lịch sinh thái Yok Don: Tour văn hóa kết hợp ngắm voi</li><li>Nhà văn hóa huyện Lắk, Krông Ana: Các dịp lễ hội lớn</li><li>Lễ hội Cà phê Buôn Ma Thuột (2 năm/lần): Biểu diễn hàng nghìn nghệ nhân</li></ul>',
                'cover_image' => null,
                'author_id' => $author->id,
                'status' => 'published',
                'published_at' => now()->subDays(25),
            ],
            [
                'title' => 'Lịch trình 5 ngày khám phá Đắk Lắk toàn diện cho gia đình',
                'slug' => 'lich-trinh-5-ngay-kham-pha-dak-lak-toan-dien-cho-gia-dinh',
                'excerpt' => 'Lịch trình chi tiết 5 ngày 4 đêm phù hợp gia đình có con nhỏ: kết hợp thư giãn, khám phá thiên nhiên, trải nghiệm văn hóa, ẩm thực.',
                'content' => '<h2>Ngày 1: Buôn Ma Thuột - Ako Dhông</h2><p>Sáng: Đến, check-in resort/homestay. Trưa: Ăn đặc sản. Chiều: Ghé Bảo tàng Đắk Lắk, trung tâm Ako Dhông. Tối: BBQ, gồng chiêng.</p><h2>Ngày 2: Thác Dray Nur - Dray Sap - Hồ Ea Kao</h2><p>Sáng: Đi thác Dray Nur, Dray Sap. Ngắm thác, chụp ảnh. Trưa: Ăn ở thác. Chiều: Hồ Ea Kao, chèo thuyền, câu cá. Tối: Về Buôn Ma Thuột.</p><h2>Ngày 3: Hồ Lắk - Bản làng M\'Nông</h2><p>Sáng: Đi hồ Lắk, check-in homestay. Chèo kayak, câu cá. Trưa: Cơm lam, gà nướng. Chiều: Cưỡi voi, dạo bản làng Jun, học làm gốm. Tối: Rượu cần, chuyện epic.</p><h2>Ngày 4: Vườn quốc gia Yok Don</h2><p>Sáng sớm: Đi Yok Don. Tour ngắm voi, trekking nhẹ 5km. Trưa: Ăn tại vườn. Chiều: Homestay bản Krông Knô. Tối: Văn hóa Ede.</p><h2>Ngày 5: Mua sắm - Về</h2><p>Sáng: Chợ Buôn Ma Thuột mua bò khô, cà phê, rượu cần, gốm, thủ công mỹ nghệ. Trưa: Ăn trưa. Chiều: Đón xe về.</p><h2>Chi phí gia đình 4 người (2大人2 trẻ)</h2><ul><li>Lưu trú 4 đêm: ~3.000.000đ</li><li>Ăn uống: ~2.500.000đ</li><li>Vé tour & hoạt động: ~2.000.000đ</li><li>Di chuyển: ~1.500.000đ</li><li><strong>Tổng: ~9.000.000đ</strong></li></ul>',
                'cover_image' => null,
                'author_id' => $author->id,
                'status' => 'published',
                'published_at' => now()->subDays(30),
            ],
        ];

        foreach ($articles as $article) {
            Article::firstOrCreate(
                ['slug' => $article['slug']],
                $article
            );
        }
    }
}
