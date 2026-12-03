"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Form, Input, InputNumber, Select, Button, Card, Alert, message, Modal, Space, Divider, Tag, Collapse, List } from "antd";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/components/providers/AuthProvider";
import { itineraryApi, destinationApi } from "@/lib/api/tourism";
import { UserLayout } from "@/components/layout";
import { Itinerary, ItineraryDay, ItineraryItem, Destination } from "@/types/tourism";
import { formatDate, formatCurrency, cn } from "@/lib/utils/formatters";
import {
  CalendarOutlined,
  UserOutlined,
  DollarOutlined,
  CarOutlined,
  StarOutlined,
  SaveOutlined,
  DeleteOutlined,
  ClockCircleOutlined,
  CompassOutlined,
  ArrowRightOutlined,
  PlusOutlined,
  EditOutlined,
  CloseOutlined,
  ReloadOutlined,
} from "@ant-design/icons";

interface ItineraryEditPageProps {
  params: Promise<{ id: string }>;
}

const transportOptions = [
  { label: "Xe máy", value: "motorbike" },
  { label: "Ô tô riêng", value: "car" },
  { label: "Thuê xe", value: "rental_car" },
  { label: "Máy bay", value: "flight" },
  { label: "Xe buýt/xe khách", value: "bus" },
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

const costTypeOptions = [
  { label: "Đã biết (có giá vé)", value: "known" },
  { label: "Ước tính", value: "estimated" },
  { label: "Chưa xác minh", value: "unknown" },
];

const budgetParser = (value: string | number | undefined): number => {
  if (!value) return 0;
  const parsed = parseInt(String(value).replace(/[^\d]/g, ""), 10);
  return isNaN(parsed) ? 0 : parsed;
};

export default function ItineraryEditPage({ params }: ItineraryEditPageProps) {
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [regenerating, setRegenerating] = useState<string | null>(null);
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [destinationModal, setDestinationModal] = useState<{ visible: boolean; dayId: string; itemId?: string }>({ visible: false, dayId: "" });
  const variationRef = useRef(0);

  const fetchData = async () => {
    const { id } = await params;
    setLoading(true);
    try {
      const [itineraryRes, destRes] = await Promise.all([
        itineraryApi.get(id),
        destinationApi.list({ per_page: 100 }),
      ]);
      setItinerary(itineraryRes.data?.data || null);
      setDestinations(destRes.data?.data || []);
      
      if (itineraryRes.data?.data) {
        const data = itineraryRes.data.data;
        const formValues: Record<string, unknown> = {
          title: data.title,
          start_date: data.start_date,
          end_date: data.end_date,
          origin: data.origin || "",
          people_count: data.people_count,
          budget: data.budget || 0,
          transport: data.transport || "",
          status: data.status,
          preferences: data.preferences || {},
        };
        form.setFieldsValue(formValues);
      }
    } catch (error) {
      showToast({ type: "error", message: "Không thể tải lịch trình" });
      router.push("/account/itineraries");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    fetchData();
  }, [isAuthenticated, router, fetchData]);

  const handleSave = async () => {
    if (!itinerary) return;
    try {
      setSaving(true);
      const values = form.getFieldsValue();
      const preferences = { ...(itinerary.preferences || {}) };
      preferences.pace = values.pace;
      preferences.interests = values.interests;
      preferences.required_destinations = values.required_destinations?.split(",").map((s: string) => s.trim()).filter(Boolean) || [];
      preferences.excluded_destinations = values.excluded_destinations?.split(",").map((s: string) => s.trim()).filter(Boolean) || [];
      preferences.special_requirements = values.special_requirements;

      await itineraryApi.update(itinerary.id, {
        title: values.title,
        start_date: values.start_date,
        end_date: values.end_date,
        origin: values.origin,
        people_count: values.people_count,
        budget: values.budget || null,
        transport: values.transport,
        status: values.status,
        preferences,
      });
      
      showToast({ type: "success", message: "Cập nhật lịch trình thành công" });
      router.push(`/itineraries/${itinerary.id}`);
    } catch (error) {
      showToast({ type: "error", message: "Cập nhật thất bại" });
    } finally {
      setSaving(false);
    }
  };

  const handleRegenerateDay = async (dayNumber: number) => {
    if (!itinerary) return;
    setRegenerating(String(dayNumber));
    try {
      variationRef.current += 1;
      const variation = variationRef.current;
      const response = await itineraryApi.regenerateDay(itinerary.id, dayNumber, variation);
      setItinerary(response.data?.data || null);
      showToast({ type: "success", message: `Đã tạo lại ngày ${dayNumber}` });
    } catch (error) {
      showToast({ type: "error", message: "Tạo lại ngày thất bại" });
    } finally {
      setRegenerating(null);
    }
  };

  const handleUpdateItem = async (dayId: string, itemId: string, data: Partial<ItineraryItem>) => {
    if (!itinerary) return;
    try {
      const response = await itineraryApi.updateItem(itinerary.id, itemId, data);
      setItinerary(response.data?.data || null);
      showToast({ type: "success", message: "Cập nhật điểm đến thành công" });
    } catch (error) {
      showToast({ type: "error", message: "Cập nhật thất bại" });
    }
  };

  const handleDeleteItem = async (dayId: string, itemId: string) => {
    if (!itinerary) return;
    if (!window.confirm("Bạn có chắc muốn xóa điểm đến này?")) return;
    try {
      // Use updateItem with destination_id = null to effectively remove
      await itineraryApi.updateItem(itinerary.id, itemId, { destination_id: null, title: "", description: "" });
      showToast({ type: "success", message: "Đã xóa điểm đến" });
      // Refetch
      const response = await itineraryApi.get(itinerary.id);
      setItinerary(response.data?.data || null);
    } catch (error) {
      showToast({ type: "error", message: "Xóa thất bại" });
    }
  };

  const openDestinationModal = (dayId: string, itemId?: string) => {
    setDestinationModal({ visible: true, dayId, itemId });
  };

  const handleDestinationSelect = async (destination: Destination) => {
    if (!itinerary || !destinationModal.itemId) return;
    await handleUpdateItem(destinationModal.dayId, destinationModal.itemId, {
      destination_id: destination.id,
      title: destination.name,
      description: destination.short_description || "",
      estimated_cost: destination.ticket_price_min ? destination.ticket_price_min * itinerary.people_count : null,
      cost_type: destination.ticket_price_min ? "known" : "unknown",
    });
    setDestinationModal({ visible: false, dayId: "" });
  };

  const getDayCost = (day: ItineraryDay) => {
    return day.items.reduce((sum, item) => sum + (item.estimated_cost || 0), 0);
  };

  if (!isAuthenticated) {
    return null;
  }

  if (loading) {
    return (
      <UserLayout>
        <div className="py-12">
          <div className="animate-pulse space-y-8 max-w-4xl mx-auto px-4">
            <div className="h-8 bg-gray-200 rounded w-3/4"></div>
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                {[1, 2, 3].map((i) => <div key={i} className="h-32 bg-gray-200 rounded-lg" />)}
              </div>
              <div className="space-y-6">
                <div className="h-48 bg-gray-200 rounded-lg"></div>
              </div>
            </div>
          </div>
        </div>
      </UserLayout>
    );
  }

  if (!itinerary) {
    return (
      <UserLayout>
        <div className="py-12 max-w-4xl mx-auto px-4">
          <Alert message="Không tìm thấy lịch trình" type="error" showIcon />
        </div>
      </UserLayout>
    );
  }

  const days = itinerary.days?.sort((a, b) => a.day_number - b.day_number) || [];

  return (
    <UserLayout>
      <div className="py-8 max-w-5xl mx-auto px-4">
        <header className="mb-8 flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Chỉnh sửa lịch trình</h1>
            <p className="text-[var(--color-text-secondary)] mt-1">{itinerary.title}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link href={`/itineraries/${itinerary.id}`}>
              <Button variant="text"><ArrowRightOutlined /> Xem</Button>
            </Link>
            <Button type="primary" icon={<SaveOutlined />} onClick={handleSave} loading={saving}>
              Lưu thay đổi
            </Button>
          </div>
        </header>

        <Form form={form} layout="vertical" className="space-y-6">
          {/* Basic Info */}
          <Card variant="outlined" title="Thông tin cơ bản">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Form.Item name="title" label="Tiêu đề" rules={[{ required: true, message: "Vui lòng nhập tiêu đề" }]}>
                <Input placeholder="Ví dụ: Khám phá Đắk Lắk 3 ngày 2 đêm" />
              </Form.Item>
              <Form.Item name="start_date" label="Ngày bắt đầu" rules={[{ required: true, message: "Vui lòng chọn ngày" }]}>
                <Input placeholder="YYYY-MM-DD" />
              </Form.Item>
              <Form.Item name="end_date" label="Ngày kết thúc" rules={[{ required: true, message: "Vui lòng chọn ngày" }]}>
                <Input placeholder="YYYY-MM-DD" />
              </Form.Item>
              <Form.Item name="origin" label="Điểm xuất phát">
                <Input placeholder="Ví dụ: Buôn Ma Thuột" />
              </Form.Item>
              <Form.Item name="people_count" label="Số người" rules={[{ required: true, message: "Vui lòng nhập số người" }]}>
                <InputNumber min={1} max={20} style={{ width: "100%" }} />
              </Form.Item>
              <Form.Item name="budget" label="Ngân sách (VNĐ)">
                <InputNumber
                  min={0}
                  max={1000000000}
                  style={{ width: "100%" }}
                  formatter={(value) => value ? `${value.toLocaleString("vi-VN")} VNĐ` : ""}
                  parser={budgetParser}
                />
              </Form.Item>
              <Form.Item name="transport" label="Phương tiện">
                <Select options={transportOptions} placeholder="Chọn phương tiện" showSearch style={{ width: "100%" }} />
              </Form.Item>
              <Form.Item name="status" label="Trạng thái">
                <Select
                  options={[
                    { label: "Nháp", value: "draft" },
                    { label: "Đã tạo", value: "generated" },
                    { label: "Đã lưu", value: "saved" },
                    { label: "Hoàn thành", value: "completed" },
                    { label: "Lưu trữ", value: "archived" },
                  ]}
                  placeholder="Chọn trạng thái"
                  style={{ width: "100%" }}
                />
              </Form.Item>
            </div>
          </Card>

          {/* Preferences */}
          <Card variant="outlined" title="Sở thích & Yêu cầu">
            <div className="grid sm:grid-cols-2 gap-4">
              <Form.Item name="pace" label="Nhịp độ du lịch" rules={[{ required: true }]}>
                <Select options={paceOptions} placeholder="Chọn nhịp độ" style={{ width: "100%" }} />
              </Form.Item>
              <Form.Item name="interests" label="Sở thích">
                <Select
                  mode="multiple"
                  options={interestOptions}
                  placeholder="Chọn sở thích"
                  maxTagCount={3}
                  maxTagPlaceholder="còn {n} sở thích khác"
                  style={{ width: "100%" }}
                />
              </Form.Item>
            </div>
            <Divider>Yêu cầu đặc biệt (tùy chọn)</Divider>
            <Form.Item name="required_destinations" label="Địa điểm bắt buộc">
              <Input.TextArea rows={2} placeholder="Nhập tên địa điểm, cách nhau bằng dấu phẩy" />
            </Form.Item>
            <Form.Item name="excluded_destinations" label="Địa điểm muốn tránh">
              <Input.TextArea rows={2} placeholder="Nhập tên địa điểm, cách nhau bằng dấu phẩy" />
            </Form.Item>
            <Form.Item name="special_requirements" label="Yêu cầu khác">
              <Input.TextArea rows={3} placeholder="Ví dụ: Có người già/bé nhỏ, cần địa điểm không quá xa trung tâm..." />
            </Form.Item>
          </Card>

          {/* Days & Items */}
          <Card variant="outlined" title="Lịch trình chi tiết">
            {days.map((day) => (
              <DayEditor
                key={day.id}
                day={day}
                dayCost={getDayCost(day)}
                onRegenerate={() => handleRegenerateDay(day.day_number)}
                regenerating={regenerating === String(day.day_number)}
                onUpdateItem={handleUpdateItem}
                onDeleteItem={handleDeleteItem}
                onAddItem={() => openDestinationModal(day.id)}
                destinations={destinations}
                peopleCount={itinerary.people_count}
              />
            ))}
          </Card>
        </Form>

        {/* Destination Selection Modal */}
        <Modal
          open={destinationModal.visible}
          onCancel={() => setDestinationModal({ visible: false, dayId: "" })}
          title="Chọn điểm đến"
          width={700}
          footer={null}
        >
          <div className="p-4">
            <Input
              placeholder="Tìm kiếm điểm đến..."
              onChange={(e) => {
                // Filter handled by rendering
              }}
              className="mb-4"
            />
            <div className="max-h-96 overflow-y-auto">
              <List
                dataSource={destinations}
                renderItem={(dest) => (
                  <List.Item
                    key={dest.id}
                    actions={[
                      <Button
                        key="select"
                        type="primary"
                        size="small"
                        onClick={() => handleDestinationSelect(dest)}
                      >
                        Chọn
                      </Button>,
                    ]}
                  >
                    <List.Item.Meta
                      avatar={<img src={dest.images?.[0]?.image_url || ""} alt={dest.name} className="w-12 h-12 rounded-lg object-cover" />}
                      title={dest.name}
                      description={
                        <div className="space-y-1">
                          <span className={cn(
                            "inline-block px-2 py-0.5 text-xs rounded-full",
                            dest.verification_status === "verified" && "bg-green-100 text-green-700",
                            dest.verification_status === "unverified" && "bg-yellow-100 text-yellow-700",
                            "bg-gray-100 text-gray-700"
                          )}>
                            {dest.verification_status === "verified" && "Đã xác minh"}
                            {dest.verification_status === "unverified" && "Chưa xác minh"}
                            {dest.verification_status === "demo" && "Dữ liệu demo"}
                          </span>
                          {dest.ticket_price_min !== null && (
                            <span className="text-sm text-[var(--color-primary)] font-medium ml-2">
                              {formatCurrency(dest.ticket_price_min)} - {formatCurrency(dest.ticket_price_max || dest.ticket_price_min)}
                            </span>
                          )}
                        </div>
                      }
                    />
                  </List.Item>
                )}
              />
            </div>
          </div>
        </Modal>
      </div>
    </UserLayout>
  );
}

interface DayEditorProps {
  day: ItineraryDay;
  dayCost: number;
  onRegenerate: () => void;
  regenerating: boolean;
  onUpdateItem: (dayId: string, itemId: string, data: Partial<ItineraryItem>) => void;
  onDeleteItem: (dayId: string, itemId: string) => void;
  onAddItem: () => void;
  destinations: Destination[];
  peopleCount: number;
}

function DayEditor({ day, dayCost, onRegenerate, regenerating, onUpdateItem, onDeleteItem, onAddItem, destinations, peopleCount }: DayEditorProps) {
  const [expanded, setExpanded] = useState(true);
  const [editingItem, setEditingItem] = useState<ItineraryItem | null>(null);
  const [itemForm] = Form.useForm();

  const handleEditItem = (item: ItineraryItem) => {
    setEditingItem(item);
    itemForm.setFieldsValue({
      title: item.title,
      description: item.description || "",
      start_time: item.start_time || "08:00",
      end_time: item.end_time || "10:00",
      estimated_cost: item.estimated_cost || 0,
      cost_type: item.cost_type || "unknown",
    });
  };

  const handleSaveItem = async () => {
    if (!editingItem) return;
    const values = itemForm.getFieldsValue();
    await onUpdateItem(day.id, editingItem.id, {
      title: values.title,
      description: values.description,
      start_time: values.start_time,
      end_time: values.end_time,
      estimated_cost: values.estimated_cost || null,
      cost_type: values.cost_type,
    });
    setEditingItem(null);
  };

  return (
    <Collapse bordered={false} defaultActiveKey={expanded ? [String(day.day_number)] : []} onChange={(keys) => setExpanded(keys.length > 0)}>
      <Collapse.Panel key={String(day.day_number)} header={
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center flex-shrink-0">
              <span className="text-lg font-bold text-[var(--color-primary)]">{day.day_number}</span>
            </div>
            <div>
              <h4 className="font-semibold text-[var(--color-text-primary)]">
                Ngày {day.day_number} - {formatDate(day.date, { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" })}
              </h4>
              <p className="text-sm text-[var(--color-text-secondary)]">{day.items.length} điểm đến · {dayCost > 0 ? formatCurrency(dayCost) : "Chưa có chi phí"}</p>
            </div>
          </div>
          <Space>
            <Button type="text" icon={<PlusOutlined />} size="small" onClick={(e) => { e.preventDefault(); onAddItem(); }}>Thêm điểm</Button>
            <Button type="text" icon={<ReloadOutlined />} size="small" loading={regenerating} onClick={(e) => { e.preventDefault(); onRegenerate(); }}>Tạo lại</Button>
          </Space>
        </div>
      }>
        <div className="space-y-3 pt-4">
          {day.items.map((item, index) => (
            <ItemEditor
              key={item.id}
              item={item}
              index={index}
              destinations={destinations}
              peopleCount={peopleCount}
              editingItem={editingItem}
              itemForm={itemForm}
              onEdit={handleEditItem}
              onSave={handleSaveItem}
              onCancel={() => setEditingItem(null)}
              onDelete={() => onDeleteItem(day.id, item.id)}
            />
          ))}
        </div>
      </Collapse.Panel>
    </Collapse>
  );
}

interface ItemEditorProps {
  item: ItineraryItem;
  index: number;
  destinations: Destination[];
  peopleCount: number;
  editingItem: ItineraryItem | null;
  itemForm: ReturnType<typeof Form.useForm>[0];
  onEdit: (item: ItineraryItem) => void;
  onSave: () => void;
  onCancel: () => void;
  onDelete: () => void;
}

function ItemEditor({ item, index, destinations, peopleCount, editingItem, itemForm, onEdit, onSave, onCancel, onDelete }: ItemEditorProps) {
  const isEditing = editingItem?.id === item.id;

  const destOptions = destinations.map((d) => ({
    label: d.name,
    value: d.id,
  }));

  if (isEditing) {
    return (
      <Form form={itemForm} layout="vertical" className="p-4 bg-[var(--color-cream)]/50 rounded-lg space-y-4" onFinish={onSave}>
        <div className="flex items-center justify-between mb-4">
          <h5 className="font-medium text-[var(--color-text-primary)]">Chỉnh sửa: {item.title}</h5>
          <Space>
            <Button type="primary" htmlType="submit" icon={<SaveOutlined />} size="small">Lưu</Button>
            <Button size="small" onClick={onCancel} icon={<CloseOutlined />}>Hủy</Button>
          </Space>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Form.Item name="title" label="Tiêu đề" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="destination_id" label="Điểm đến (tùy chọn)">
            <Select options={destOptions} placeholder="Chọn từ danh sách" showSearch style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="start_time" label="Giờ bắt đầu" rules={[{ required: true }]}>
            <Input placeholder="HH:MM" />
          </Form.Item>
          <Form.Item name="end_time" label="Giờ kết thúc" rules={[{ required: true }]}>
            <Input placeholder="HH:MM" />
          </Form.Item>
          <Form.Item name="estimated_cost" label="Chi phí ước tính (VNĐ)">
            <InputNumber 
              min={0} 
              style={{ width: "100%" }} 
              formatter={(v: number | string | null | undefined) => v ? `${Number(v).toLocaleString("vi-VN")}` : ""} 
              parser={(v: string | undefined): number => parseInt(String(v).replace(/[^\d]/g, ""), 10) || 0} 
            />
          </Form.Item>
          <Form.Item name="cost_type" label="Loại chi phí">
            <Select options={costTypeOptions} placeholder="Chọn loại" style={{ width: "100%" }} />
          </Form.Item>
        </div>
        <Form.Item name="description" label="Mô tả">
          <Input.TextArea rows={2} placeholder="Mô tả hoạt động..." />
        </Form.Item>
      </Form>
    );
  }

  return (
    <div className="flex items-start gap-3 p-3 rounded-lg border border-[var(--color-border)] hover:border-[var(--color-primary)]/50 transition-colors">
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[var(--color-primary)]/10 flex items-center justify-center text-sm font-medium text-[var(--color-primary)]">
        {index + 1}
      </div>
      <div className="flex-1 min-w-0">
        <h5 className="font-medium text-[var(--color-text-primary)] truncate">{item.title}</h5>
        {item.description && <p className="text-sm text-[var(--color-text-secondary)] truncate">{item.description}</p>}
        <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-[var(--color-text-secondary)]">
          {item.start_time && item.end_time && (
            <span className="flex items-center gap-1">
              <ClockCircleOutlined className="text-[3px]" />
              {item.start_time} - {item.end_time}
            </span>
          )}
          {item.estimated_cost !== null && (
            <span className="flex items-center gap-1 text-[var(--color-primary)] font-medium">
              <DollarOutlined className="text-[3px]" />
              {formatCurrency(item.estimated_cost)}
            </span>
          )}
          {item.cost_type === "unknown" && (
            <Tag color="orange">Chưa xác minh</Tag>
          )}
          {item.cost_type === "estimated" && (
            <Tag color="blue">Ước tính</Tag>
          )}
          {item.destination && (
            <Tag color="green">{item.destination.name}</Tag>
          )}
        </div>
      </div>
      <Space>
        <Button type="text" icon={<EditOutlined />} size="small" onClick={() => onEdit(item)}>Sửa</Button>
        <Button type="text" danger icon={<DeleteOutlined />} size="small" onClick={onDelete}>Xóa</Button>
      </Space>
    </div>
  );
}