"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import api from "@/lib/axios";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import locationService, {
  MappedProvince,
  MappedDistrict,
  MappedWard,
} from "../lib/locationService";
import { useVouchers, Voucher } from "@/hooks/useVouchers";
import { useDefaultAddress } from "@/hooks/useDefaultAddress";
import { useAddresses } from "@/hooks/useAddresses";
import VoucherDropdown from "@/components/ui/VoucherDropdown";

type CartItem = {
  id: number;
  name: string;
  price: number;
  quantity: number;
  slug: string;
  images: string;
  discount: number;
  description: string;
  variant_id?: number;
  variant_name?: string;
  stock?: number;
};

// Interface cho API response
interface CartItemAPI {
  id: number;
  quantity: number;
  price: number;
  product_variant: {
    id: number;
    variant_name: string;
    image_url?: string;
    product: {
      id: number;
      name: string;
      slug: string;
      images: string;
      discount: number;
      description: string;
    };
  } | null;
}

function CheckoutPage() {
  const { profile } = useAuth();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [form, setForm] = useState({
    fullName: "",
    address: "",
    address2: "",
    city: "",
    cityCode: "",
    state: "",
    stateCode: "",
    zip: "",

    phone: "",
    email: "",
    createAccount: false,
    shipToDifferent: false,
    notes: "",
    agree: false,
    payment: "",
    voucher: "",
  });

  // Location data states
  const [provinces, setProvinces] = useState<MappedProvince[]>([]);
  const [districts, setDistricts] = useState<MappedDistrict[]>([]);
  const [wards, setWards] = useState<MappedWard[]>([]);
  const [locationLoading, setLocationLoading] = useState({
    provinces: false,
    districts: false,
    wards: false,
  });

  // Debug log for provinces state

  // Voucher states removed - now using useVouchers hook
  const router = useRouter();
  const [errorFields, setErrorFields] = useState<string[]>([]);
  const [selectedVoucher, setSelectedVoucher] = useState<Voucher | null>(null);
  const {
    vouchers,
    loading: vouchersLoading,
    error: vouchersError,
  } = useVouchers();
  const { address: defaultAddress, loading: addressLoading } =
    useDefaultAddress();
  const { addresses, loading: addressesLoading } = useAddresses();
  const [showSuccess, setShowSuccess] = useState(false);
  const [showAddressSelector, setShowAddressSelector] = useState(false);

  // SePay payment states
  const [sepayPaymentData, setSepayPaymentData] = useState<any>(null);
  const [sepayLoading, setSepayLoading] = useState(false);
  const [sepayError, setSepayError] = useState<string | null>(null);
  const [showSepayQR, setShowSepayQR] = useState(false);

  useEffect(() => {
    const selected = localStorage.getItem("cart_selected");
    if (!selected || JSON.parse(selected).length === 0) {
      window.location.href = "/cart";
    }
    // Ưu tiên lấy sản phẩm đã chọn (cart_selected), nếu không có thì lấy toàn bộ cart_local
    if (selected) {
      try {
        setCart(JSON.parse(selected));
      } catch {
        setCart([]);
      }
    } else {
      const local = localStorage.getItem("cart_local");
      if (local) {
        try {
          setCart(JSON.parse(local));
        } catch {
          setCart([]);
        }
      }
    }
  }, []);

  // Voucher loading is now handled by useVouchers hook

  useEffect(() => {
    const voucherStr = localStorage.getItem("selectedVoucher");
    if (voucherStr) {
      setSelectedVoucher(JSON.parse(voucherStr));
    }
  }, []);

  // Auto-fill form with user profile data and default address if user is logged in
  useEffect(() => {
    if (profile) {
      setForm((f) => ({
        ...f,
        fullName: profile.name || "",
        email: profile.email || "",
        phone: profile.phone || "",
        // Auto-fill address if available from profile
        address: profile.address?.street || f.address || "",
        address2: f.address2 || "",
        city: profile.address?.city || f.city || "",
        state: profile.address?.district || f.state || "",
        zip: f.zip || "",
        payment: "", // Luôn reset về trống
      }));
    } else {
      // Fallback to saved checkout data if user is not logged in
      const saved = localStorage.getItem("checkout_user_info");
      if (saved) {
        const savedData = JSON.parse(saved);
        setForm((f) => ({
          ...f,
          ...savedData,
          payment: "", // Luôn reset về trống
        }));
      }
    }
  }, [profile]);

  // Auto-fill form with default address when available
  useEffect(() => {
    if (defaultAddress && !addressLoading) {
      setForm((f) => ({
        ...f,
        address: defaultAddress.street || f.address,
        city: defaultAddress.city || f.city,
        state: defaultAddress.district || f.state,
        zip: defaultAddress.ward || f.zip,
      }));
    }
  }, [defaultAddress, addressLoading]);

  // Auto-map location codes when user has address (from profile or default address)
  useEffect(() => {
    const addressToMap = defaultAddress || profile?.address;

    if (addressToMap && provinces.length > 0) {
      // Find province by name
      const province = provinces.find(
        (p) =>
          p.name.toLowerCase().includes(addressToMap.city.toLowerCase()) ||
          addressToMap.city.toLowerCase().includes(p.name.toLowerCase())
      );

      if (province) {
        setForm((f) => ({
          ...f,
          cityCode: province.code.toString(),
          city: province.name,
        }));

        // Load districts for this province
        locationService
          .getDistrictsByProvince(province.code)
          .then((districtsData) => {
            setDistricts(districtsData);

            // Find district by name
            const district = districtsData.find(
              (d) =>
                d.name
                  .toLowerCase()
                  .includes(addressToMap.district.toLowerCase()) ||
                addressToMap.district
                  .toLowerCase()
                  .includes(d.name.toLowerCase())
            );

            if (district) {
              setForm((f) => ({
                ...f,
                stateCode: district.code.toString(),
                state: district.name,
              }));

              // Load wards for this district
              locationService
                .getWardsByDistrict(district.code)
                .then((wardsData) => {
                  setWards(wardsData);

                  // Try to find ward by name or use first one
                  const ward =
                    wardsData.find(
                      (w) =>
                        w.name
                          .toLowerCase()
                          .includes(addressToMap.ward?.toLowerCase() || "") ||
                        (addressToMap.ward &&
                          addressToMap.ward
                            .toLowerCase()
                            .includes(w.name.toLowerCase()))
                    ) || wardsData[0];

                  if (ward) {
                    setForm((f) => ({
                      ...f,
                      zip: ward.name,
                    }));
                  }
                });
            }
          });
      }
    }
  }, [profile, defaultAddress, provinces]);

  // Đảm bảo payment luôn trống khi vào trang checkout
  useEffect(() => {
    setForm((f) => ({
      ...f,
      payment: "", // Luôn reset về trống
    }));
  }, []);

  // Load danh sách tỉnh/thành phố khi component mount
  useEffect(() => {
    const loadProvinces = async () => {
      setLocationLoading((prev) => ({ ...prev, provinces: true }));
      try {
        const provincesData = await locationService.getProvinces();

        setProvinces(provincesData);
      } catch (error) {
        console.error(" Error loading provinces:", error);
      } finally {
        setLocationLoading((prev) => ({ ...prev, provinces: false }));
      }
    };

    loadProvinces();
  }, []);

  // Load danh sách huyện/quận khi chọn tỉnh
  useEffect(() => {
    const loadDistricts = async () => {
      if (form.cityCode) {
        setLocationLoading((prev) => ({ ...prev, districts: true }));
        setDistricts([]);
        setWards([]);
        setForm((prev) => ({ ...prev, state: "", stateCode: "", zip: "" }));

        try {
          const districtsData = await locationService.getDistrictsByProvince(
            parseInt(form.cityCode)
          );
          setDistricts(districtsData);
        } catch (error) {
          console.error("Error loading districts:", error);
        } finally {
          setLocationLoading((prev) => ({ ...prev, districts: false }));
        }
      } else {
        setDistricts([]);
        setWards([]);
      }
    };

    loadDistricts();
  }, [form.cityCode]);

  // Load danh sách xã/phường khi chọn huyện
  useEffect(() => {
    const loadWards = async () => {
      if (form.stateCode) {
        setLocationLoading((prev) => ({ ...prev, wards: true }));
        setWards([]);
        setForm((prev) => ({ ...prev, zip: "" }));

        try {
          const wardsData = await locationService.getWardsByDistrict(
            parseInt(form.stateCode)
          );
          setWards(wardsData);
        } catch (error) {
          console.error("Error loading wards:", error);
        } finally {
          setLocationLoading((prev) => ({ ...prev, wards: false }));
        }
      } else {
        setWards([]);
      }
    };

    loadWards();
  }, [form.stateCode]);

  // Tính tổng tiền
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  let discount = 0;
  if (selectedVoucher && subtotal >= selectedVoucher.min_order_value) {
    if (selectedVoucher.type === "percentage") {
      discount = (subtotal * selectedVoucher.max_discount) / 100;
    } else {
      discount = selectedVoucher.max_discount;
    }
  }
  const shipping = subtotal > 300000 ? 0 : 15000;
  // Đảm bảo total không âm
  const total = Math.max(0, subtotal - discount + shipping);

  const requiredFields = [
    { key: "fullName", label: "Họ và tên" },
    { key: "address", label: "Địa chỉ" },
    { key: "city", label: "Tỉnh/Thành phố" },
    { key: "state", label: "Huyện/Quận" },
    { key: "zip", label: "Xã/Thị trấn" },
    { key: "phone", label: "Số điện thoại" },
    { key: "email", label: "Email" },
  ];

  // Handlers for location selection
  const handleProvinceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedCode = e.target.value;
    const selectedProvince = provinces.find(
      (p) => p.code.toString() === selectedCode
    );

    setForm((prev) => ({
      ...prev,
      cityCode: selectedCode,
      city: selectedProvince ? selectedProvince.name : "",
      state: "",
      stateCode: "",
      zip: "",
    }));
  };

  const handleDistrictChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedCode = e.target.value;
    const selectedDistrict = districts.find(
      (d) => d.code.toString() === selectedCode
    );

    setForm((prev) => ({
      ...prev,
      stateCode: selectedCode,
      state: selectedDistrict ? selectedDistrict.name : "",
      zip: "",
    }));
  };

  const handleWardChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedCode = e.target.value;
    const selectedWard = wards.find((w) => w.code.toString() === selectedCode);

    setForm((prev) => ({
      ...prev,
      zip: selectedWard ? selectedWard.name : "",
    }));
  };

  // Handle selecting address from saved addresses
  const handleSelectAddress = (selectedAddress: any) => {
    setForm((prev) => ({
      ...prev,
      address: selectedAddress.street,
      city: selectedAddress.city,
      state: selectedAddress.district,
      zip: selectedAddress.ward || "",
    }));

    // Auto-map location codes for the selected address
    if (provinces.length > 0) {
      const province = provinces.find(
        (p) =>
          p.name.toLowerCase().includes(selectedAddress.city.toLowerCase()) ||
          selectedAddress.city.toLowerCase().includes(p.name.toLowerCase())
      );

      if (province) {
        setForm((prev) => ({
          ...prev,
          cityCode: province.code.toString(),
        }));

        // Load districts for this province
        locationService
          .getDistrictsByProvince(province.code)
          .then((districtsData) => {
            setDistricts(districtsData);

            const district = districtsData.find(
              (d) =>
                d.name
                  .toLowerCase()
                  .includes(selectedAddress.district.toLowerCase()) ||
                selectedAddress.district
                  .toLowerCase()
                  .includes(d.name.toLowerCase())
            );

            if (district) {
              setForm((prev) => ({
                ...prev,
                stateCode: district.code.toString(),
              }));

              // Load wards for this district
              locationService
                .getWardsByDistrict(district.code)
                .then((wardsData) => {
                  setWards(wardsData);
                });
            }
          });
      }
    }

    setShowAddressSelector(false);
  };

  // Kiểm tra xem đã nhập đầy đủ thông tin nhận hàng chưa
  const isShippingInfoComplete = () => {
    return requiredFields.every((field) => {
      const value = form[field.key as keyof typeof form];
      return value && value.toString().trim() !== "";
    });
  };

  // Create SePay payment
  const createSepayPayment = async () => {
    setSepayLoading(true);
    setSepayError(null);

    try {
      const orderId = `ORDER_${Date.now()}_${Math.random()
        .toString(36)
        .substr(2, 9)}`;

      const response = await fetch("/api/payment/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderId,
          amount: total,
          description: `Thanh toán đơn hàng ${orderId}`,
          customerName: form.fullName,
          customerEmail: form.email,
          customerPhone: form.phone,
        }),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || "Failed to create payment");
      }

      setSepayPaymentData(result.data);
      setShowSepayQR(true);

      // Start polling for payment status
      pollSepayPaymentStatus(result.data.transaction_id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      setSepayError(errorMessage);
    } finally {
      setSepayLoading(false);
    }
  };

  // Poll SePay payment status
  const pollSepayPaymentStatus = async (transactionId: string) => {
    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch(`/api/payment/status/${transactionId}`);
        const result = await response.json();

        if (result.success) {
          const status = result.data.status;

          if (status === "success") {
            clearInterval(pollInterval);
            // Payment successful - proceed with order creation
            await handleOrderWithPayment(transactionId);
          } else if (status === "failed" || status === "expired") {
            clearInterval(pollInterval);
            setSepayError(`Payment ${status}`);
          }
        }
      } catch (err) {
        console.error("Error polling payment status:", err);
      }
    }, 3000); // Poll every 3 seconds

    // Stop polling after 15 minutes
    setTimeout(() => {
      clearInterval(pollInterval);
      if (sepayPaymentData?.status === "pending") {
        setSepayError("Payment expired");
      }
    }, 15 * 60 * 1000);
  };

  // Create order with payment
  const handleOrderWithPayment = async (transactionId: string) => {
    // This will be called after successful payment
    await handleOrder(new Event("submit") as any, transactionId);
  };

  const handleOrder = async (
    e: React.FormEvent,
    paymentTransactionId?: string
  ) => {
    e.preventDefault();
    // Bỏ validation form - cho phép đặt hàng mà không cần nhập thông tin
    setErrorFields([]);
    try {
      // Lấy token từ localStorage để xác định user đã đăng nhập
      const token =
        localStorage.getItem("token") || localStorage.getItem("access_token");

      console.log("=== DEBUG TOKEN ===");
      console.log("Token from localStorage:", token);

      // Decode JWT token để xem payload
      if (token) {
        try {
          const payload = JSON.parse(atob(token.split(".")[1]));
          console.log("Token payload:", payload);
          console.log("User ID from token (sub):", payload.sub);
          console.log("User ID from token (id):", payload.id);
          console.log("User ID from token (userId):", payload.userId);
        } catch (error) {
          console.log("Error decoding token:", error);
        }
      }

      // Kiểm tra xem có token không
      if (!token) {
        alert("Vui lòng đăng nhập để đặt hàng");
        router.push("/login");
        return;
      }

      // Lấy cartItemIds từ cart đã chọn - đảm bảo là số nguyên
      const cartItemIds = cart.map((item) => parseInt(item.id.toString()));

      console.log("Cart items:", cart);
      console.log("Cart item IDs:", cartItemIds);

      // Tạo đơn hàng với API mới
      const orderRequestData: any = {
        cartItemIds: cartItemIds,
        note: form.notes || "",
        paymentId: form.payment === "ewallet" ? "vnpay" : form.payment || "COD",
      };

      // Chỉ thêm voucherId nếu có voucher được chọn
      if (selectedVoucher?.id) {
        orderRequestData.voucherId = selectedVoucher.id;
      }

      console.log("Creating order with data:", orderRequestData);
      console.log("Request headers:", {
        Authorization: `Bearer ${token}`,
      });

      // Gửi request tạo đơn hàng
      const orderResponse = await api.post(
        "/order/from-cart",
        orderRequestData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Request data that was sent:", orderRequestData);
      console.log("Token used:", token);

      console.log("Order created:", orderResponse.data);
      const orderResponseData = orderResponse.data as any;
      const orderId = orderResponseData.id; // Lấy orderId từ response

      // Nếu là thanh toán online (ewallet), gọi API payment
      if (form.payment === "ewallet" && orderId) {
        console.log("Creating payment for order:", orderId);

        const paymentData = {
          orderId: orderId,
        };

        const paymentResponse = await api.post(
          "/payment/create-payment",
          paymentData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        console.log("Payment created:", paymentResponse.data);
        const paymentResponseData = paymentResponse.data as any;

        // Chuyển hướng đến trang thanh toán hoặc hiển thị QR code
        if (paymentResponseData.paymentUrl) {
          // Lưu thông tin đơn hàng để callback có thể sử dụng
          localStorage.setItem(
            "pending_payment_order",
            JSON.stringify({
              orderId: orderId,
              paymentData: paymentResponseData,
            })
          );

          // Chuyển hướng đến trang thanh toán VNPay
          window.location.href = paymentResponseData.paymentUrl;
        } else {
          // Xử lý hiển thị QR code hoặc thông báo khác
          alert(
            "Đã tạo thanh toán thành công. Vui lòng kiểm tra email hoặc trang thanh toán."
          );
        }
      } else {
        // Nếu là COD hoặc đơn hàng miễn phí, xử lý như cũ
        const cartLocal = JSON.parse(
          localStorage.getItem("cart_local") || "[]"
        ) as CartItem[];
        const cartSelected = JSON.parse(
          localStorage.getItem("cart_selected") || "[]"
        ) as CartItem[];
        const updatedCart = cartLocal.filter(
          (item: CartItem) =>
            !cartSelected.some(
              (sel: CartItem) =>
                sel.id === item.id && sel.variant_id === item.variant_id
            )
        );
        localStorage.setItem("cart_local", JSON.stringify(updatedCart));
        localStorage.removeItem("cart_selected");
        localStorage.setItem("checkout_user_info", JSON.stringify(form));
        setShowSuccess(true);
        setTimeout(() => {
          setShowSuccess(false);
          window.location.href = "/profile?tab=orders";
        }, 1500);
      }
    } catch (err: unknown) {
      console.error("Order error:", err);
      const errorMessage =
        err instanceof Error ? err.message : "Lỗi không xác định";
      const apiError = (
        err as { response?: { data?: { error?: string; message?: string } } }
      )?.response?.data;
      const statusCode = (err as { response?: { status?: number } })?.response
        ?.status;

      console.error("=== ERROR DETAILS ===");
      console.error("Status code:", statusCode);
      console.error("API Error response:", apiError);
      console.error("Full error object:", err);

      alert(
        "Có lỗi khi đặt hàng: " +
          (apiError?.error || apiError?.message || errorMessage) +
          (statusCode ? ` (${statusCode})` : "")
      );
    }
  };

  // Cập nhật danh sách phương thức thanh toán
  const paymentMethods = [
    {
      id: "cod",
      name: "Thanh toán khi nhận hàng (COD)",
      icon: "fas fa-money-bill-wave",
      color: "primary",
    },
    {
      id: "bank_transfer",
      name: "Chuyển khoản Vietcombank",
      icon: "fas fa-university",
      color: "success",
    },
    {
      id: "vnpay",
      name: "Thanh toán qua VNPay",
      icon: "fab fa-vnpay",
      color: "info",
    },
  ];

  return (
    <>
      {showSuccess && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.15)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 16,
              padding: "40px 48px",
              boxShadow: "0 4px 32px rgba(0,0,0,0.12)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
            }}
          >
            <div style={{ fontSize: 60, color: "#22c55e", marginBottom: 8 }}>
              <i className="fa-solid fa-circle-check"></i>
            </div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 700,
                color: "#22c55e",
                textAlign: "center",
              }}
            >
              Đã đặt hàng thành công
            </div>
          </div>
        </div>
      )}
      <main className="main-content">
        {/* Breadcrumb Section */}
        <div className="breadcrumb-section">
          <div className="container">
            <h3 className="text-center">Thanh Toán</h3>
            <nav aria-label="breadcrumb">
              <ol className="breadcrumb mb-0">
                <li className="breadcrumb-item">
                  <Link href="/">Trang Chủ</Link>
                </li>
                <li className="breadcrumb-item">
                  <Link href="/cart">Giỏ Hàng</Link>
                </li>
                <li className="breadcrumb-item active" aria-current="page">
                  Thanh Toán
                </li>
              </ol>
            </nav>
          </div>
        </div>

        <div className="container py-4">
          <div className="row">
            {/* Cột trái: Mặc định hiển thị thông tin nhận hàng, chỉ thay đổi khi chọn phương thức thanh toán */}
            <div className="col-md-7">
              {form.payment === "ewallet" ? (
                // Hiển thị form thông tin ví điện tử
                <div>
                  <div
                    className="alert mb-4"
                    style={{
                      backgroundColor: "#f0fdf4",
                      borderColor: "#bbf7d0",
                      color: "#166534",
                    }}
                  >
                    <h5 className="fw-bold">Thông tin ví điện tử</h5>
                    <p className="mb-0">
                      Vui lòng chọn ví điện tử và điền thông tin thanh toán
                    </p>
                  </div>
                  <div
                    className="bg-white p-4 rounded-3"
                    style={{ border: "1.5px solid #f3f3f3" }}
                  >
                    <div className="row g-3">
                      <div className="col-12">
                        <label>Số điện thoại đăng ký ví *</label>
                        <input
                          className="form-control"
                          placeholder="Nhập số điện thoại đăng ký ví điện tử"
                          style={{
                            borderColor: "#bbf7d0",
                            backgroundColor: "#f0fdf4",
                          }}
                        />
                      </div>
                      <div className="col-12">
                        <label>Email (nếu có)</label>
                        <input
                          className="form-control"
                          placeholder="Nhập email (không bắt buộc)"
                          style={{
                            borderColor: "#bbf7d0",
                            backgroundColor: "#f0fdf4",
                          }}
                        />
                      </div>
                      <div className="col-12">
                        <div
                          className="alert"
                          style={{
                            backgroundColor: "#f0fdf4",
                            borderColor: "#bbf7d0",
                            color: "#166534",
                          }}
                        >
                          <strong>Hướng dẫn:</strong> Sau khi xác nhận, bạn sẽ
                          được chuyển đến trang thanh toán của ví điện tử đã
                          chọn.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                // Hiển thị form thông tin nhận hàng (mặc định) khi chưa chọn phương thức thanh toán hoặc COD
                <>
                  <div
                    className="alert mb-4"
                    style={{
                      backgroundColor: "#f0fdf4",
                      borderColor: "#bbf7d0",
                      color: "#166534",
                    }}
                  >
                    Thêm <b>{(300000 - subtotal).toLocaleString("vi-VN")}₫</b>{" "}
                    vào giỏ để được <b>miễn phí giao hàng!</b>
                  </div>
                  <h3 className="fw-bold mb-3">
                    <i className="fa-solid fa-user me-2"></i>
                    Thông tin nhận hàng
                  </h3>
                  {!form.payment && (
                    <div
                      className="alert mb-3"
                      style={{
                        backgroundColor: "#f0fdf4",
                        borderColor: "#bbf7d0",
                        color: "#166534",
                      }}
                    >
                      <i className="fa-solid fa-info-circle me-2"></i>
                      <strong>Bước 1:</strong> Vui lòng nhập đầy đủ thông tin
                      nhận hàng bên dưới, sau đó chọn phương thức thanh toán ở
                      bên phải.
                    </div>
                  )}
                  {defaultAddress && !addressLoading && (
                    <div className="alert alert-info mb-3">
                      <i className="fas fa-map-marker-alt me-2"></i>
                      <strong>Địa chỉ mặc định:</strong> Đã tự động điền địa chỉ
                      từ tài khoản của bạn để tiết kiệm thời gian.
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary ms-2"
                        onClick={() => {
                          if (defaultAddress) {
                            setForm((f) => ({
                              ...f,
                              address: defaultAddress.street,
                              city: defaultAddress.city,
                              state: defaultAddress.district,
                              zip: defaultAddress.ward || "",
                            }));
                          }
                        }}
                      >
                        <i className="fas fa-sync-alt me-1"></i>
                        Sử dụng địa chỉ mặc định
                      </button>
                      {addresses.length > 1 && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary ms-2"
                          onClick={() => setShowAddressSelector(true)}
                        >
                          <i className="fas fa-list me-1"></i>
                          Giao về địa chỉ khác
                        </button>
                      )}
                    </div>
                  )}
                  {addressLoading && (
                    <div className="alert alert-info mb-3">
                      <i className="fas fa-spinner fa-spin me-2"></i>
                      <strong>Đang tải địa chỉ mặc định...</strong>
                    </div>
                  )}
                  {!defaultAddress &&
                    profile &&
                    !addressLoading &&
                    addresses.length > 0 && (
                      <div className="alert alert-info mb-3">
                        <i className="fas fa-map-marker-alt me-2"></i>
                        <strong>
                          Bạn có {addresses.length} địa chỉ đã lưu:
                        </strong>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary ms-2"
                          onClick={() => setShowAddressSelector(true)}
                        >
                          <i className="fas fa-list me-1"></i>
                          Chọn địa chỉ giao hàng
                        </button>
                      </div>
                    )}
                  {!defaultAddress &&
                    profile &&
                    !addressLoading &&
                    addresses.length === 0 && (
                      <div className="alert alert-warning mb-3">
                        <i className="fas fa-exclamation-triangle me-2"></i>
                        <strong>Chưa có địa chỉ mặc định:</strong> Bạn có thể
                        thêm địa chỉ mặc định trong trang
                        <Link
                          href="/profile"
                          className="ms-1 text-decoration-none"
                        >
                          Hồ sơ cá nhân
                        </Link>{" "}
                        để tiết kiệm thời gian cho lần sau.
                      </div>
                    )}
                  <div className="row g-3">
                    <div className="col-12">
                      <label>Họ và tên *</label>
                      <input
                        className="form-control"
                        value={form.fullName}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, fullName: e.target.value }))
                        }
                      />
                    </div>
                    <div className="col-12">
                      <label>Địa chỉ *</label>
                      <input
                        className="form-control"
                        placeholder="Số nhà, tên đường"
                        value={form.address}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, address: e.target.value }))
                        }
                      />
                      <input
                        className="form-control mt-2"
                        placeholder="Căn hộ, tầng, v.v. (không bắt buộc)"
                        value={form.address2}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, address2: e.target.value }))
                        }
                      />
                    </div>
                    <div className="col-md-6">
                      <label>Tỉnh/Thành phố *</label>
                      <select
                        className="form-control"
                        value={form.cityCode}
                        onChange={handleProvinceChange}
                        disabled={locationLoading.provinces}
                      >
                        <option value="">
                          {locationLoading.provinces
                            ? "Đang tải tỉnh/thành phố..."
                            : "Chọn tỉnh/thành phố"}
                        </option>
                        {provinces.map((province) => (
                          <option key={province.code} value={province.code}>
                            {province.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-3">
                      <label>Huyện/Quận *</label>
                      <select
                        className="form-control"
                        value={form.stateCode}
                        onChange={handleDistrictChange}
                        disabled={!form.cityCode || locationLoading.districts}
                      >
                        <option value="">
                          {!form.cityCode
                            ? "Chọn tỉnh trước"
                            : locationLoading.districts
                            ? "Đang tải huyện/quận..."
                            : "Chọn huyện/quận"}
                        </option>
                        {districts.map((district) => (
                          <option key={district.code} value={district.code}>
                            {district.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-3">
                      <label>Xã/Thị trấn *</label>
                      <select
                        className="form-control"
                        value={form.zip}
                        onChange={handleWardChange}
                        disabled={!form.stateCode || locationLoading.wards}
                      >
                        <option value="">
                          {!form.stateCode
                            ? "Chọn huyện trước"
                            : locationLoading.wards
                            ? "Đang tải xã/phường..."
                            : "Chọn xã/phường"}
                        </option>
                        {wards.map((ward) => (
                          <option key={ward.code} value={ward.code}>
                            {ward.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label>Số điện thoại *</label>
                      <input
                        className="form-control"
                        value={form.phone}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, phone: e.target.value }))
                        }
                      />
                    </div>
                    <div className="col-md-6">
                      <label>Email *</label>
                      <input
                        className="form-control"
                        value={form.email}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, email: e.target.value }))
                        }
                      />
                    </div>
                    <div className="col-12">
                      <div className="form-check">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          checked={form.createAccount}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              createAccount: e.target.checked,
                            }))
                          }
                        />
                        <label className="form-check-label">
                          Tạo tài khoản?
                        </label>
                      </div>
                      <div className="form-check">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          checked={form.shipToDifferent}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              shipToDifferent: e.target.checked,
                            }))
                          }
                        />
                        <label className="form-check-label">
                          Giao hàng tới địa chỉ khác?
                        </label>
                      </div>
                    </div>
                    <div className="col-12">
                      <label>Ghi chú đơn hàng (không bắt buộc)</label>
                      <textarea
                        className="form-control"
                        value={form.notes}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, notes: e.target.value }))
                        }
                      />
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Cột phải: Đơn hàng */}
            <div className="col-md-5">
              <div
                className="bg-white p-3 rounded-3 mb-4"
                style={{ border: "1.5px solid #f3f3f3" }}
              >
                <h5 className="fw-bold mb-3">Đơn hàng của bạn</h5>
                {/* Thông báo điều kiện voucher */}
                {selectedVoucher &&
                  subtotal < selectedVoucher.min_order_value && (
                    <div className="alert alert-warning mt-2">
                      Bạn không đủ điều kiện để dùng voucher này (Đơn tối thiểu:{" "}
                      {selectedVoucher.min_order_value.toLocaleString("vi-VN")}
                      ₫)
                    </div>
                  )}
                <table className="table mb-3">
                  <thead>
                    <tr>
                      <th>Sản phẩm</th>
                      <th className="text-end">Tạm tính</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cart.map((item) => (
                      <tr key={item.id}>
                        <td>
                          {(item as unknown as CartItemAPI).product_variant
                            ?.product?.name || item.name}{" "}
                          ×{item.quantity}
                        </td>
                        <td className="text-end">
                          {(item.price * item.quantity).toLocaleString("vi-VN")}
                          ₫
                        </td>
                      </tr>
                    ))}
                    <tr>
                      <td>
                        <b>Tạm tính</b>
                      </td>
                      <td className="text-end">
                        {subtotal.toLocaleString("vi-VN")}₫
                      </td>
                    </tr>
                    <tr>
                      <td>Giảm giá voucher</td>
                      <td className="text-end">
                        -{discount.toLocaleString("vi-VN")}₫
                      </td>
                    </tr>
                    <tr>
                      <td>Phí vận chuyển</td>
                      <td className="text-end">
                        {shipping === 0
                          ? "Miễn phí"
                          : shipping.toLocaleString("vi-VN") + "₫"}
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <b>Tổng cộng</b>
                      </td>
                      <td className="text-end">
                        <b style={{ color: "#22c55e", fontSize: 18 }}>
                          {total <= 0
                            ? "0₫"
                            : total.toLocaleString("vi-VN") + "₫"}
                        </b>
                      </td>
                    </tr>
                  </tbody>
                </table>
                {total === 0 && (
                  <div
                    className="alert alert-success mt-3"
                    style={{
                      backgroundColor: "#f0fdf4",
                      borderColor: "#bbf7d0",
                      color: "#166534",
                    }}
                  >
                    <i className="fa-solid fa-gift me-2"></i>
                    <strong>Đơn hàng miễn phí!</strong> Đơn hàng này sẽ được tự
                    động đánh dấu đã thanh toán.
                  </div>
                )}
                <div className="mb-3">
                  <label className="fw-bold mb-2">Mã giảm giá</label>
                  <VoucherDropdown
                    vouchers={vouchers}
                    loading={vouchersLoading}
                    selectedVoucher={selectedVoucher}
                    onSelectVoucher={setSelectedVoucher}
                    subtotal={subtotal}
                  />

                  {total === 0 ? (
                    <div className="alert alert-success">
                      <i className="fa-solid fa-check-circle me-2"></i>
                      <strong>Đơn hàng miễn phí!</strong> Bạn có thể đặt hàng
                      ngay mà không cần chọn phương thức thanh toán.
                    </div>
                  ) : (
                    <>
                      {!isShippingInfoComplete() && (
                        <div className="alert alert-warning mb-3">
                          <i className="fa-solid fa-exclamation-triangle me-2"></i>
                          <strong>
                            Vui lòng nhập đầy đủ thông tin nhận hàng để hoàn tất
                            đơn hàng
                          </strong>
                        </div>
                      )}

                      <div className="form-check mt-2">
                        <input
                          type="radio"
                          className="form-check-input"
                          checked={form.payment === "ewallet"}
                          onChange={() =>
                            setForm((f) => ({ ...f, payment: "ewallet" }))
                          }
                        />
                        <label className="form-check-label">
                          <b>Ví điện tử (MoMo, ZaloPay, VNPay)</b>
                        </label>
                        <div className="small text-muted ms-4">
                          Thanh toán nhanh chóng và an toàn qua ví điện tử. Bạn
                          sẽ được chuyển đến trang thanh toán.
                        </div>
                      </div>
                      <div className="form-check mt-2">
                        <input
                          type="radio"
                          className="form-check-input"
                          checked={form.payment === "cod"}
                          onChange={() =>
                            setForm((f) => ({ ...f, payment: "cod" }))
                          }
                        />
                        <label className="form-check-label">
                          Thanh toán khi nhận hàng
                        </label>
                      </div>
                    </>
                  )}
                </div>
                <div className="form-check mb-3">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={form.agree}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, agree: e.target.checked }))
                    }
                  />
                  <label className="form-check-label">
                    Tôi đã đọc và đồng ý với{" "}
                    <a href="#" target="_blank">
                      điều khoản & chính sách
                    </a>
                  </label>
                </div>
                {/* Debug info - Location API */}

                {/* Thông báo lỗi nếu thiếu thông tin */}
                {errorFields.length > 0 && (
                  <div className="alert alert-danger">
                    Bạn chưa nhập: {errorFields.join(", ")}
                  </div>
                )}
                {form.payment === "sepay" && showSepayQR && sepayPaymentData ? (
                  // SePay QR Code Display
                  <div className="sepay-qr-section">
                    <div className="card">
                      <div className="card-body text-center">
                        <h6 className="mb-3">
                          <i className="fa fa-qrcode me-2"></i>
                          Quét mã QR để thanh toán
                        </h6>

                        {sepayPaymentData.qr_code_url && (
                          <div className="qr-code-container mb-3">
                            <img
                              src={sepayPaymentData.qr_code_url}
                              alt="QR Code"
                              style={{ width: "200px", height: "200px" }}
                              className="img-fluid"
                            />
                          </div>
                        )}

                        <div className="payment-details mb-3">
                          <div className="row">
                            <div className="col-6">
                              <p>
                                <strong>Ngân hàng:</strong>{" "}
                                {sepayPaymentData.bank_name}
                              </p>
                              <p>
                                <strong>Số tài khoản:</strong>{" "}
                                {sepayPaymentData.bank_account}
                              </p>
                            </div>
                            <div className="col-6">
                              <p>
                                <strong>Số tiền:</strong>{" "}
                                {total.toLocaleString("vi-VN")}đ
                              </p>
                              <p>
                                <strong>Nội dung:</strong>{" "}
                                {sepayPaymentData.transaction_id}
                              </p>
                            </div>
                          </div>
                        </div>

                        {sepayError && (
                          <div className="alert alert-danger" role="alert">
                            <i className="fa fa-exclamation-triangle me-2"></i>
                            {sepayError}
                          </div>
                        )}

                        <div className="payment-instructions">
                          <h6>Hướng dẫn thanh toán:</h6>
                          <ol className="text-start small">
                            <li>Mở ứng dụng ngân hàng trên điện thoại</li>
                            <li>Chọn tính năng quét mã QR</li>
                            <li>Quét mã QR bên trên</li>
                            <li>Kiểm tra thông tin và xác nhận thanh toán</li>
                            <li>Chờ hệ thống cập nhật trạng thái</li>
                          </ol>
                        </div>

                        <button
                          className="btn btn-outline-secondary mt-3"
                          onClick={() => {
                            setShowSepayQR(false);
                            setSepayPaymentData(null);
                            setSepayError(null);
                          }}
                        >
                          <i className="fa fa-arrow-left me-2"></i>
                          Quay lại
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  // Normal order button
                  <button
                    className="btn btn-primary w-100 fw-bold"
                    style={{
                      background:
                        form.agree &&
                        isShippingInfoComplete() &&
                        (form.payment || total === 0)
                          ? "#22c55e"
                          : "#bdbdbd",
                      border: 0,
                      borderRadius: 8,
                      fontSize: 18,
                      opacity:
                        form.agree && (form.payment || total === 0) ? 1 : 0.7,
                      cursor:
                        form.agree && (form.payment || total === 0)
                          ? "pointer"
                          : "not-allowed",
                    }}
                    disabled={
                      !(form.agree && (form.payment || total === 0)) ||
                      sepayLoading
                    }
                    onClick={
                      form.payment === "sepay"
                        ? createSepayPayment
                        : handleOrder
                    }
                  >
                    {sepayLoading ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                          role="status"
                        ></span>
                        Đang tạo thanh toán...
                      </>
                    ) : !form.payment && total > 0 ? (
                      "Vui lòng chọn phương thức thanh toán"
                    ) : form.payment === "sepay" ? (
                      "Tạo mã QR thanh toán"
                    ) : total === 0 ? (
                      "Đặt hàng miễn phí"
                    ) : (
                      "Đặt hàng"
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Address Selector Modal */}
      {showAddressSelector && (
        <div
          className="modal fade show"
          style={{
            display: "block",
            backgroundColor: "rgba(0,0,0,0.5)",
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            zIndex: 1050,
          }}
        >
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="fas fa-map-marker-alt me-2"></i>
                  Chọn địa chỉ giao hàng
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowAddressSelector(false)}
                ></button>
              </div>
              <div className="modal-body">
                {addressesLoading ? (
                  <div className="text-center py-4">
                    <div className="spinner-border" role="status">
                      <span className="visually-hidden">Đang tải...</span>
                    </div>
                    <p className="mt-2">Đang tải danh sách địa chỉ...</p>
                  </div>
                ) : addresses.length === 0 ? (
                  <div className="text-center py-4">
                    <i className="fas fa-map-marker-alt fa-3x text-muted mb-3"></i>
                    <p>Bạn chưa có địa chỉ nào được lưu.</p>
                    <Link href="/profile" className="btn btn-primary">
                      <i className="fas fa-plus me-2"></i>
                      Thêm địa chỉ mới
                    </Link>
                  </div>
                ) : (
                  <div className="row">
                    {addresses.map((address) => (
                      <div key={address.id} className="col-12 mb-3">
                        <div
                          className={`card ${
                            address.is_default
                              ? "border-primary"
                              : "border-light"
                          }`}
                        >
                          <div className="card-body">
                            <div className="d-flex justify-content-between align-items-start">
                              <div className="flex-grow-1">
                                <h6 className="card-title">
                                  {address.street}
                                  {address.is_default && (
                                    <span className="badge bg-primary ms-2">
                                      Mặc định
                                    </span>
                                  )}
                                </h6>
                                <p className="card-text text-muted mb-2">
                                  {address.ward && `${address.ward}, `}
                                  {address.district}, {address.city}
                                </p>
                              </div>
                              <button
                                type="button"
                                className="btn btn-outline-primary btn-sm"
                                onClick={() => handleSelectAddress(address)}
                              >
                                <i className="fas fa-check me-1"></i>
                                Chọn
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowAddressSelector(false)}
                >
                  Đóng
                </button>
                <Link href="/profile" className="btn btn-primary">
                  <i className="fas fa-plus me-2"></i>
                  Thêm địa chỉ mới
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default CheckoutPage;
