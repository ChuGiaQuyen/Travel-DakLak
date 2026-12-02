<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class AIController extends Controller
{
    public function chat(Request $request)
    {
        $request->validate([
            'message' => 'required|string|max:2000',
            'session_id' => 'nullable|exists:chat_sessions,id',
            'context' => 'nullable|array',
        ]);

        $message = $request->message;
        $sessionId = $request->session_id;
        $context = $request->context ?? [];

        // Mock AI response - in production, this would call the AI service
        $response = $this->generateMockResponse($message, $context);

        // If session_id provided, save messages
        if ($sessionId) {
            // This would save to database in real implementation
        }

        return response()->json([
            'data' => [
                'response' => $response,
                'session_id' => $sessionId,
            ],
            'message' => 'Success',
        ]);
    }

    public function generateItinerary(Request $request)
    {
        $request->validate([
            'origin' => 'nullable|string|max:255',
            'start_date' => 'required|date|after_or_equal:today',
            'end_date' => 'required|date|after_or_equal:start_date',
            'people_count' => 'required|integer|min:1|max:20',
            'budget' => 'nullable|integer|min:0',
            'transport' => 'nullable|string|in:motorbike,car,bus,bicycle',
            'preferences' => 'nullable|array',
            'preferences.interests' => 'nullable|array',
            'preferences.budget_range' => 'nullable|in:low,medium,high',
            'preferences.travel_pace' => 'nullable|in:relaxed,balanced,packed',
            'preferences.preferred_transport' => 'nullable|in:motorbike,car,bus,bicycle',
            'must_visit_destinations' => 'nullable|array',
            'excluded_destinations' => 'nullable|array',
        ]);

        // Mock itinerary generation - in production, this would call the AI service
        $itinerary = $this->generateMockItinerary($request->all());

        return response()->json([
            'data' => $itinerary,
            'message' => 'Success',
        ]);
    }

    private function generateMockResponse(string $message, array $context): string
    {
        $lowerMessage = strtolower($message);

        // Simple keyword-based responses for demo
        if (str_contains($lowerMessage, 'hồ lắk') || str_contains($lowerMessage, 'ho lak')) {
            return "Hồ Lắk là hồ nước ngọt tự nhiên lớn nhất tại Đắk Lắk, nằm ở huyện Lắk. Đây là điểm đến lý tưởng để khám phá văn hóa M'Nông, chèo thuyền kayak, và ngắm hoàng hôn đẹp. Hồ có diện tích khoảng 600ha, được hình thành từ dung nham núi lửa.";
        }

        if (str_contains($lowerMessage, 'thác dray') || str_contains($lowerMessage, 'dray nur') || str_contains($lowerMessage, 'dray sap')) {
            return 'Thác Dray Nur và Dray Sáp là hai thác nước tuyệt đẹp tại huyện Krông Ana, cách Buôn Ma Thuột khoảng 25km. Dray Nur có độ cao khoảng 20m, Dray Sáp cao hơn. Nước chảy quanh năm, quanh năm xanh mát. Điểm check-in rất hot cho du khách.';
        }

        if (str_contains($lowerMessage, 'yok đôn') || str_contains($lowerMessage, 'vườn quốc gia')) {
            return "Vườn quốc gia Yok Đôn là vườn quốc gia lớn nhất Việt Nam, nằm ở huyện Ea Súp, Buôn Đôn. Nơi đây bảo tồn hệ sinh thái rừng khô đặc trưng, có voi, trâu rừng, và nhiều loài chim quý hiếm. Du khách có thể trekking, ngắm chim, và tìm hiểu văn hóa người Êđê, M'Nông.";
        }

        if (str_contains($lowerMessage, 'cà phê') || str_contains($lowerMessage, 'ca phe') || str_contains($lowerMessage, 'coffee')) {
            return "Đắk Lắk được mệnh danh là 'Thủ đô cà phê Việt Nam'. Bạn có thể tham quan Bảo tàng Thế giới Cà phê tại Buôn Ma Thuột, ghé các vườn cà phê tại Krông Ana, Krông Búk, Buôn Hồ. Cà phê Robusta tại đây chất lượng cao, hương vị đậm đà đặc trưng.";
        }

        if (str_contains($lowerMessage, 'buôn ma thuột') || str_contains($lowerMessage, 'buon ma thuot')) {
            return 'Buôn Ma Thuột là thành phố tỉnh lỵ của Đắk Lắk, trung tâm kinh tế - văn hóa. Các điểm tham quan: Bảo tàng Đắk Lắk, Bảo tàng Thế giới Cà phê, Chùa Phật Tự, Hồ Ea Nuôl, Trung tâm thương mại Big C, chợ Buôn Ma Thuột đêm.';
        }

        if (str_contains($lowerMessage, 'ẩm thực') || str_contains($lowerMessage, 'an gi') || str_contains($lowerMessage, 'mon ngon')) {
            return 'Ẩm thực Đắk Lắk đặc sắc: Gà nướng lá chanh, bò khô, cháo lươn, nem nướng cuốn bánh tráng, cơm lam, rượu cần, cà phê phin, trà atiso. Các nhà hàng nổi tiếng: Nhà hàng Tùng Lâm, Quán 103, Nhà hàng Hương Sen, Quán Cây Tre.';
        }

        if (str_contains($lowerMessage, 'lịch trình') || str_contains($lowerMessage, 'itinerary') || str_contains($lowerMessage, 'ke hoach')) {
            return "Để tạo lịch trình chi tiết, bạn có thể sử dụng tính năng 'Lập lịch trình AI' trên website. Chỉ cần nhập: điểm xuất phát, ngày đi, số người, ngân sách, phương tiện, sở thích - AI sẽ tạo lịch trình tối ưu cho bạn.";
        }

        // Default response
        return 'Xin chào! Tôi là trợ lý AI của Đắk Lắk Travel. Tôi có thể giúp bạn: giới thiệu điểm đến (Hồ Lắk, Thác Dray Nur, Vườn quốc gia Yok Đôn...), tư vấn ẩm thực, văn hóa, cà phê, hoặc tạo lịch trình du lịch cá nhân hóa. Bạn muốn biết gì về Đắk Lắk hôm nay?';
    }

    private function generateMockItinerary(array $input): array
    {
        $startDate = $input['start_date'];
        $endDate = $input['end_date'];
        $days = (new \DateTime($startDate))->diff(new \DateTime($endDate))->days + 1;
        $budget = $input['budget'] ?? 5000000;
        $people = $input['people_count'] ?? 2;

        $dailyBudget = $budget / $days / $people;

        $itinerary = [
            'summary' => [
                'title' => "Chuyến đi Đắk Lắk {$days} ngày ".($days - 1).' đêm',
                'origin' => $input['origin'] ?? 'Tự di chuyển',
                'start_date' => $startDate,
                'end_date' => $endDate,
                'total_days' => $days,
                'people_count' => $people,
                'transport' => $input['transport'] ?? 'motorbike',
                'total_budget' => $budget,
            ],
            'budget_breakdown' => [
                'transport' => (int) ($budget * 0.3),
                'food' => (int) ($budget * 0.35),
                'tickets' => (int) ($budget * 0.15),
                'accommodation' => (int) ($budget * 0.15),
                'others' => (int) ($budget * 0.05),
            ],
            'days' => [],
            'warnings' => [
                'Chi phí là ước tính dựa trên mức giá trung bình, có thể thay đổi theo mùa vụ và thời điểm.',
                'Không bao gồm chi phí mua sắm cá nhân và phí dịch vụ ngoài kế hoạch.',
            ],
            'data_sources' => [
                'destinations' => 'Dữ liệu từ hệ thống Đắk Lắk Travel (cần xác minh thêm)',
                'pricing' => 'Ước tính dựa trên mức giá tham khảo năm 2024',
            ],
        ];

        $sampleDestinations = [
            ['name' => 'Hồ Lắk', 'category' => 'Thiên nhiên', 'visit_duration' => 180, 'cost' => 50000],
            ['name' => 'Thác Dray Nur', 'category' => 'Thiên nhiên', 'visit_duration' => 120, 'cost' => 30000],
            ['name' => 'Vườn quốc gia Yok Đôn', 'category' => 'Thiên nhiên', 'visit_duration' => 240, 'cost' => 100000],
            ['name' => 'Bảo tàng Thế giới Cà phê', 'category' => 'Văn hóa', 'visit_duration' => 90, 'cost' => 50000],
            ['name' => 'Buôn Đôn', 'category' => 'Văn hóa', 'visit_duration' => 120, 'cost' => 0],
        ];

        for ($i = 1; $i <= $days; $i++) {
            $date = (new \DateTime($startDate))->modify('+'.($i - 1).' days')->format('Y-m-d');
            $dayItems = [];

            $destCount = min(3, count($sampleDestinations));
            $selected = array_slice($sampleDestinations, ($i - 1) * 2 % count($sampleDestinations), $destCount);

            foreach ($selected as $index => $dest) {
                $dayItems[] = [
                    'title' => $dest['name'],
                    'description' => "Tham quan {$dest['name']} - {$dest['category']}",
                    'start_time' => $index === 0 ? '08:00' : ($index === 1 ? '11:30' : '15:00'),
                    'end_time' => $index === 0 ? '10:30' : ($index === 1 ? '13:30' : '17:00'),
                    'estimated_cost' => $dest['cost'] * $people,
                    'cost_type' => 'estimated',
                    'destination_name' => $dest['name'],
                    'travel_distance' => $index === 0 ? 0 : rand(10, 50) * 1000,
                    'travel_duration_minutes' => $index === 0 ? 0 : rand(15, 45),
                ];
            }

            $itinerary['days'][] = [
                'day_number' => $i,
                'date' => $date,
                'items' => $dayItems,
                'notes' => $i === 1 ? 'Khởi hành sớm để tận hưởng trọn vẹn ngày đầu tiên' : ($i === $days ? 'Ngày cuối cùng, mua quà lưu niệm trước khi về' : ''),
            ];
        }

        return $itinerary;
    }
}
