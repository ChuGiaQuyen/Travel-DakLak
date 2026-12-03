"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import {
  Form,
  Input,
  InputNumber,
  Select,
  Button,
  Card,
  Alert,
  message,
  Steps,
  DatePicker,
  Divider,
  Space,
} from "antd";
import { StarOutlined } from "@ant-design/icons";
import { PublicLayout } from "@/components/layout";
import { useAuth } from "@/components/providers/AuthProvider";
import { itineraryApi } from "@/lib/api/tourism";
import type { Itinerary } from "@/types/tourism";
import ItineraryResult, { type ItineraryMeta } from "./ItineraryResult";

// Keep in sync with backend validation (ItineraryController@generate / store).
const transportOptions = [
  { label: "Xe máy", value: "motorbike" },
  { label: "Ô tô riêng", value: "car" },
  { label: "Xe buýt/xe khách", value: "bus" },
  { label: "Xe đạp", value: "bicycle" },
];

const paceOptions = [
  { label: "Thư thả (2-3 điểm/ngày)", value: "relaxed" },
  { label: "Cân bằng (3-4 điểm/ngày)", value: "balanced" },
  { label: "Dày đặc (4-5 điểm/ngày)", value: "packed" },
];

const interestOptions = [
  { label: "Thiên nhiên", value: "nature" },
  { label: "Văn hóa/Lịch sử", value: "culture" },
  { label: "Ẩm thực", value: "food" },
  { label: "Cà phê", value: "coffee" },
  { label: "Nghỉ dưỡng", value: "relaxation" },
  { label: "Phiêu lưu/Trekking", value: "adventure" },
  { label: "Du lịch gia đình", value: "family" },
  { label: "Du lịch tiết kiệm", value: "budget" },
  { label: "Du lịch chậm", value: "slow_travel" },
];

const budgetParser = (value: string | number | undefined): number => {
  if (!value) return 0;
  const parsed = parseInt(String(value).replace(/[^\d]/g, ""), 10);
  return Number.isNaN(parsed) ? 0 : parsed;
};

const toDateString = (value: unknown): string | undefined => {
  if (!value) return undefined;
  if (dayjs.isDayjs(value)) return value.format("YYYY-MM-DD");
  const parsed = dayjs(String(value));
  return parsed.isValid() ? parsed.format("YYYY-MM-DD") : undefined;
};

