"use client";

import CartNotification from "@/components/ui/CartNotification";
import ProductSkeleton from "@/components/ui/ProductSkeleton";
import { useCart } from "@/hooks/useCart";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Category } from "./interface/ICategory";
import api from "./lib/axios";
import Link from "next/link";

function fixImgSrc(src: string) {
  if (!src) return "/client/images/product-placeholder-1.png";
  if (src.startsWith("http")) return src;
  if (src.startsWith("/")) return src;
  if (src.startsWith("client/images/")) return "/" + src;
  return "/client/images/" + src;
}

// Thêm hàm format giá VND
function formatPriceVND(price: number): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

interface Product {
  id: number;
  name: string;
  price: number;
  discount: number;
  images: string;
  slug: string;
  description: string;
  quantity: number;
  categoryId?: number;
  category?: string;
  barcode?: string;
  expiry_date?: string;
  origin?: string;
  weight_unit?: string;
  brandId?: number;
  purchase?: number;
  category_childId?: number;
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
}

// Thêm component Rating Stars với màu vàng
const RatingStars = ({
  rating = 4.5,
  showNumber = true,
}: {
  rating?: number;
  showNumber?: boolean;
}) => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  return (
    <div className="product-rating d-flex align-items-center">
      <div className="stars">
        {[...Array(fullStars)].map((_, i) => (
          <i
            key={i}
            className="fas fa-star active"
            style={{ color: "#FFD700" }}
          ></i>
        ))}
        {hasHalfStar && (
          <i
            className="fas fa-star-half-alt active"
            style={{ color: "#FFD700" }}
          ></i>
        )}
        {[...Array(emptyStars)].map((_, i) => (
          <i key={i} className="fas fa-star" style={{ color: "#D3D3D3" }}></i>
        ))}
      </div>
      {showNumber && (
        <span
          className="rating-text ms-1"
          style={{ color: "#666", fontSize: "0.9rem" }}
        >
          ({rating.toFixed(1)})
        </span>
      )}
    </div>
  );
};

