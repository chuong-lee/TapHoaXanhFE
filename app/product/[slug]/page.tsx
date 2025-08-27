"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/hooks/useCart";
import Image from "next/image";
import api from "@/lib/axios";
import { ApiResponse } from "../page";

export interface Product {
  id: number;
  name: string;
  price: number;
  slug: string;
  images: string | string[];
  discount: number;
  description: string;
  categoryId?: number;
  category?: { id: number; name: string };
  brand?: { id: number; name: string };
  specifications?: any;
  reviews?: any[];
  avg_rating?: number;
  total_reviews?: number;
  rating?: number;
}

export interface GetDetailProduct {
  variant_name: string;
  variant_image: string;
  description: string;
  price: number;
}

export interface ProductVariant {
  id: number;
  variant_name: string;
  price_modifier: number;
  stock: number;
  productId: number;
}

function fixImgSrc(src: string | null | undefined): string {
  if (
    !src ||
    typeof src !== "string" ||
    !src.trim() ||
    src === "null" ||
    src === "undefined"
  )
    return "/client/images/product.png";
  src = src.toString().trim();
  if (src.startsWith("http")) return src;
  src = src.replace(/^\.\//, "");
  if (src.startsWith("/")) return src;
  if (src.startsWith("client/images/")) return "/" + src;
  if (src.startsWith("images/")) return "/" + src;
  return "/" + src;
}

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [product, setProduct] = useState<GetDetailProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState<"desc" | "profile" | "review">("desc");
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<number | null>(null);
  const [addToCartMessage, setAddToCartMessage] = useState("");
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  // Review form state
  const [reviewForm, setReviewForm] = useState({
    customerName: "",
    rating: 5,
    comment: "",
  });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");

  // Thêm hàm xử lý thêm vào giỏ hàng với thông báo
  // const handleAddToCart = async (
  //   product: Product,
  //   variant?: ProductVariant
  // ) => {
  //   try {
  //     setIsAddingToCart(true);
  //     setAddToCartMessage("");

  //     const finalPrice = variant
  //       ? (variant.price_modifier === 0
  //           ? product.price
  //           : product.price + variant.price_modifier) - product.discount
  //       : product.price - product.discount;

  //     const cartItem = {
  //       ...product,
  //       variant_id: variant?.id,
  //       variant_name: variant?.variant_name,
  //       price: finalPrice,
  //       stock: variant?.stock || 0,
  //       images: Array.isArray(product.images)
  //         ? product.images.join(",")
  //         : product.images,
  //     };

  //     addToCart(cartItem, quantity);

  //     setAddToCartMessage("✅ Đã thêm vào giỏ hàng thành công!");

  //     setTimeout(() => {
  //       setAddToCartMessage("");
  //     }, 3000);
  //   } catch (error) {
  //     console.error("Lỗi khi thêm vào giỏ hàng:", error);
  //     setAddToCartMessage("❌ Có lỗi xảy ra khi thêm vào giỏ hàng");

  //     setTimeout(() => {
  //       setAddToCartMessage("");
  //     }, 3000);
  //   } finally {
  //     setIsAddingToCart(false);
  //   }
  // };

  // Handle review form changes
  const handleReviewChange = (field: string, value: string | number) => {
    setReviewForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Handle review form submit

  // Lấy chi tiết sản phẩm

  useEffect(() => {
    const getApifromBE = async () => {
      try {
        setLoading(true);
        const encodedSlug = encodeURIComponent(slug);
        console.log(1111, encodedSlug);

        const response = await api.get<ApiResponse<GetDetailProduct | any>>(
          `products/slug/${encodedSlug}`
        );

        // Chuẩn hóa dữ liệu: hỗ trợ cả dạng { data: ... } và trả về mảng trực tiếp
        const raw = (response as any)?.data;
        const payload =
          raw && typeof raw === "object" && "data" in raw ? raw.data : raw;

        if (Array.isArray(payload)) {
          // Nếu API trả về mảng biến thể, khởi tạo product từ phần tử đầu tiên
          if (payload.length === 0) {
            setProduct(null);
          } else {
            const first = payload[0] || {};
            // Lưu danh sách biến thể nếu có các trường tương ứng
            try {
              const mappedVariants = payload
                .map((v: any, index: number) => ({
                  id: v.id ?? index + 1,
                  variant_name:
                    v.variant_name ?? v.name ?? `Variant ${index + 1}`,
                  price_modifier: Number(v.price_modifier ?? 0) || 0,
                  stock: Number(v.stock ?? v.quantity ?? 0) || 0,
                  productId: Number(v.productId ?? 0) || 0,
                }))
                .filter((v: any) => !!v.variant_name);
              setVariants(mappedVariants);
              if (mappedVariants.length > 0) {
                setSelectedVariant(mappedVariants[0].id);
              }
            } catch (_) {
              // Bỏ qua nếu không map được
            }

            setProduct({
              variant_name: first.variant_name ?? first.name ?? "",
              variant_image: first.variant_image ?? first.product_image ?? "",
              description: first.description ?? "",
              // Nếu không có giá gốc thì gán 0 để tránh lỗi tính toán
              price: Number(first.price ?? 0) || 0,
            });
            // Ảnh đầu tiên nếu có
            const firstImg = (first.variant_image || first.product_image || "")
              ?.toString()
              .split(",")
              .map((s: string) => s.trim())
              .filter((s: string) => !!s)[0];
            setSelectedImage(firstImg || null);
          }
        } else {
          setProduct(payload as GetDetailProduct);
        }
      } catch (error) {
        console.log("Loi", error);
      } finally {
        setLoading(false);
      }
    };
    getApifromBE();
  }, [slug]);

  // // Lấy biến thể sản phẩm
  // useEffect(() => {
  //   if (!product) return;

  //   const fetchVariants = async () => {
  //     try {
  //       console.log("🔍 Lấy variants cho product:", product.name);

  //       const variantRes = await fetch(
  //         `/api/product-variant?productId=${product.id}`
  //       );
  //       const variantData = await variantRes.json();
  //       const variants =
  //         variantData.success && Array.isArray(variantData.data)
  //           ? variantData.data
  //           : [];
  //       setVariants(variants);
  //       console.log("📦 Variants:", variants.length);

  //       // Tự động chọn variant đầu tiên nếu có
  //       if (variants.length > 0 && !selectedVariant) {
  //         setSelectedVariant(variants[0].id);
  //       }
  //     } catch (error) {
  //       console.error("🚨 Lỗi fetch variants:", error);
  //       setVariants([]);
  //     }
  //   };

  //   fetchVariants();
  // }, [product, selectedVariant]);

  if (loading)
    return (
      <div className="container main-content py-4" style={{ paddingTop: 110 }}>
        <div className="row">
          <div className="col-md-5">
            <div className="placeholder-glow">
              <div
                className="placeholder"
                style={{ width: "100%", height: 400 }}
              ></div>
            </div>
          </div>
          <div className="col-md-7">
            <div className="placeholder-glow">
              <div className="placeholder col-6 mb-3"></div>
              <div className="placeholder col-8 mb-2"></div>
              <div className="placeholder col-4 mb-3"></div>
              <div className="placeholder col-12 mb-2"></div>
              <div className="placeholder col-5"></div>
            </div>
          </div>
        </div>
      </div>
    );

  if (!product)
    return (
      <div className="container main-content py-4" style={{ paddingTop: 110 }}>
        <div className="alert alert-danger">
          <h4>Không tìm thấy sản phẩm</h4>
          <p>Sản phẩm có thể đã bị xóa hoặc URL không chính xác.</p>
          <Link href="/" className="btn btn-primary">
            Về trang chủ
          </Link>
        </div>
      </div>
    );

  const getSelectedPrice = () => {
    const variant = variants.find((v) => v.id === selectedVariant);
    const priceModifier = variant?.price_modifier || 0;
    const basePrice =
      priceModifier === 0 ? product.price : product.price + priceModifier;
    const finalPrice = basePrice - 10;
    return finalPrice;
  };

  const totalPrice = getSelectedPrice() * quantity;

  return (
    <>
      {/* Breadcrumb Section */}
      <div className="breadcrumb-section">
        <div className="container">
          <div className="row">
            <div className="col-12">
              <nav aria-label="breadcrumb">
                <ol className="breadcrumb">
                  <li className="breadcrumb-item">
                    <Link href="/" className="text-decoration-none">
                      <i className="fas fa-home me-1"></i>
                      Trang chủ
                    </Link>
                  </li>
                  <li className="breadcrumb-item">
                    <Link href="/product" className="text-decoration-none">
                      Sản phẩm
                    </Link>
                  </li>
                  <li className="breadcrumb-item active" aria-current="page">
                    {product?.variant_name || "Chi tiết sản phẩm"}
                  </li>
                </ol>
              </nav>
            </div>
          </div>
        </div>
      </div>

      <div className="container main-content py-4" style={{ paddingTop: 110 }}>
        <div className="row">
          {/* Left: Product Images */}
          <div className="col-md-5">
            <div className="border rounded p-2 bg-white">
              <Image
                src={fixImgSrc(selectedImage)}
                alt={product.variant_name}
                width={400}
                height={400}
                className="rounded w-100"
              />
            </div>
            <div className="d-flex gap-2 mt-3">
              {(() => {
                let imgs = Array.isArray(product.variant_image)
                  ? product.variant_image
                  : typeof product.variant_image === "string"
                  ? product.variant_image.split(",")
                  : [];
                imgs = imgs
                  .map((img) => (typeof img === "string" ? img.trim() : ""))
                  .filter(
                    (img) =>
                      !!img &&
                      img !== "null" &&
                      img !== "undefined" &&
                      img !== ""
                  );

                if (imgs.length === 0) {
                  return <div className="text-muted">Không có ảnh</div>;
                }
                if (imgs.length < 3) {
                  imgs = [...imgs];
                  while (imgs.length < 3) imgs.push(imgs[0]);
                }
                return imgs.slice(0, 3).map((img: string, index: number) => {
                  const safeImg = fixImgSrc(img);
                  if (
                    !safeImg ||
                    typeof safeImg !== "string" ||
                    safeImg === "null" ||
                    safeImg === "undefined" ||
                    safeImg.trim() === ""
                  ) {
                    return null;
                  }
                  return (
                    <Image
                      key={index}
                      src={safeImg}
                      alt={`Ảnh nhỏ ${index}`}
                      width={60}
                      height={60}
                      className={`border rounded product-thumb${
                        selectedImage === img ? " selected" : ""
                      }`}
                      onClick={() =>
                        setSelectedImage(img && img.trim() ? img : null)
                      }
                    />
                  );
                });
              })()}
            </div>
          </div>

          {/* Right: Product Info & Purchase Card */}
          <div className="col-md-7">
            <div className="row">
              {/* Left part of right column: Info */}
              <div className="col-md-7">
                <h4 className="mb-1">{product.variant_name}</h4>
                <div
                  style={{
                    fontSize: 16,
                    color: "#555",
                    fontStyle: "italic",
                    lineHeight: 1.7,
                    marginBottom: 12,
                  }}
                  dangerouslySetInnerHTML={{
                    __html: product.description.replace(/\\n/g, "<br />"),
                  }}
                />
                <div className="mb-2">
                  <span className="text-success fw-bold">
                    MIỄN PHÍ GIAO HÀNG
                  </span>
                  <span className="text-danger ms-3 fw-bold">
                    QUÀ TẶNG MIỄN PHÍ
                  </span>
                </div>

                {/* Chọn biến thể - CẢI THIỆN */}
                <div className="mb-3">
                  <span className="fw-bold">CHỌN PHIÊN BẢN:</span>
                  <div className="d-flex flex-wrap gap-2 mt-1">
                    {Array.isArray(variants) && variants.length > 0 ? (
                      variants.map((v) => (
                        <label
                          key={v.id}
                          className={`btn option-btn${
                            v.id === selectedVariant ? " active" : ""
                          } ${
                            v.stock <= 0 ? "disabled" : ""
                          } rounded-3 px-3 py-2`}
                          style={{
                            minWidth: 120,
                            border:
                              v.id === selectedVariant
                                ? "2px solid #22c55e"
                                : "1px solid #ddd",
                            backgroundColor:
                              v.id === selectedVariant ? "#f0fdf4" : "#fff",
                            color: v.stock <= 0 ? "#999" : "#333",
                            cursor: v.stock <= 0 ? "not-allowed" : "pointer",
                            opacity: v.stock <= 0 ? 0.6 : 1,
                          }}
                        >
                          <input
                            type="radio"
                            name="variant"
                            value={v.id}
                            checked={v.id === selectedVariant}
                            onChange={() =>
                              v.stock > 0 && setSelectedVariant(v.id)
                            }
                            className="d-none"
                            disabled={v.stock <= 0}
                          />
                          <div className="fw-bold">{v.variant_name}</div>
                          <div className="fw-bold text-success">
                            {v.price_modifier > 0
                              ? `+${v.price_modifier.toLocaleString()}₫`
                              : "Giá gốc"}
                          </div>
                          <div
                            className={`small ${
                              v.stock > 0 ? "text-success" : "text-danger"
                            }`}
                          >
                            {v.stock > 0
                              ? `Còn ${v.stock} sản phẩm`
                              : "Hết hàng"}
                          </div>
                        </label>
                      ))
                    ) : (
                      <div className="text-muted p-3 border rounded">
                        <i className="fas fa-info-circle me-2"></i>
                        Sản phẩm này không có phiên bản khác
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-light rounded p-3 mb-3">
                  <ul className="mb-2">
                    <li>
                      Mua <span className="text-success fw-bold">02</span> hộp
                      tặng{" "}
                      <a href="#" className="text-primary">
                        Khay Snack
                      </a>
                    </li>
                    <li>
                      Mua <span className="text-success fw-bold">04</span> hộp
                      tặng{" "}
                      <a href="#" className="text-primary">
                        Đồ chơi lắp ráp
                      </a>
                    </li>
                  </ul>
                  <div className="text-secondary mb-2" style={{ fontSize: 14 }}>
                    Khuyến mãi kết thúc lúc:{" "}
                    <span className="fw-bold">9h00 tối, 25/5/2024</span>
                  </div>
                </div>
              </div>

              {/* Right part of right column: Purchase Card */}
              <div className="col-md-5">
                <div
                  className="card shadow-sm p-3"
                  style={{ borderRadius: 12 }}
                >
                  {/* Hiển thị giá - CẢI THIỆN */}
                  <div className="mb-3">
                    {variants.length > 0 ? (
                      selectedVariant ? (
                        <div>
                          <div className="fs-2 fw-bold text-dark">
                            {totalPrice.toLocaleString("vi-VN", {
                              style: "currency",
                              currency: "VND",
                            })}
                          </div>
                          {product.price > 0 && (
                            <div className="text-muted text-decoration-line-through">
                              {(
                                (product.price +
                                  (variants.find(
                                    (v) => v.id === selectedVariant
                                  )?.price_modifier || 0)) *
                                quantity
                              ).toLocaleString("vi-VN", {
                                style: "currency",
                                currency: "VND",
                              })}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div>
                          <div className="text-muted" style={{ fontSize: 18 }}>
                            Vui lòng chọn phiên bản
                          </div>
                          <div className="text-success small">
                            Giá từ:{" "}
                            {(product.price - 10).toLocaleString("vi-VN", {
                              style: "currency",
                              currency: "VND",
                            })}
                          </div>
                        </div>
                      )
                    ) : (
                      <div>
                        <div className="fs-2 fw-bold text-dark">
                          {((product.price - 10) * quantity).toLocaleString(
                            "vi-VN",
                            {
                              style: "currency",
                              currency: "VND",
                            }
                          )}
                        </div>
                        {product.price > 0 && (
                          <div className="text-muted text-decoration-line-through">
                            {(product.price * quantity).toLocaleString(
                              "vi-VN",
                              { style: "currency", currency: "VND" }
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="my-3">
                    <span className="badge bg-success bg-opacity-10 text-success me-2">
                      <i className="bi bi-check-circle-fill"></i> Còn hàng
                    </span>
                  </div>

                  {(selectedVariant || variants.length === 0) && (
                    <div className="d-flex align-items-center mb-3">
                      <button
                        className="btn btn-light border rounded-pill px-3"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      >
                        -
                      </button>
                      <span className="mx-3 fs-5 fw-bold">{quantity}</span>
                      <button
                        className="btn btn-light border rounded-pill px-3"
                        onClick={() => setQuantity((q) => q + 1)}
                      >
                        +
                      </button>
                    </div>
                  )}

                  {/* Hiển thị thông báo thêm vào giỏ hàng */}
                  {addToCartMessage && (
                    <div
                      className={`alert ${
                        addToCartMessage.includes("✅")
                          ? "alert-success"
                          : "alert-danger"
                      } mb-3`}
                    >
                      {addToCartMessage}
                    </div>
                  )}

                  {variants.length > 0 ? (
                    <>
                      <button
                        className="btn w-100 mb-2 fw-bold"
                        style={{
                          background: "#22c55e",
                          color: "#fff",
                          borderRadius: 8,
                          fontWeight: 600,
                        }}
                        // onClick={() => {
                        //   if (!selectedVariant) return;
                        //   const variant = variants.find(
                        //     (v) => v.id === selectedVariant
                        //   );
                        //   handleAddToCart(product, variant);
                        // }}
                        disabled={!selectedVariant || isAddingToCart}
                      >
                        {isAddingToCart ? (
                          <>
                            <span
                              className="spinner-border spinner-border-sm me-2"
                              role="status"
                              aria-hidden="true"
                            ></span>
                            Đang thêm...
                          </>
                        ) : (
                          "Thêm vào giỏ hàng"
                        )}
                      </button>
                      <button
                        className="btn w-100 mb-3 fw-bold"
                        style={{
                          background: "#fb923c",
                          color: "#fff",
                          borderRadius: 8,
                          fontWeight: 600,
                        }}
                        disabled={!selectedVariant}
                      >
                        Mua với PayPal
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="btn w-100 mb-2 fw-bold"
                        style={{
                          background: "#22c55e",
                          color: "#fff",
                          borderRadius: 8,
                          fontWeight: 600,
                        }}
                        // onClick={() => handleAddToCart(product)}
                        disabled={isAddingToCart}
                      >
                        {isAddingToCart ? (
                          <>
                            <span
                              className="spinner-border spinner-border-sm me-2"
                              role="status"
                              aria-hidden="true"
                            ></span>
                            Đang thêm...
                          </>
                        ) : (
                          "Thêm vào giỏ hàng"
                        )}
                      </button>
                      <button
                        className="btn w-100 mb-3 fw-bold"
                        style={{
                          background: "#fb923c",
                          color: "#fff",
                          borderRadius: 8,
                          fontWeight: 600,
                        }}
                      >
                        Mua với PayPal
                      </button>
                    </>
                  )}

                  <div className="d-flex justify-content-between text-sm">
                    <a href="#" className="text-decoration-none text-success">
                      Đã thêm vào yêu thích
                    </a>
                    <a href="#" className="text-decoration-none text-muted">
                      So sánh
                    </a>
                  </div>
                  <hr />
                  <div className="mb-2">
                    <img
                      src="/images/safe-checkout.png"
                      alt="Thanh toán an toàn"
                      style={{ height: 24 }}
                    />
                  </div>
                  <div className="mb-2 fw-bold">
                    Đặt hàng nhanh 24/7
                    <br />
                    <span className="fw-normal">(025) 3886 25 16</span>
                  </div>
                  <div className="mb-2">
                    <i className="bi bi-truck"></i> Giao từ{" "}
                    <a href="#" className="text-decoration-none">
                      Việt Nam
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-5">
          <ul className="nav nav-tabs">
            <li className="nav-item">
              <button
                className={`nav-link${tab === "desc" ? " active" : ""}`}
                onClick={() => setTab("desc")}
              >
                Mô tả
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link${tab === "profile" ? " active" : ""}`}
                onClick={() => setTab("profile")}
              >
                Thông số
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link${tab === "review" ? " active" : ""}`}
                onClick={() => setTab("review")}
              >
                Đánh giá
              </button>
            </li>
          </ul>
          <div className="border border-top-0 p-4 bg-white">
            {tab === "desc" && (
              <>
                <h5 className="fw-bold text-success">
                  <i className="fas fa-file-text me-2"></i>MÔ TẢ SẢN PHẨM
                </h5>
                <div className="description-content mb-4">
                  <p className="fs-6 lh-lg">{product.description}</p>
                  <div className="mt-3">
                    <h6 className="fw-bold text-success">Đặc điểm nổi bật:</h6>
                    <ul className="list-unstyled">
                      <li>
                        <i className="fas fa-check text-success me-2"></i>Chất
                        lượng cao, đảm bảo an toàn thực phẩm
                      </li>
                      <li>
                        <i className="fas fa-check text-success me-2"></i>Đóng
                        gói tiêu chuẩn, bảo quản tốt
                      </li>
                      <li>
                        <i className="fas fa-check text-success me-2"></i>Nguồn
                        gốc xuất xứ rõ ràng
                      </li>
                      <li>
                        <i className="fas fa-check text-success me-2"></i>Giá cả
                        hợp lý, phù hợp với chất lượng
                      </li>
                    </ul>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