const splitList = (value: unknown): string[] =>
  String(value ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

const stepFields: string[][] = [
  ["origin", "start_date", "end_date", "people_count", "budget"],
  ["transport", "pace", "interests"],
  ["required_destinations", "excluded_destinations", "special_requirements"],
];

export default function ItineraryPlannerPage() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [meta, setMeta] = useState<ItineraryMeta | undefined>(undefined);

  const steps = [
    { title: "Thông tin cơ bản", description: "Ngày, số người, ngân sách" },
    { title: "Sở thích & Phương tiện", description: "Điều kiện du lịch" },
    { title: "Yêu cầu đặc biệt", description: "Địa điểm bắt buộc, loại trừ" },
  ];

  const handleNext = async () => {
    try {
      await form.validateFields(stepFields[currentStep]);
      setCurrentStep((step) => Math.min(step + 1, steps.length - 1));
    } catch {
      // Validation messages are shown inline by Ant Design.
    }
  };

  const handlePrev = () => setCurrentStep((step) => Math.max(step - 1, 0));

  const handleGenerate = async () => {
    if (!isAuthenticated) {
      message.warning("Vui lòng đăng nhập để tạo lịch trình");
      router.push("/login?callbackUrl=/itinerary-planner");
      return;
    }

    try {
      await form.validateFields();
    } catch {
      return;
    }

    const values = form.getFieldsValue(true);
    const startDate = toDateString(values.start_date);
    const endDate = toDateString(values.end_date);
    if (!startDate || !endDate) {
      message.error("Vui lòng chọn ngày bắt đầu và ngày kết thúc hợp lệ.");
      return;
    }

    setLoading(true);
    try {
      const response = await itineraryApi.generate({
        origin: values.origin,
        start_date: startDate,
        end_date: endDate,
        people_count: values.people_count,
        budget: values.budget ?? null,
        transport: values.transport,
        preferences: {
          pace: values.pace,
          interests: values.interests ?? [],
          required_destinations: splitList(values.required_destinations),
          excluded_destinations: splitList(values.excluded_destinations),
          special_requirements: values.special_requirements,
        },
      });
      const data = response.data?.data as Itinerary | undefined;
      if (!data) {
        throw new Error("Empty response");
      }
      setItinerary(data);
      setMeta((response.data as { meta?: ItineraryMeta } | undefined)?.meta);
      message.success("Tạo lịch trình thành công!");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      message.error("Tạo lịch trình thất bại. Vui lòng kiểm tra lại thông tin và thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setItinerary(null);
    setMeta(undefined);
    setCurrentStep(0);
    form.resetFields();
  };

  if (!isAuthenticated) {
    return (
      <PublicLayout>
        <div className="container py-12 max-w-3xl">
          <Alert
            message="Yêu cầu đăng nhập"
            description="Vui lòng đăng nhập để sử dụng tính năng tạo lịch trình AI. Bạn sẽ được chuyển hướng về trang này sau khi đăng nhập."
            type="info"
            showIcon
            action={
              <Button type="primary" onClick={() => router.push("/login?callbackUrl=/itinerary-planner")}>
                Đăng nhập ngay
              </Button>
            }
          />
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="container py-8 max-w-3xl">
        <header className="mb-8">
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Tạo lịch trình bằng AI</h1>
          <p className="text-[var(--color-text-secondary)] mt-1">Để AI lên kế hoạch chuyến đi Đắk Lắk hoàn hảo cho bạn</p>
        </header>

        {itinerary ? (
          <ItineraryResult itinerary={itinerary} meta={meta} onReset={handleReset} />
        ) : (
          <>
            <Steps current={currentStep} size="small" items={steps} />

            <Form form={form} layout="vertical" className="mt-8" preserve>
              {currentStep === 0 && (
                <Card variant="outlined" title="Thông tin chuyến đi">
                  <Form.Item
                    name="origin"
                    label="Điểm xuất phát"
                    rules={[{ required: true, message: "Vui lòng nhập điểm xuất phát" }]}
                  >
                    <Input placeholder="Ví dụ: Buôn Ma Thuột, TP.HCM, Hà Nội" />
                  </Form.Item>

                  <Divider>Ngày tháng</Divider>
                  <Space direction="vertical" style={{ width: "100%" }} size="middle">
                    <Form.Item
                      name="start_date"
                      label="Ngày bắt đầu"
                      rules={[{ required: true, message: "Vui lòng chọn ngày bắt đầu" }]}
                    >
                      <DatePicker format="YYYY-MM-DD" placeholder="Chọn ngày" style={{ width: "100%" }} />
                    </Form.Item>
                    <Form.Item
                      name="end_date"
                      label="Ngày kết thúc"
                      rules={[{ required: true, message: "Vui lòng chọn ngày kết thúc" }]}
                    >
                      <DatePicker format="YYYY-MM-DD" placeholder="Chọn ngày" style={{ width: "100%" }} />
                    </Form.Item>
                  </Space>

                  <Divider>Số người &amp; Ngân sách</Divider>
                  <Space direction="vertical" style={{ width: "100%" }} size="middle">
                    <Form.Item
                      name="people_count"
                      label="Số người"
                      rules={[{ required: true, message: "Vui lòng nhập số người" }]}
                    >
                      <InputNumber min={1} max={20} defaultValue={2} placeholder="Số người" style={{ width: "100%" }} />
                    </Form.Item>
                    <Form.Item
                      name="budget"
                      label="Ngân sách tổng (VNĐ)"
                      rules={[{ required: true, message: "Vui lòng nhập ngân sách" }]}
                    >
                      <InputNumber<number>
                        min={100000}
                        max={1000000000}
                        defaultValue={5000000}
                        placeholder="Ví dụ: 5000000"
                        style={{ width: "100%" }}
                        formatter={(value) => (value ? `${value.toLocaleString("vi-VN")} VNĐ` : "")}
                        parser={budgetParser}
                      />
                    </Form.Item>
                  </Space>
                </Card>
              )}

              {currentStep === 1 && (
                <>
                  <Card variant="outlined" title="Phương tiện & Nhịp độ">
                    <Form.Item
                      name="transport"
                      label="Phương tiện di chuyển"
                      rules={[{ required: true, message: "Vui lòng chọn phương tiện" }]}
                    >
                      <Select options={transportOptions} placeholder="Chọn phương tiện" showSearch />
                    </Form.Item>
                    <Form.Item
                      name="pace"
                      label="Tốc độ du lịch"
                      rules={[{ required: true, message: "Vui lòng chọn tốc độ" }]}
                    >
                      <Select options={paceOptions} placeholder="Chọn tốc độ" />
                    </Form.Item>
                  </Card>

                  <Card variant="outlined" title="Sở thích" className="mt-6">
                    <Form.Item
                      name="interests"
                      label="Sở thích du lịch"
                      rules={[{ required: true, message: "Vui lòng chọn ít nhất một sở thích" }]}
                    >
                      <Select
                        mode="multiple"
                        options={interestOptions}
                        placeholder="Chọn sở thích (có thể chọn nhiều)"
                        maxTagCount={3}
                        maxTagPlaceholder={`còn {n} sở thích khác`}
                      />
                    </Form.Item>
                  </Card>
                </>
              )}

              {currentStep === 2 && (
                <>
                  <Card variant="outlined" title="Yêu cầu đặc biệt (tùy chọn)">
                    <Form.Item name="required_destinations" label="Địa điểm bắt buộc muốn đến">
                      <Input.TextArea rows={2} placeholder="Nhập tên địa điểm, cách nhau bằng dấu phẩy (Ví dụ: Hồ Lắk, Thác Dray Nur)" />
                    </Form.Item>
                    <Form.Item name="excluded_destinations" label="Địa điểm muốn tránh">
                      <Input.TextArea rows={2} placeholder="Nhập tên địa điểm, cách nhau bằng dấu phẩy" />
                    </Form.Item>
                    <Form.Item name="special_requirements" label="Yêu cầu khác">
                      <Input.TextArea rows={3} placeholder="Ví dụ: Có người già/bé nhỏ, cần địa điểm không quá xa trung tâm, ưu tiên chỗ ăn ngon..." />
                    </Form.Item>
                  </Card>

                  <Alert
                    className="mt-6"
                    message="Mẹo"
                    description="Càng cung cấp chi tiết, lịch trình càng phù hợp. AI chỉ sử dụng dữ liệu điểm đến có thật trong hệ thống; chi phí chưa xác minh sẽ được ghi chú rõ."
                    type="info"
                    showIcon
                  />
                </>
              )}
            </Form>

            <div className="mt-8 flex justify-between">
              {currentStep > 0 ? <Button onClick={handlePrev}>Quay lại</Button> : <span />}
              {currentStep < steps.length - 1 ? (
                <Button type="primary" onClick={handleNext} loading={loading}>
                  Tiếp theo
                </Button>
              ) : (
                <Button type="primary" onClick={handleGenerate} loading={loading} icon={<StarOutlined />}>
                  Tạo lịch trình
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </PublicLayout>
  );
}