export default function HomePage() {
  const router = useRouter();
  const { addToCart } = useCart();
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [wishlistLoading, setWishlistLoading] = useState<number | null>(null);
  const [addToCartMessage, setAddToCartMessage] = useState("");

  const [allCategories, setAllCategories] = useState<Category[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const getApifromBE = async () => {
      try {
        const { data } = await api.get<Category[]>("/categories");
        setAllCategories(data);
        setLoading(true);
      } catch (error) {
        console.log("Loi", error);
      }
    };
    getApifromBE();
  }, []);

  useEffect(() => {
    const getApifromBE = async () => {
      try {
        const { data } = await api.get<Product[]>("/products/latest");
        setAllProducts(data);
        setLoading(true);
      } catch (error) {
        console.log("Loi", error);
      }
    };
    getApifromBE();
  }, []);

  // Load wishlist từ localStorage khi component mount
  useEffect(() => {
    const savedWishlist = localStorage.getItem("wishlist");
    if (savedWishlist) {
      try {
        setWishlist(JSON.parse(savedWishlist));
      } catch (error) {
        console.error("Error parsing wishlist:", error);
        setWishlist([]);
      }
    }
  }, []);

  // Lưu wishlist vào localStorage khi có thay đổi
  useEffect(() => {
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  // Tính toán loading state tổng hợp
  const isLoading = loading;

  const handleAddToCart = async (product: Product) => {
    try {
      // Thêm sản phẩm vào giỏ hàng
      const finalPrice = product.price - product.discount;

      await addToCart(
        {
          ...product,
          price: finalPrice,
        },
        1
      ); // Thêm 1 sản phẩm

      // Hiển thị thông báo thành công chỉ khi API call thành công
      setAddToCartMessage("✅ Đã thêm vào giỏ hàng thành công!");

      // Tự động ẩn thông báo sau 3 giây
      setTimeout(() => {
        setAddToCartMessage("");
      }, 3000);
    } catch (error) {
      // Hiển thị thông báo lỗi nếu có
      setAddToCartMessage("❌ Lỗi khi thêm vào giỏ hàng!");
      setTimeout(() => {
        setAddToCartMessage("");
      }, 3000);
    }
  };

  const handleViewDetail = (product: Product) => {
    router.push(`/product/${product.slug}`);
  };

  // Thêm hàm xử lý wishlist toggle
  const handleToggleWishlist = async (productId: number) => {
    setWishlistLoading(productId);

    try {
      const isInWishlist = wishlist.includes(productId);

      if (isInWishlist) {
        // Xóa khỏi wishlist
        setWishlist((prev) => prev.filter((id) => id !== productId));
        console.log(`Đã bỏ thích sản phẩm ${productId}`);
      } else {
        // Thêm vào wishlist
        setWishlist((prev) => [...prev, productId]);
        console.log(`Đã thích sản phẩm ${productId}`);
      }
    } catch (error) {
      console.error("Error toggling wishlist:", error);
    } finally {
      setWishlistLoading(null);
    }
  };

  // Helper lấy 4 sản phẩm cho mỗi hàng
  const getRowProducts = (rowIdx: number) => {
    const start = (rowIdx - 1) * 4;
    return allProducts.slice(start, start + 4);
  };

  return (
    <div>
      {/* <Marquee /> */}
      {/* Hiển thị thông báo thêm vào giỏ hàng */}
      {addToCartMessage && (
        <CartNotification
          message={addToCartMessage}
          onClose={() => setAddToCartMessage("")}
          duration={3000}
        />
      )}

      <section>
        <div className="home">
          <div className="hero-section">
            <div className="hero-background">
              <div className="hero-curve"></div>
            </div>
            <div className="container">
              <div className="row align-items-center">
                <div className="col-lg-6">
                  <div className="hero-content">
                    <h1 className="hero-title">
                      Rau Củ Hữu Cơ &amp; Trái Cây Tươi
                    </h1>
                    <p className="hero-subtitle">
                      Cung cấp chất xơ &amp; dinh dưỡng mỗi ngày
                    </p>
                    <button className="btn btn-primary shop-now-btn">
                      Mua ngay
                    </button>
                  </div>
                </div>
                <div className="col-lg-6">
                  <div className="hero-image">
                    <Image
                      className="hero-fruit-bowl"
                      src="/client/images/vegetables-basket.png"
                      alt="Fresh Vegetables Basket"
                      width={500}
                      height={400}
                    />
                    <div className="hero-decorations">
                      <Image
                        className="hero-leaf leaf-1"
                        src="/client/images/leaf-1.png"
                        alt="Leaf"
                        width={50}
                        height={50}
                      />
                      <Image
                        className="hero-leaf leaf-2"
                        src="/client/images/leaf-2.png"
                        alt="Leaf"
                        width={50}
                        height={50}
                      />
                      <Image
                        className="hero-leaf leaf-3"
                        src="/client/images/leaf-3.png"
                        alt="Leaf"
                        width={50}
                        height={50}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="promotional-banners">
            <div className="container">
              <div className="row">
                <div className="col-lg-6">
                  <div className="promo-banner organic-farm">
                    <div className="promo-content">
                      <h3 className="promo-title">Nông Trại Hữu Cơ</h3>
                      <p className="promo-subtitle">
                        Rất tinh khiết & tự nhiên
                      </p>
                      <button className="btn btn-outline-light shop-now-btn">
                        Mua ngay
                      </button>
                    </div>
                    <div className="promo-image">
                      <Image
                        src="/client/images/pomegranate.png"
                        alt="Pomegranate"
                        width={200}
                        height={200}
                      />
                    </div>
                  </div>
                </div>
                <div className="col-lg-6">
                  <div className="promo-banner healthy-diet">
                    <div className="promo-content">
                      <h3 className="promo-title">Chế Độ Ăn Lành Mạnh</h3>
                      <p className="promo-subtitle">100% Hữu cơ tươi</p>
                      <button className="btn btn-outline-light shop-now-btn">
                        Mua ngay
                      </button>
                    </div>
                    <div className="promo-image">
                      <Image
                        src="/client/images/vegetables-crate.png"
                        alt="Fresh Vegetables"
                        width={200}
                        height={200}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="container">
            <div className="section-featured-categories">
              <div className="featured-categories-header">
                <h2 className="featured-categories-title">Danh mục sản phẩm</h2>

                <div className="featured-categories-nav">
                  <button className="nav-btn left">
                    <i className="icon-arrow-left"></i>
                  </button>
                  <button className="nav-btn right">
                    <i className="icon-arrow-right"></i>
                  </button>
                </div>
              </div>
              <div className="featured-categories-list">
                {!isLoading ? (
                  <div>Đang tải danh mục...</div>
                ) : allCategories.length === 0 ? (
                  <div>Không có danh mục nào</div>
                ) : (
                  allCategories?.map((cat) => (
                    <div className="featured-category-item" key={cat.id}>
                      <Image
                        src={cat.image_url || "/images/placeholder.jpg"}
                        alt={cat.name || "hình coi"}
                        width={80}
                        height={80}
                      />
                      <div className="category-name">{cat.name}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
            <div className="flash-sale-section">
              <div className="container">
                <div className="section-header text-center mb-5">
                  <h2 className="section-title">Khuyến Mãi Nhanh</h2>
                  <p className="section-subtitle">
                    Ưu đãi có thời hạn - Đừng bỏ lỡ!
                  </p>
                </div>
                <div className="row g-4">
                  <div className="col-lg-3 col-md-12">
                    <div className="promo-card">
                      <div className="promo-image">
                        <Image
                          src="/client/images/flash-banner.jpg"
                          alt="Flash Sale Banner"
                          width={300}
                          height={400}
                        />
                      </div>
                      <div className="promo-content">
                        <div className="promo-badge">-50% GIẢM</div>
                        <h3 className="promo-title">Sản Phẩm Hữu Cơ Tươi</h3>
                        <p className="promo-desc">
                          Ưu đãi có thời hạn cho các sản phẩm được chọn
                        </p>
                        <div className="countdown-timer">
                          <div className="timer-item">
                            <span className="number">02</span>
                            <span className="label">Ngày</span>
                          </div>
                          <div className="timer-item">
                            <span className="number">18</span>
                            <span className="label">Giờ</span>
                          </div>
                          <div className="timer-item">
                            <span className="number">45</span>
                            <span className="label">Phút</span>
                          </div>
                        </div>
                        <button className="btn btn-primary shop-now-btn">
                          Mua Ngay
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="col-lg-9">
                    <div className="flash-sale-slider">
                      <button className="slider-nav prev-btn" type="button">
                        <i className="fas fa-chevron-left"></i>
                      </button>
                      <button className="slider-nav next-btn" type="button">
                        <i className="fas fa-chevron-right"></i>
                      </button>
                      <div className="slider-container">
                        <div className="slider-track">
                          {/* Example static flash sale products, replace with dynamic if needed */}
                          {[1, 2, 3, 4, 5, 6, 7, 8].map((item, idx) => (
                            <div className="slider-item" key={idx}>
                              <div className="flash-product-card">
                                <div className="product-badge">
                                  {
                                    [
                                      "Hot",
                                      "Mới",
                                      "Sale",
                                      "Hot",
                                      "Mới",
                                      "Sale",
                                      "Hot",
                                      "Mới",
                                    ][idx]
                                  }
                                </div>
                                <div className="discount-badge">
                                  {
                                    [
                                      "20%",
                                      "15%",
                                      "30%",
                                      "25%",
                                      "35%",
                                      "18%",
                                      "22%",
                                      "28%",
                                    ][idx]
                                  }
                                </div>
                                <div className="product-image">
                                  <Image
                                    src={`/client/images/product-${item}.png`}
                                    alt={`Product ${item}`}
                                    width={150}
                                    height={150}
                                  />
                                </div>
                                <div className="product-info">
                                  <h4 className="product-name">
                                    {
                                      [
                                        "Cà Chua Hữu Cơ Tươi",
                                        "Bơ Hữu Cơ",
                                        "Rau Bina Tươi",
                                        "Cà Rốt Hữu Cơ",
                                        "Bông Cải Xanh Tươi",
                                        "Ớt Chuông Hữu Cơ",
                                        "Dưa Chuột Tươi",
                                        "Hành Tây Hữu Cơ",
                                      ][idx]
                                    }
                                  </h4>
                                  <div className="product-rating">
                                    <RatingStars
                                      rating={parseFloat(
                                        [
                                          "4.5",
                                          "4.8",
                                          "4.3",
                                          "4.6",
                                          "4.7",
                                          "4.4",
                                          "4.2",
                                          "4.6",
                                        ][idx]
                                      )}
                                    />
                                  </div>
                                  <div className="product-price">
                                    <span className="current-price">
                                      {formatPriceVND(
                                        parseFloat(
                                          [
                                            "12.99",
                                            "8.99",
                                            "5.99",
                                            "6.99",
                                            "7.99",
                                            "9.99",
                                            "4.99",
                                            "5.99",
                                          ][idx]
                                        ) * 1000
                                      )}
                                    </span>
                                    <span className="old-price">
                                      {formatPriceVND(
                                        parseFloat(
                                          [
                                            "16.99",
                                            "10.99",
                                            "8.99",
                                            "9.99",
                                            "12.99",
                                            "12.99",
                                            "6.99",
                                            "8.99",
                                          ][idx]
                                        ) * 1000
                                      )}
                                    </span>
                                  </div>
                                  <button
                                    className="add-to-cart-btn"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      // Có thể thêm một sản phẩm mặc định hoặc chuyển đến trang sản phẩm
                                      router.push("/categories");
                                    }}
                                  >
                                    Thêm vào giỏ
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="slider-dots">
                        <button className="dot-btn active"></button>
                        <button className="dot-btn"></button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Products Tabs */}
            <div className="products w-100 my-1">
              <div className="d-flex justify-content-lg-between align-items-center align-items-center flex-wrap justify-content-center">
                <h2 className="fresh-products-title">Sản Phẩm Tươi</h2>
                <ul className="nav nav-tabs" id="myTab" role="tablist">
                  <li className="nav-item" role="presentation">
                    <Link
                      className="nav-link active"
                      id="all-tab"
                      data-bs-toggle="tab"
                      data-bs-target="#all-tab-pane"
                      type="button"
                      role="tab"
                      aria-controls="all-tab-pane"
                      aria-selected="true"
                      href={"/product"}
                    >
                      Tất cả
                    </Link>
                  </li>
                </ul>
              </div>
              <div className="tab-content" id="myTabContent">
                {/* All Products Tab */}
                <div
                  className="tab-pane fade show active"
                  id="all-tab-pane"
                  role="tabpanel"
                  aria-labelledby="all-tab"
                  tabIndex={0}
                >
                  <div className="product-list">
                    <div className="row row-cols-2 row-cols-lg-5 g-3 g-lg-3 mt-2">
                      {!isLoading ? (
                        <ProductSkeleton count={10} />
                      ) : !allProducts || allProducts.length === 0 ? (
                        <div className="col-12 text-center py-4">
                          <div className="alert alert-info">
                            "Không có sản phẩm"
                          </div>
                        </div>
                      ) : (
                        allProducts.map((product: Product, i: number) => (
                          <div className="col" key={product.id}>
                            <div
                              className="product-card wow fadeInLeft"
                              data-wow-delay={`${i * 0.1}s`}
                              data-wow-duration="0.5s"
                            >
                              <div className="product-image-container">
                                <img
                                  className="product-image"
                                  src={product.images}
                                  alt={product.name}
                                  title={product.name}
                                  loading="lazy"
                                />
                              </div>
                              <div className="product-info">
                                <div className="product-category">
                                  {typeof (product as any).category === "string"
                                    ? (product as any).category
                                    : (product as any).category?.name ??
                                      "Danh mục"}
                                </div>
                                <div className="product-name">
                                  {product.name}
                                </div>
                                <div className="product-price">
                                  {product.discount > 0 ? (
                                    <>
                                      <span className="text-decoration-line-through text-muted me-2">
                                        {formatPriceVND(product.price)}
                                      </span>
                                      <span className="text-danger fw-bold">
                                        {formatPriceVND(
                                          Math.round(
                                            product.price *
                                              (1 - product.discount / 100)
                                          )
                                        )}
                                      </span>
                                    </>
                                  ) : (
                                    <span className="fw-bold">
                                      {formatPriceVND(product.price)}
                                    </span>
                                  )}
                                </div>
                                <RatingStars rating={4.5} />
                                <div className="product-description">
                                  {product.description}
                                </div>
                              </div>

                              <div className="product-actions">
                                <button
                                  className={`wishlist-btn ${
                                    wishlist.includes(product.id)
                                      ? "active"
                                      : ""
                                  }`}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleToggleWishlist(product.id);
                                  }}
                                  disabled={wishlistLoading === product.id}
                                  title={
                                    wishlist.includes(product.id)
                                      ? "Bỏ thích"
                                      : "Thích"
                                  }
                                >
                                  {wishlistLoading === product.id ? (
                                    <i className="fas fa-spinner fa-spin"></i>
                                  ) : (
                                    <i
                                      className={`fas fa-heart ${
                                        wishlist.includes(product.id)
                                          ? "text-danger"
                                          : ""
                                      }`}
                                    ></i>
                                  )}
                                </button>
                                <button
                                  className="add-to-cart-btn"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleAddToCart(product);
                                  }}
                                >
                                  Thêm vào giỏ
                                </button>
                                <button
                                  className="quick-view-btn"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleViewDetail(product);
                                  }}
                                  title="Xem chi tiết"
                                >
                                  <i className="fas fa-eye"></i>
                                </button>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Đồ uống Tab */}
                <div
                  className="tab-pane fade"
                  id="drinks-tab-pane"
                  role="tabpanel"
                  aria-labelledby="drinks-tab"
                  tabIndex={0}
                >
                  <div className="product-list">
                    <div className="row row-cols-2 row-cols-lg-5 g-3 g-lg-3 mt-2">
                      {isLoading ? (
                        <div className="col-12 text-center py-4">
                          <div
                            className="spinner-border text-success"
                            role="status"
                          >
                            <span className="visually-hidden">Đang tải...</span>
                          </div>
                        </div>
                      ) : (
                        allProducts
                          .filter((product: Product) => {
                            const productCategory =
                              typeof (product as any).category === "string"
                                ? (product as any).category
                                : (product as any).category?.name;
                            return (
                              productCategory &&
                              (productCategory
                                .toLowerCase()
                                .includes("đồ uống") ||
                                productCategory
                                  .toLowerCase()
                                  .includes("drink") ||
                                productCategory
                                  .toLowerCase()
                                  .includes("nước") ||
                                productCategory
                                  .toLowerCase()
                                  .includes("beverage"))
                            );
                          })
                          .slice(0, 10)
                          .map((product, i) => (
                            <div className="col" key={product.id}>
                              <div
                                className="product-card wow fadeInLeft"
                                data-wow-delay={`${i * 0.1}s`}
                                data-wow-duration="0.5s"
                              >
                                <div className="product-image-container">
                                  <img
                                    className="product-image"
                                    src={fixImgSrc(product.images)}
                                    alt={product.name}
                                    title={product.name}
                                    loading="lazy"
                                  />
                                </div>
                                <div className="product-info">
                                  <div className="product-category">
                                    {typeof (product as any).category ===
                                    "string"
                                      ? (product as any).category
                                      : (product as any).category?.name ??
                                        "Danh mục"}
                                  </div>
                                  <div className="product-name">
                                    {product.name}
                                  </div>
                                  <div className="product-price">
                                    {product.discount > 0 ? (
                                      <>
                                        <span className="text-decoration-line-through text-muted me-2">
                                          {formatPriceVND(product.price)}
                                        </span>
                                        <span className="text-danger fw-bold">
                                          {formatPriceVND(
                                            Math.round(
                                              product.price *
                                                (1 - product.discount / 100)
                                            )
                                          )}
                                        </span>
                                      </>
                                    ) : (
                                      <span className="fw-bold">
                                        {formatPriceVND(product.price)}
                                      </span>
                                    )}
                                  </div>
                                  <RatingStars rating={4.3} />
                                  <div className="product-description">
                                    {product.description}
                                  </div>
                                </div>
                                <div className="product-actions">
                                  <button
                                    className={`wishlist-btn ${
                                      wishlist.includes(product.id)
                                        ? "active"
                                        : ""
                                    }`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleToggleWishlist(product.id);
                                    }}
                                    disabled={wishlistLoading === product.id}
                                    title={
                                      wishlist.includes(product.id)
                                        ? "Bỏ thích"
                                        : "Thích"
                                    }
                                  >
                                    {wishlistLoading === product.id ? (
                                      <i className="fas fa-spinner fa-spin"></i>
                                    ) : (
                                      <i
                                        className={`fas fa-heart ${
                                          wishlist.includes(product.id)
                                            ? "text-danger"
                                            : ""
                                        }`}
                                      ></i>
                                    )}
                                  </button>
                                  <button
                                    className="add-to-cart-btn"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      handleAddToCart(product);
                                    }}
                                  >
                                    Thêm vào giỏ
                                  </button>
                                  <button
                                    className="quick-view-btn"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleViewDetail(product);
                                    }}
                                    title="Xem chi tiết"
                                  >
                                    <i className="fas fa-eye"></i>
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Thủy hải sản Tab */}
                <div
                  className="tab-pane fade"
                  id="seafood-tab-pane"
                  role="tabpanel"
                  aria-labelledby="seafood-tab"
                  tabIndex={0}
                >
                  <div className="product-list">
                    <div className="row row-cols-2 row-cols-lg-5 g-3 g-lg-3 mt-2">
                      {isLoading ? (
                        <div className="col-12 text-center py-4">
                          <div
                            className="spinner-border text-success"
                            role="status"
                          >
                            <span className="visually-hidden">Đang tải...</span>
                          </div>
                        </div>
                      ) : (
                        allProducts
                          .filter((product: Product) => {
                            const productCategory =
                              typeof (product as any).category === "string"
                                ? (product as any).category
                                : (product as any).category?.name;
                            return (
                              productCategory &&
                              (productCategory
                                .toLowerCase()
                                .includes("thủy hải sản") ||
                                productCategory
                                  .toLowerCase()
                                  .includes("seafood") ||
                                productCategory.toLowerCase().includes("cá") ||
                                productCategory.toLowerCase().includes("tôm") ||
                                productCategory.toLowerCase().includes("cua") ||
                                productCategory.toLowerCase().includes("mực"))
                            );
                          })
                          .slice(0, 10)
                          .map((product, i) => (
                            <div className="col" key={product.id}>
                              <div
                                className={`p-lg-0 hvr-float wow fadeInLeft`}
                                data-wow-delay={`${i * 0.1}s`}
                                data-wow-duration="0.5s"
                              >
                                <div className="product-card">
                                  <div className="product-image-container">
                                    <Image
                                      className="product-image"
                                      src={fixImgSrc(product.images)}
                                      alt={product.name}
                                      title={product.name}
                                      width={300}
                                      height={300}
                                    />
                                  </div>
                                  <div className="product-info">
                                    <div className="product-category">
                                      {typeof (product as any).category ===
                                      "string"
                                        ? (product as any).category
                                        : (product as any).category?.name ??
                                          "Danh mục"}
                                    </div>
                                    <div className="product-name">
                                      {product.name}
                                    </div>
                                    <div className="product-price">
                                      {product.discount > 0 ? (
                                        <>
                                          <span className="text-decoration-line-through text-muted me-2">
                                            {formatPriceVND(product.price)}
                                          </span>
                                          <span className="text-danger fw-bold">
                                            {formatPriceVND(
                                              Math.round(
                                                product.price *
                                                  (1 - product.discount / 100)
                                              )
                                            )}
                                          </span>
                                        </>
                                      ) : (
                                        <span className="fw-bold">
                                          {formatPriceVND(product.price)}
                                        </span>
                                      )}
                                    </div>
                                    <RatingStars rating={4.7} />
                                    <div className="product-description text-truncate">
                                      {product.description}
                                    </div>
                                  </div>
                                  <div className="product-actions">
                                    <button
                                      className={`wishlist-btn ${
                                        wishlist.includes(product.id)
                                          ? "active"
                                          : ""
                                      }`}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleToggleWishlist(product.id);
                                      }}
                                      disabled={wishlistLoading === product.id}
                                      title={
                                        wishlist.includes(product.id)
                                          ? "Bỏ thích"
                                          : "Thích"
                                      }
                                    >
                                      {wishlistLoading === product.id ? (
                                        <i className="fas fa-spinner fa-spin"></i>
                                      ) : (
                                        <i
                                          className={`fas fa-heart ${
                                            wishlist.includes(product.id)
                                              ? "text-danger"
                                              : ""
                                          }`}
                                        ></i>
                                      )}
                                    </button>
                                    <button
                                      className="add-to-cart-btn"
                                      onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        handleAddToCart(product);
                                      }}
                                    >
                                      Add to cart
                                    </button>
                                    <button
                                      className="quick-view-btn"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleViewDetail(product);
                                      }}
                                      title="Xem chi tiết"
                                    >
                                      <i className="fas fa-eye"></i>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Promo Banners */}
            <div className="promo-banners my-2">
              <div className="promo-grid">
                <div className="row">
                  <div className="col-lg-6">
                    <div className="promo-banner bg-blue">
                      <div className="promo-content">
                        <div className="promo-badge">Giảm giá 20%</div>
                        <div className="promo-title my-3">
                          Rau củ tươi ngon
                          <br />
                          hoàn toàn sạch
                        </div>
                        <a className="promo-btn" href="#">
                          Mua ngay
                        </a>
                      </div>
                      <div className="promo-image">
                        <Image
                          className="img-pr"
                          src="/client/images/water.png"
                          alt="Water Bottle"
                          width={360}
                          height={240}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="col-lg-6">
                    <div className="promo-banner bg-yellow">
                      <div className="promo-conten-b">
                        <div className="promo-badge">Giảm giá 25%</div>
                        <div className="promo-title my-3">
                          Trái cây tươi
                          <br />
                          chất lượng cao
                        </div>
                        <a className="promo-btn" href="#">
                          Mua ngay
                        </a>
                      </div>
                      <div className="promo-image">
                        <Image
                          className="img-pr"
                          src="/client/images/coffe.png"
                          alt="Coffee Beans"
                          width={360}
                          height={240}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Section Best Sells */}
            <div className="section-best-sells">
              {isLoading ? (
                <div className="text-center py-4">
                  <div className="spinner-border text-success" role="status">
                    <span className="visually-hidden">Đang tải...</span>
                  </div>
                  <p className="mt-2">Đang tải sản phẩm bán chạy...</p>
                </div>
              ) : (
                [1, 2, 3, 4].map((rowIdx) => {
                  const rowProducts = getRowProducts(rowIdx);
                  if (rowProducts.length === 0) return null;
                  return (
                    <div className="row g-3 my-2" key={rowIdx}>
                      {/* Banner chỉ hiển thị trên desktop */}
                      <div
                        className="col-lg-2 d-none d-lg-block h-100 wow fadeInLeft"
                        data-wow-delay={`${rowIdx * 0.1}s`}
                        data-wow-duration="0.5s"
                      >
                        <div className="promo-banner">
                          <Image
                            className="img-fluid rounded"
                            src={`/client/images/banner-${rowIdx}.png`}
                            alt={`Banner ${rowIdx}`}
                            width={180}
                            height={418}
                            style={{ height: 418 }}
                          />
                        </div>
                      </div>
                      {/* Tên danh mục thay thế banner khi ở tablet/mobile */}
                      <div className="col-12 d-block d-lg-none mb-2">
                        <h5 className="fw-bold text-success">
                          Danh mục: Sản phẩm dinh dưỡng
                        </h5>
                      </div>
                      {/* Dữ liệu sản phẩm */}
                      <div className="col-12 col-lg-10">
                        <div className="row">
                          {rowProducts.map((product, i) => (
                            <div
                              className="col-12 col-md-6 col-lg-3"
                              key={product.id ?? i}
                            >
                              <div
                                className="product-card wow fadeInLeft"
                                data-wow-delay={`${i * 0.1}s`}
                                data-wow-duration="0.5s"
                              >
                                <div className="product-image-container">
                                  <img
                                    className="product-image"
                                    src={fixImgSrc(product.images)}
                                    alt={product.name}
                                    title={product.name}
                                    loading="lazy"
                                  />
                                </div>
                                <div className="product-info">
                                  <div className="product-category">
                                    {(product as any).category?.name ||
                                      (typeof (product as any).category ===
                                      "string"
                                        ? (product as any).category
                                        : "Sản phẩm tươi")}
                                  </div>
                                  <div className="product-name">
                                    {product.name}
                                  </div>
                                  <div className="product-price">
                                    {product.discount > 0 ? (
                                      <>
                                        <span className="text-decoration-line-through text-muted me-2">
                                          {formatPriceVND(product.price)}
                                        </span>
                                        <span className="text-danger fw-bold">
                                          {formatPriceVND(
                                            Math.round(
                                              product.price *
                                                (1 - product.discount / 100)
                                            )
                                          )}
                                        </span>
                                      </>
                                    ) : (
                                      <span className="fw-bold">
                                        {formatPriceVND(product.price)}
                                      </span>
                                    )}
                                  </div>
                                  <RatingStars rating={4.2} />
                                  <div className="product-description">
                                    {product.description}
                                  </div>
                                </div>
                                <div className="product-actions">
                                  <button
                                    className={`wishlist-btn ${
                                      wishlist.includes(product.id)
                                        ? "active"
                                        : ""
                                    }`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleToggleWishlist(product.id);
                                    }}
                                    disabled={wishlistLoading === product.id}
                                    title={
                                      wishlist.includes(product.id)
                                        ? "Bỏ thích"
                                        : "Thích"
                                    }
                                  >
                                    {wishlistLoading === product.id ? (
                                      <i className="fas fa-spinner fa-spin"></i>
                                    ) : (
                                      <i
                                        className={`fas fa-heart ${
                                          wishlist.includes(product.id)
                                            ? "text-danger"
                                            : ""
                                        }`}
                                      ></i>
                                    )}
                                  </button>
                                  <button
                                    className="add-to-cart-btn"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      handleAddToCart(product);
                                    }}
                                  >
                                    Add to cart
                                  </button>
                                  <button
                                    className="quick-view-btn"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleViewDetail(product);
                                    }}
                                    title="Xem chi tiết"
                                  >
                                    <i className="fas fa-eye"></i>
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            {/* Newsletter Banner */}
          </div>
          <div className="newsletter-banner">
            <div className="container">
              <div className="row align-items-center">
                <div className="col-lg-7 col-md-12">
                  <div className="newsletter-content">
                    <h1 className="title">
                      Ở nhà & nhận nhu cầu hàng ngày
                      <br />
                      từ cửa hàng của chúng tôi
                    </h1>
                    <p className="subtitle">
                      Mua sắm thông minh với{" "}
                      <span className="brand">Tạp Hoá Xanh</span>
                    </p>
                    <form className="newsletter-form">
                      <div className="input-group">
                        <span className="input-icon">
                          <i className="fa fa-envelope"></i>
                        </span>
                        <input
                          className="form-control"
                          type="email"
                          placeholder="Địa chỉ email của bạn"
                        />
                        <button className="btn-subscribe" type="submit">
                          Đăng ký
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
                <div className="col-lg-5 col-md-12">
                  <div className="newsletter-image position-relative">
                    <Image
                      className="girl-img floating"
                      src="/client/images/girl.png"
                      alt="Girl"
                      width={500}
                      height={400}
                      draggable={false}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
