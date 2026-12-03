"use client";

import Link from "next/link";
import { AppstoreOutlined, MailOutlined, PhoneOutlined, CompassOutlined, FacebookOutlined, InstagramOutlined, YoutubeOutlined, TwitterOutlined } from "@ant-design/icons";
import styles from "./Footer.module.css";

export function Footer() {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    discover: [
      { label: "Điểm đến", href: "/destinations" },
      { label: "Cẩm nang du lịch", href: "/travel-guide" },
      { label: "Bản đồ du lịch", href: "/map" },
      { label: "Lập lịch trình AI", href: "/itinerary-planner" },
    ],
    support: [
      { label: "Giới thiệu", href: "/about" },
      { label: "Liên hệ", href: "/contact" },
      { label: "Chính sách bảo mật", href: "/privacy" },
      { label: "Điều khoản sử dụng", href: "/terms" },
    ],
    contact: [
      { icon: <CompassOutlined />, text: "10 Trần Phú, TP. Buôn Ma Thuột, Đắk Lắk" },
      { icon: <PhoneOutlined />, text: "0262 382 5678", href: "tel:02623825678" },
      { icon: <MailOutlined />, text: "info@daklak-travel.vn", href: "mailto:info@daklak-travel.vn" },
    ],
    social: [
      { icon: <FacebookOutlined />, href: "https://facebook.com/daklaktravel", label: "Facebook" },
      { icon: <InstagramOutlined />, href: "https://instagram.com/daklaktravel", label: "Instagram" },
      { icon: <YoutubeOutlined />, href: "https://youtube.com/daklaktravel", label: "YouTube" },
      { icon: <TwitterOutlined />, href: "https://twitter.com/daklaktravel", label: "Twitter" },
    ],
  };

  return (
    <footer className={styles.footer} role="contentinfo">
      <div className={styles.container}>
        <div className={styles.grid}>
          <div className={styles.brand}>
            <Link href="/" className={styles.logo} aria-label="Đắk Lắk Travel - Trang chủ">
              <AppstoreOutlined className={styles.logoIcon} />
              <span>Đắk Lắk Travel</span>
            </Link>
            <p className={styles.tagline}>Khám phá đại ngàn — Chạm đến bản sắc</p>
            <p className={styles.description}>
              Nền tảng thông tin và hỗ trợ du lịch tỉnh Đắk Lắk. Khám phá điểm đến, văn hóa, ẩm thực,
              lưu trú và tạo lịch trình cá nhân hóa bằng AI.
            </p>
            <div className={styles.social}>
              {footerLinks.social.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.socialLink}
                  aria-label={item.label}
                >
                  {item.icon}
                </a>
              ))}
            </div>
          </div>

          <nav className={styles.linkGroup} aria-label="Khám phá">
            <h3 className={styles.linkGroupTitle}>Khám phá</h3>
            <ul className={styles.linkList}>
              {footerLinks.discover.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={styles.link}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav className={styles.linkGroup} aria-label="Hỗ trợ">
            <h3 className={styles.linkGroupTitle}>Hỗ trợ</h3>
            <ul className={styles.linkList}>
              {footerLinks.support.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={styles.link}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className={styles.contact} aria-label="Liên hệ">
            <h3 className={styles.linkGroupTitle}>Liên hệ</h3>
            <ul className={styles.contactList}>
              {footerLinks.contact.map((item, index) => (
                <li key={index} className={styles.contactItem}>
                  {item.icon && <span className={styles.contactIcon} aria-hidden="true">{item.icon}</span>}
                  {item.href ? (
                    <a href={item.href} className={styles.contactText}>
                      {item.text}
                    </a>
                  ) : (
                    <span className={styles.contactText}>{item.text}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className={styles.bottom}>
          <p className={styles.copyright}>
            © {currentYear} Đắk Lắk Travel. Mọi quyền được bảo lưu.
          </p>
          <p className={styles.disclaimer}>
            Thông tin trên website chỉ mang tính chất tham khảo. Vui lòng xác thực trực tiếp với đơn vị
            liên quan trước khi đến tham quan.
          </p>
        </div>
      </div>
    </footer>
  );
}