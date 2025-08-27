# CountdownTimer Component

Component đồng hồ đếm ngược chuẩn Next.js với TypeScript.

## Tính năng

- ✅ Đếm ngược thời gian thực
- ✅ Hiển thị ngày, giờ, phút, giây
- ✅ Tự động format số với leading zero
- ✅ Cleanup interval khi component unmount
- ✅ TypeScript support
- ✅ Responsive design

## Cách sử dụng

### Import component

```tsx
import { CountdownTimer } from '@/app/components';
// hoặc
import CountdownTimer from '@/app/components/CountdownTimer';
```

### Sử dụng cơ bản

```tsx
import { CountdownTimer } from '@/app/components';

const MyComponent = () => {
  // Đếm ngược đến 7 ngày nữa
  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + 7);

  return (
    <CountdownTimer targetDate={targetDate} />
  );
};
```

### Sử dụng với custom className

```tsx
<CountdownTimer 
  targetDate={targetDate} 
  className="my-custom-countdown" 
/>
```

### Ví dụ đếm ngược đến ngày cụ thể

```tsx
// Đếm ngược đến ngày 31/12/2024
const targetDate = new Date('2024-12-31T23:59:59');

// Đếm ngược đến 2 giờ nữa
const targetDate = new Date();
targetDate.setHours(targetDate.getHours() + 2);
```

## Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `targetDate` | `Date` | ✅ | - | Ngày đích để đếm ngược |
| `className` | `string` | ❌ | `''` | CSS class tùy chỉnh |

## CSS Classes

Component sử dụng các class CSS sau:

- `.countdown-timer` - Container chính
- `.timer-item` - Mỗi item thời gian (ngày, giờ, phút, giây)
- `.number` - Số thời gian
- `.label` - Nhãn thời gian (Ngày, Giờ, Phút, Giây)

## Ví dụ CSS tùy chỉnh

```css
.countdown-timer {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.timer-item {
  text-align: center;
  padding: 1rem;
  background: #f5f5f5;
  border-radius: 8px;
  min-width: 80px;
}

.number {
  display: block;
  font-size: 2rem;
  font-weight: bold;
  color: #333;
}

.label {
  display: block;
  font-size: 0.875rem;
  color: #666;
  margin-top: 0.5rem;
}
```

## Lưu ý

- Component tự động cleanup interval khi unmount
- Khi thời gian đếm ngược kết thúc, tất cả số sẽ hiển thị 00
- Component sử dụng `'use client'` directive vì cần useState và useEffect
