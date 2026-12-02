"use client";

import { Upload, Button, message, Input, InputNumber } from "antd";
import type { UploadRequestOption } from "@rc-component/upload";
import { UploadOutlined, DeleteOutlined } from "@ant-design/icons";
import { adminApi } from "@/lib/api/admin";

interface ImageItem {
  image_url: string;
  alt_text?: string;
  sort_order?: number;
}

interface ImageUploadProps {
  value?: ImageItem[];
  onChange: (files: ImageItem[]) => void;
  disabled?: boolean;
}

export function ImageUpload({ value = [], onChange, disabled = false }: ImageUploadProps) {
  const handleRemove = (index: number) => {
    const newFiles = value.filter((_, i) => i !== index);
    onChange(newFiles);
  };

  const handleUpload = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("image", file);

    try {
      const res = await adminApi.uploadImage(formData);
      return res.data.data.url;
    } catch {
      message.error("Tải ảnh lên thất bại");
      throw new Error("Upload failed");
    }
  };

  const customRequest = async (options: UploadRequestOption<unknown>) => {
    try {
      const file = options.file as File;
      const url = await handleUpload(file);
      options.onSuccess?.({ url });
    } catch (error) {
      options.onError?.(error as Error);
    }
  };

  const fileList = value.map((img, index) => ({
    uid: img.image_url,
    name: `image_${index + 1}`,
    status: "done" as const,
    url: img.image_url,
    thumbUrl: img.image_url,
  }));

  return (
    <div className="space-y-4">
      <Upload
        customRequest={customRequest}
        fileList={fileList}
        listType="picture-card"
        showUploadList={{ showPreviewIcon: true, showRemoveIcon: true }}
        onRemove={(file) => {
          const index = fileList.findIndex((f) => f.uid === file.uid);
          if (index !== -1) handleRemove(index);
          return false;
        }}
        multiple
        maxCount={10}
        accept="image/*"
        disabled={disabled}
      >
        <Button icon={<UploadOutlined />}>Chọn ảnh</Button>
      </Upload>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {value.map((img, index) => (
          <div key={img.image_url} className="relative group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={img.image_url}
              alt={img.alt_text || `Image ${index + 1}`}
              className="w-full h-32 object-cover rounded-lg border border-[var(--color-border)]"
            />
            <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                type="text"
                danger
                size="small"
                icon={<DeleteOutlined />}
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove(index);
                }}
              />
            </div>
            <div className="mt-2 space-y-2">
              <Input
                size="small"
                placeholder="Alt text"
                value={img.alt_text || ""}
                onChange={(e) =>
                  onChange(value.map((v, i) => (i === index ? { ...v, alt_text: e.target.value } : v)))
                }
              />
              <InputNumber
                size="small"
                min={0}
                value={img.sort_order ?? index}
                onChange={(val) =>
                  onChange(value.map((v, i) => (i === index ? { ...v, sort_order: val as number } : v)))
                }
                style={{ width: "100%" }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}