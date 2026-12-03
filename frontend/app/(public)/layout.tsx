import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Khám phá điểm đến",
  description: "Tìm kiếm và khám phá các điểm đến du lịch tại Đắk Lắk",
};

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}