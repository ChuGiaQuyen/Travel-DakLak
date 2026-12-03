"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui";
import { Card } from "@/components/ui/Card";
import { EmptyState, EmptyStateVariants } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/components/providers/AuthProvider";
import { favoriteApi } from "@/lib/api/tourism";
import { reviewApi } from "@/lib/api/tourism";
import { Destination, Review, User } from "@/types/tourism";
import { formatCurrency, formatDate, getVerificationStatusLabel, getVerificationStatusColor, truncate, cn } from "@/lib/utils/formatters";
import {
  CompassOutlined,
  ClockCircleOutlined,
  DollarOutlined,
  StarOutlined,
  TagOutlined,
  ShareAltOutlined,
  HeartOutlined,
  HeartFilled,
  LinkOutlined,
  CommentOutlined,
  EditOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import { Rate, Input, message } from "antd";
import { Modal } from "@/components/ui";

interface DestinationDetailProps {
  destination: Destination;
}

export function DestinationDetail({ destination }: DestinationDetailProps) {
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useToast();
  const [activeImage, setActiveImage] = useState(0);
  const [isFavorited, setIsFavorited] = useState(false);
  const [favLoading, setFavLoading] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");

  // Check favorite status on mount
  useEffect(() => {
    if (isAuthenticated) {
      favoriteApi.check(destination.id)
        .then((response) => {
          setIsFavorited(response.data?.data || false);
        })
        .catch(() => {
          // Ignore errors, default to false
        });
    }
  }, [isAuthenticated, destination.id]);

  // Load reviews on mount
  useEffect(() => {
    setReviewsLoading(true);
    reviewApi.list(destination.id)
      .then((response) => {
        setReviews(response.data?.data || []);
      })
      .catch(() => {
        setReviews([]);
      })
      .finally(() => {
        setReviewsLoading(false);
      });
  }, [destination.id]);

  const averageRating = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  const ratingCounts = reviews.reduce(
    (acc, r) => {
      acc[r.rating] = (acc[r.rating] || 0) + 1;
      return acc;
    },
    {} as Record<number, number>
  );

  const userReview = reviews.find((r) => r.user_id === user?.id);

  const images = destination.images?.filter((img) => img.image_url) || [];
  const sortedImages = [...images].sort((a, b) => a.sort_order - b.sort_order);

  const handleFavorite = async () => {
    if (!isAuthenticated) {
      showToast({ type: "warning", message: "Vui lòng đăng nhập để lưu địa điểm yêu thích" });
      return;
    }

    setFavLoading(true);
    try {
      if (isFavorited) {
        await favoriteApi.remove(destination.id);
        showToast({ type: "success", message: "Đã bỏ yêu thích" });
      } else {
        await favoriteApi.add(destination.id);
        showToast({ type: "success", message: "Đã thêm vào yêu thích" });
      }
      setIsFavorited(!isFavorited);
    } catch (error) {
      showToast({ type: "error", message: "Có lỗi xảy ra, vui lòng thử lại" });
    } finally {
      setFavLoading(false);
    }
  };

  const openReviewModal = useCallback(() => {
    if (!isAuthenticated) {
      showToast({ type: "warning", message: "Vui lòng đăng nhập để đánh giá" });
      return;
    }
    if (userReview) {
      setUserRating(userReview.rating);
      setReviewComment(userReview.comment || "");
    } else {
      setUserRating(0);
      setReviewComment("");
    }
    setReviewModalOpen(true);
  }, [isAuthenticated, userReview, showToast]);

  const handleSubmitReview = async () => {
    if (userRating < 1 || userRating > 5) {
      message.warning("Vui lòng chọn số sao đánh giá");
      return;
    }

    setReviewLoading(true);
    try {
      if (userReview) {
        await reviewApi.update(userReview.id, { rating: userRating, comment: reviewComment || undefined });
        showToast({ type: "success", message: "Cập nhật đánh giá thành công" });
      } else {
        await reviewApi.create(destination.id, { rating: userRating, comment: reviewComment || undefined });
        showToast({ type: "success", message: "Cảm ơn bạn đã đánh giá. Nội dung đang chờ duyệt." });
      }
      setReviewModalOpen(false);
      // Refresh reviews
      const response = await reviewApi.list(destination.id);
      setReviews(response.data?.data || []);
    } catch (error) {
      const axiosError = error as { response?: { data?: { message?: string } } };
      const msg = axiosError.response?.data?.message || "Có lỗi xảy ra, vui lòng thử lại";
      showToast({ type: "error", message: msg });
    } finally {
      setReviewLoading(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (!window.confirm("Bạn có chắc muốn xóa đánh giá này?")) return;
    try {
      await reviewApi.delete(reviewId);
      showToast({ type: "success", message: "Đã xóa đánh giá" });
      const response = await reviewApi.list(destination.id);
      setReviews(response.data?.data || []);
    } catch {
      showToast({ type: "error", message: "Không thể xóa đánh giá" });
    }
  };

  const verificationColors: Record<string, string> = {
    verified: "bg-green-100 text-green-700 border-green-200",
    unverified: "bg-yellow-100 text-yellow-700 border-yellow-200",
    pending: "bg-blue-100 text-blue-700 border-blue-200",
  };

  return (
    <article className="space-y-8">
      {/* Gallery */}
      {sortedImages.length > 0 && sortedImages[activeImage]?.image_url && (
        <div className="relative">
          <div className="aspect-[16/9] rounded-xl overflow-hidden bg-[var(--color-border)]">
            <Image
              src={sortedImages[activeImage]!.image_url}
              alt={sortedImages[activeImage]?.alt_text || destination.name}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          </div>
          {sortedImages.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              {sortedImages.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setActiveImage(index)}
                  className={cn(
                    "w-2 h-2 rounded-full transition-all",
                    index === activeImage
                      ? "bg-white w-6"
                      : "bg-white/50 hover:bg-white/75"
                  )}
                  aria-label={`Ảnh ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Header */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {destination.category && (
            <Link
              href={`/categories/${destination.category.slug}`}
              className="px-3 py-1 text-sm bg-[var(--color-sage)] text-[var(--color-text-primary)] rounded-full hover:bg-[var(--color-sage)]/80 transition-colors"
            >
              {destination.category.name}
            </Link>
          )}
          <span className={cn(
            "inline-flex items-center px-3 py-1 text-sm rounded-full border",
            verificationColors[destination.verification_status] || "bg-gray-100 text-gray-700 border-gray-200"
          )}>
            <TagOutlined className="mr-1" />
            {getVerificationStatusLabel(destination.verification_status)}
          </span>
          {destination.source_name && (
            <a
              href={destination.source_url || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-3 py-1 text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] transition-colors"
            >
              <LinkOutlined className="mr-1" />
              Nguồn: {destination.source_name}
            </a>
          )}
        </div>

        <h1 className="text-3xl md:text-4xl font-bold text-[var(--color-text-primary)]">{destination.name}</h1>

        <div className="flex flex-wrap items-center gap-4 text-[var(--color-text-secondary)]">
          {destination.address && (
            <span className="flex items-center gap-1">
              <CompassOutlined /> {destination.address}
            </span>
          )}
          {destination.estimated_visit_minutes && (
            <span className="flex items-center gap-1">
              <ClockCircleOutlined /> ~{destination.estimated_visit_minutes} phút
            </span>
          )}
          {destination.ticket_price_min !== null && destination.ticket_price_max !== null && (
            <span className="flex items-center gap-1 text-[var(--color-primary)] font-medium">
              <DollarOutlined /> {formatCurrency(destination.ticket_price_min)} - {formatCurrency(destination.ticket_price_max)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-4 pt-4 border-t border-[var(--color-border)]">
          <button
            onClick={handleFavorite}
            disabled={favLoading}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors",
              isFavorited
                ? "bg-[var(--color-error)]/10 border-[var(--color-error)] text-[var(--color-error)]"
                : "bg-[var(--color-cream)] border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            )}
            aria-label={isFavorited ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
          >
            {isFavorited ? <HeartFilled /> : <HeartOutlined />}
            <span>{isFavorited ? "Đã lưu" : "Lưu"}</span>
          </button>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-cream)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] transition-colors">
            <ShareAltOutlined />
            <span>Chia sẻ</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Description */}
          {destination.description && (
            <section>
              <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-4">Giới thiệu</h2>
              <div className="prose prose-gray max-w-none text-[var(--color-text-secondary)] leading-relaxed">
                {destination.description.split("\n").map((paragraph, i) => (
                  <p key={i} className="mb-4">{paragraph}</p>
                ))}
              </div>
            </section>
          )}

          {/* Opening Hours */}
          {destination.opening_hours && Object.keys(destination.opening_hours).length > 0 && (
            <section>
              <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-4">Giờ mở cửa</h2>
              <div className="bg-[var(--color-cream)] rounded-xl p-6">
                <dl className="grid grid-cols-2 gap-3">
                  {Object.entries(destination.opening_hours).map(([day, hours]) => (
                    <div key={day} className="flex justify-between">
                      <dt className="font-medium text-[var(--color-text-primary)]">{day}</dt>
                      <dd className="text-[var(--color-text-secondary)]">{hours}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </section>
          )}

          {/* Location */}
          {(destination.latitude !== null && destination.longitude !== null) && (
            <section>
              <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-4">Vị trí trên bản đồ</h2>
              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[var(--color-border)] relative">
                <iframe
                  title="Bản đồ vị trí"
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${destination.longitude - 0.01}%2C${destination.latitude - 0.01}%2C${destination.longitude + 0.01}%2C${destination.latitude + 0.01}&layer=mapnik&marker=${destination.latitude}%2C${destination.longitude}`}
                  style={{ border: 0, width: "100%", height: "100%" }}
                  allowFullScreen
                />
                <a
                  href={`https://www.openstreetmap.org/?mlat=${destination.latitude}&mlon=${destination.longitude}#map=16/${destination.latitude}/${destination.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute bottom-2 right-2 px-3 py-1 bg-white/90 backdrop-blur-sm rounded-lg text-sm text-[var(--color-text-primary)] hover:bg-white shadow-lg transition-shadow"
                >
                  Mở bản đồ lớn hơn
                </a>
              </div>
            </section>
          )}

          {/* Contact & Price */}
          {(destination.contact_phone || destination.ticket_price_min !== null) && (
            <section>
              <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-4">Thông tin liên hệ & Giá vé</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {destination.ticket_price_min !== null && destination.ticket_price_max !== null && (
                  <Card variant="outlined">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center">
                        <DollarOutlined className="text-[var(--color-primary)] text-xl" />
                      </div>
                      <div>
                        <p className="text-sm text-[var(--color-text-secondary)]">Giá vé tham quan</p>
                        <p className="text-lg font-bold text-[var(--color-primary)]">
                          {formatCurrency(destination.ticket_price_min)} - {formatCurrency(destination.ticket_price_max)}
                        </p>
                      </div>
                    </div>
                  </Card>
                )}
                {destination.contact_phone && (
                  <Card variant="outlined">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center">
                        <CompassOutlined className="text-[var(--color-primary)] text-xl" />
                      </div>
                      <div>
                        <p className="text-sm text-[var(--color-text-secondary)]">Liên hệ</p>
                        <a href={`tel:${destination.contact_phone}`} className="text-lg font-medium text-[var(--color-text-primary)] hover:text-[var(--color-primary)]">
                          {destination.contact_phone}
                        </a>
                      </div>
                    </div>
                  </Card>
                )}
                {destination.estimated_visit_minutes && (
                  <Card variant="outlined">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center">
                        <ClockCircleOutlined className="text-[var(--color-primary)] text-xl" />
                      </div>
                      <div>
                        <p className="text-sm text-[var(--color-text-secondary)]">Thời gian tham quan</p>
                        <p className="text-lg font-medium text-[var(--color-text-primary)]">
                          ~{destination.estimated_visit_minutes} phút
                        </p>
                      </div>
                    </div>
                  </Card>
                )}
              </div>
            </section>
          )}

          {/* Source & Verification */}
          {(destination.source_name || destination.verified_at) && (
            <section>
              <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-4">Nguồn thông tin & Xác minh</h2>
              <Card variant="outlined">
                <dl className="space-y-3">
                  {destination.source_name && (
                    <div className="flex justify-between py-2 border-b border-[var(--color-border)]">
                      <dt className="text-[var(--color-text-secondary)]">Nguồn dữ liệu</dt>
                      <dd className="text-[var(--color-text-primary)]">
                        {destination.source_url ? (
                        <a href={destination.source_url} target="_blank" rel="noopener noreferrer" className="text-[var(--color-primary)] hover:underline flex items-center gap-1">
                          {destination.source_name}
                          <LinkOutlined className="text-xs" />
                        </a>
                        ) : (
                          destination.source_name
                        )}
                      </dd>
                    </div>
                  )}
                  {destination.verified_at && (
                    <div className="flex justify-between py-2">
                      <dt className="text-[var(--color-text-secondary)]">Đã xác minh</dt>
                      <dd className="text-[var(--color-text-primary)]">{formatDate(destination.verified_at, { day: "2-digit", month: "2-digit", year: "numeric" })}</dd>
                    </div>
                  )}
                  {destination.updated_at && (
                    <div className="flex justify-between py-2 border-t border-[var(--color-border)] pt-2">
                      <dt className="text-[var(--color-text-secondary)]">Cập nhật lần cuối</dt>
                      <dd className="text-[var(--color-text-primary)]">{formatDate(destination.updated_at, { day: "2-digit", month: "2-digit", year: "numeric" })}</dd>
                    </div>
                  )}
                </dl>
              </Card>
            </section>
          )}

          {/* Reviews */}
          <section>
            <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-6">Đánh giá</h2>
            <div className="grid md:grid-cols-12 gap-8">
              <div className="md:col-span-3 space-y-6">
                <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-6">
                  <div className="text-4xl font-bold text-[var(--color-text-primary)] mb-1">
                    {averageRating.toFixed(1)}
                  </div>
                  <div className="text-[var(--color-text-secondary)] mb-4">
                    {reviews.length} đánh giá
                  </div>
                  <Rate
                    value={Math.round(averageRating * 2) / 2}
                    disabled
                    allowClear
                    className="mb-4"
                  />
                  <div className="space-y-2 text-sm">
                    {[5, 4, 3, 2, 1].map((star) => (
                      <div key={star} className="flex items-center gap-2">
                        <span className="w-10 text-[var(--color-text-secondary)]">{star} sao</span>
                        <div className="flex-1 h-1.5 bg-[var(--color-border)] rounded overflow-hidden">
                          <div
                            className="h-full bg-[var(--color-primary)]"
                            style={{
                              width: `${((ratingCounts[star] || 0) / reviews.length) * 100}%`,
                            }}
                          />
                        </div>
                        <span className="w-4 text-[var(--color-text-secondary)]">{ratingCounts[star] || 0}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="md:col-span-9 space-y-4">
                {reviewsLoading ? (
                  <div className="animate-pulse space-y-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="bg-[var(--color-border)] rounded-xl h-32" />
                    ))}
                  </div>
                ) : reviews.length === 0 ? (
                  <EmptyState
                    title="Chưa có đánh giá"
                    description="Hãy là người đầu tiên chia sẻ trải nghiệm của bạn."
                    action={
                      <Button variant="primary" size="small" onClick={openReviewModal}>
                        Đánh giá ngay
                      </Button>
                    }
                  />
                ) : (
                  reviews.map((review) => (
                    <Card key={review.id} variant="outlined" className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-[var(--color-text-primary)]">
                            {review.user?.name || "Người dùng ẩn danh"}
                          </span>
                          <Rate value={review.rating} disabled allowClear className="text-[var(--color-primary)]" />
                        </div>
                        {review.user_id === user?.id && (
                          <div className="flex gap-1">
                            <button
                              onClick={openReviewModal}
                              className="text-xs text-[var(--color-primary)] hover:text-[var(--color-primary)]/80 flex items-center gap-1 px-2 py-1 rounded hover:bg-[var(--color-cream)]"
                              aria-label="Sửa đánh giá"
                            >
                              <EditOutlined className="text-xs" /> Sửa
                            </button>
                            <button
                              onClick={() => handleDeleteReview(review.id)}
                              className="text-xs text-[var(--color-error)] hover:text-[var(--color-error)]/80 flex items-center gap-1 px-2 py-1 rounded hover:bg-[var(--color-cream)]/50"
                              aria-label="Xóa đánh giá"
                            >
                              <DeleteOutlined className="text-xs" /> Xóa
                            </button>
                          </div>
                        )}
                      </div>
                      {review.comment && (
                        <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                          {review.comment}
                        </p>
                      )}
                      <div className="text-xs text-[var(--color-text-secondary)] mt-2">
                        {formatDate(review.created_at, { day: "2-digit", month: "2-digit", year: "numeric" })}
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          {/* Quick Info Card */}
          <Card variant="outlined" className="sticky top-24">
            <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mb-4">Thông tin nhanh</h3>
            <dl className="space-y-3 text-sm">
              {destination.province_name && (
                <div className="flex justify-between">
                  <dt className="text-[var(--color-text-secondary)]">Tỉnh/Thành phố</dt>
                  <dd className="text-[var(--color-text-primary)] font-medium">{destination.province_name}</dd>
                </div>
              )}
              {destination.estimated_visit_minutes && (
                <div className="flex justify-between">
                  <dt className="text-[var(--color-text-secondary)]">Thời gian tham quan</dt>
                  <dd className="text-[var(--color-text-primary)] font-medium">~{destination.estimated_visit_minutes} phút</dd>
                </div>
              )}
              {destination.ticket_price_min !== null && destination.ticket_price_max !== null && (
                <div className="flex justify-between">
                  <dt className="text-[var(--color-text-secondary)]">Giá vé</dt>
                  <dd className="text-[var(--color-primary)] font-bold">{formatCurrency(destination.ticket_price_min)} - {formatCurrency(destination.ticket_price_max)}</dd>
                </div>
              )}
              {destination.contact_phone && (
                <div className="flex justify-between">
                  <dt className="text-[var(--color-text-secondary)]">Điện thoại</dt>
                  <dd className="text-[var(--color-text-primary)] font-medium">
                    <a href={`tel:${destination.contact_phone}`} className="hover:text-[var(--color-primary)]">{destination.contact_phone}</a>
                  </dd>
                </div>
              )}
              <div className="flex justify-between pt-3 border-t border-[var(--color-border)]">
                <dt className="text-[var(--color-text-secondary)]">Trạng thái</dt>
                <dd className={cn(
                  "font-medium inline-flex items-center px-2 py-1 text-xs rounded-full",
                  verificationColors[destination.verification_status] || "bg-gray-100 text-gray-700"
                )}>
                  {getVerificationStatusLabel(destination.verification_status)}
                </dd>
              </div>
            </dl>
          </Card>

          {/* Action Buttons */}
          <div className="space-y-3 sticky top-24" style={{ top: "calc(24px + 300px)" }}>
            <Link href="/itinerary-planner">
              <Button variant="primary" block icon={<StarOutlined />} size="large">
                Thêm vào lịch trình
              </Button>
            </Link>
            <Button variant="outline" block icon={<CompassOutlined />}>
              Chỉ đường đến đây
            </Button>
          </div>
        </aside>
      </div>

      {/* Review Modal */}
      <Modal
        open={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        title={userReview ? "Cập nhật đánh giá" : "Đánh giá địa điểm"}
        width={520}
        destroyOnClose
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-[var(--color-text-secondary)]">Đánh giá của bạn</span>
            <Rate
              value={userRating}
              onChange={(val) => setUserRating(val as number)}
              allowClear
            />
          </div>
          <Input.TextArea
            rows={4}
            placeholder="Viết về trải nghiệm của bạn tại địa điểm này..."
            value={reviewComment}
            onChange={(e) => setReviewComment(e.target.value)}
            maxLength={2000}
            showCount
            disabled={reviewLoading}
          />
          {reviewLoading && <div className="text-center py-2">Đang xử lý...</div>}
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <button
            type="button"
            onClick={() => setReviewModalOpen(false)}
            className="px-4 py-2 rounded-lg border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-cream)] transition-colors disabled:opacity-50 disabled:pointer-events-none"
            disabled={reviewLoading}
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={handleSubmitReview}
            className="px-4 py-2 rounded-lg bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary)]/90 transition-colors disabled:opacity-50 disabled:pointer-events-none"
            disabled={reviewLoading || userRating < 1}
          >
            {reviewLoading ? "Đang gửi..." : userReview ? "Cập nhật" : "Gửi đánh giá"}
          </button>
        </div>
      </Modal>
    </article>
  );
}