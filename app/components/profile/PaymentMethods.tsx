import React from 'react';
import Image from 'next/image';

export default function PaymentMethods() {
  return (
    <div className="payment-methods">
      <div className="method">
        <input className="form-check-input" type="radio" name="payment" id="paypal" defaultChecked />
        <label className="label-name" htmlFor="paypal">
          <Image className="img-icon" src="/client/images/paypal.png" alt="Paypal" width={50} height={30} />
          Paypal
        </label>
      </div>
      <div className="method">
        <input className="form-check-input" type="radio" name="payment" id="visa" />
        <label className="label-name" htmlFor="visa">
          <Image className="img-icon" src="/client/images/visa.png" alt="Visa" width={50} height={30} />
          **** **** **** 8047
        </label>
      </div>
      <div className="method">
        <input className="form-check-input" type="radio" name="payment" id="googlepay" />
        <label className="label-name" htmlFor="googlepay">
          <Image className="img-icon" src="/client/images/gg.png" alt="Google Pay" width={50} height={30} />
          Google Pay
        </label>
      </div>
      <div className="method">
        <input className="form-check-input" type="radio" name="payment" id="cod" />
        <label className="label-name" htmlFor="cod">
          <Image className="img-icon" src="/client/images/cash.png" alt="Cash On Delivery" width={50} height={30} />
          Thanh toán khi nhận hàng
        </label>
      </div>
      <div className="method">
        <input className="form-check-input" type="radio" name="payment" id="newcard" />
        <label className="label-name" htmlFor="newcard">
          <Image className="img-icon" src="/client/images/cre.png" alt="Add New Credit/Debit Card" width={50} height={30} />
          Thêm thẻ tín dụng/ghi nợ mới
        </label>
      </div>
      <div className="card-details">
        <div className="form-group">
          <label htmlFor="cardHolder">Tên chủ thẻ</label>
          <span className="required">*</span>
          <input id="cardHolder" type="text" placeholder="VD: Nguyễn Văn An" required />
        </div>
        <div className="form-group">
          <label htmlFor="cardNumber">Số thẻ</label>
          <span className="required">*</span>
          <input id="cardNumber" type="text" placeholder="4716 9627 1635 8047" required />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="expiryDate">Ngày hết hạn</label>
            <span className="required">*</span>
            <input id="expiryDate" type="text" placeholder="MM/YY" required />
          </div>
          <div className="form-group">
            <label htmlFor="cvv">CVV</label>
            <span className="required">*</span>
            <input id="cvv" type="text" placeholder="000" required />
          </div>
        </div>
        <div className="form-group">
          <input id="saveCard" type="checkbox" />
          <label htmlFor="saveCard">Lưu thẻ cho thanh toán tương lai</label>
        </div>
        <button className="add-card-btn">Thêm thẻ</button>
      </div>
    </div>
  );
}
