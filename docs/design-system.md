# Design System — Family Expense Management

Tài liệu tham chiếu cho theme Cozy & Cute. Nguồn token nằm ở `app/globals.css`. Component và trang mới phải dùng token, không hardcode màu.

Phong cách đã thống nhất: nền kem ấm, peach/sage dịu, chữ nâu ấm, bo góc mềm, mobile-first, vùng chạm tối thiểu khoảng 44px.

## 1. Cách dùng token

Token CSS được map sang Tailwind v4 qua `@theme inline`. Ưu tiên utility class:

```tsx
<main className="bg-background px-page-x py-page-y text-foreground">
  <section className="rounded-surface bg-card p-card shadow-card">
    <h1 className="font-heading text-title font-semibold">Ngân sách tháng</h1>
    <p className="text-caption text-muted-foreground">Tháng hiện tại</p>
  </section>
</main>
```

Khi cần giá trị CSS thuần, dùng biến:

```css
padding: var(--card-padding);
color: var(--warm-brown);
box-shadow: var(--elevation-card);
```

Không làm:

- Viết hex trực tiếp trong component (`#F4A989`, `#6F5B4B`, …)
- Tạo thêm biến màu trùng với palette đã có
- Dùng `text-white`, `bg-black/10`, `bg-gray-*` cho UI mới

Shared UI: `@/app/components/shared`. Primitive shadcn: `@/app/components/ui`. Class merge: `cn()` từ `@/lib/utils`.

## 2. Color

### Brand palette

| Token | Hex | Vai trò | Utility |
| --- | --- | --- | --- |
| `--cream` | `#FFF9F0` | Nền ứng dụng | `bg-cream`, `bg-background` |
| `--peach` | `#F4A989` | Primary, nhấn mạnh, focus | `bg-peach`, `bg-primary`, `ring-ring` |
| `--sage` | `#A8B89A` | Secondary, trạng thái tích cực | `bg-sage`, `bg-secondary` |
| `--warm-brown` | `#6F5B4B` | Chữ chính | `text-warm-brown`, `text-foreground` |
| `--butter` | `#F6D98B` | Cảnh báo nhẹ, highlight | `bg-butter` |
| `--border-warm` | `#EADCCB` | Viền, input | `border-border`, `border-input` |

### Supporting tones

Các màu hỗ trợ chỉ được khai báo một lần trong `:root`, rồi semantic token tham chiếu lại.

| Token | Hex / giá trị | Vai trò |
| --- | --- | --- |
| `--surface` | `#FFFDF8` | Card, popover, dialog |
| `--ink-strong` | `#5C493C` | Chữ trên nền peach |
| `--ink-muted` | `#8A7564` | Caption, placeholder |
| `--sage-ink` | `#3F4A38` | Chữ trên nền sage |
| `--muted-fill` | `#F6EFE4` | Nền muted, hover ghost |
| `--sidebar-fill` | `#FFF6EA` | Sidebar |
| `--peach-muted` | `#E8C4B0` | Chart phụ |
| `--danger` | `#C96B5A` | Destructive / lỗi |
| `--overlay` | warm brown 28% | Backdrop dialog/drawer |
| `--destructive-foreground` | `--cream` | Chữ trên nút destructive đặc |

### Semantic aliases

Dùng alias khi vai trò quan trọng hơn tên màu:

- Nền / chữ: `background`, `foreground`, `card`, `card-foreground`
- Hành động: `primary`, `primary-foreground`, `secondary`, `secondary-foreground`
- Phụ: `muted`, `muted-foreground`, `accent`
- Trạng thái: `destructive`, `destructive-foreground`
- Viền / focus: `border`, `input`, `ring`
- Overlay: `overlay`

Ví dụ: nút primary dùng `bg-primary text-primary-foreground`, không `bg-[#F4A989]`.

## 3. Typography

Font hiện tại: Geist Sans (`--font-sans`, `--font-heading`) và Geist Mono (`--font-mono`).

| Token | Size | Line height | Utility | Dùng cho |
| --- | --- | --- | --- | --- |
| `--font-size-display` | 1.75rem | 1.25 | `text-display` | Hero / số liệu lớn |
| `--font-size-title` | 1.5rem | 1.25 | `text-title` | Tiêu đề trang |
| `--font-size-heading` | 1.125rem | 1.35 | `text-heading` | Tiêu đề card, dialog |
| `--font-size-body` | 1rem | 1.5 | `text-body` | Nội dung, input mobile |
| `--font-size-label` | 0.875rem | 1.35 | `text-label` | Label, mô tả, input desktop |
| `--font-size-caption` | 0.75rem | 1.5 | `text-caption` | Badge, meta |

Weight:

- Regular `400` — body
- Medium `500` — label, button (`font-medium`)
- Semibold `600` — title, heading (`font-semibold`)

Mobile giữ `text-body` trên input để tránh zoom iOS; từ `md` có thể dùng `text-label`.

## 4. Radius

Base `--radius: 1rem`. Scale shadcn vẫn giữ (`rounded-lg`, `rounded-xl`, …). Semantic radius cho UI mới:

| Token | Utility | Dùng cho |
| --- | --- | --- |
| `--radius-control` | `rounded-control` | Button, input, control |
| `--radius-surface` | `rounded-surface` | Card, dialog |
| `--radius-pill` | `rounded-pill` | Badge, chip |

Bottom sheet dùng `rounded-t-surface`.

## 5. Spacing

Mobile-first. Breakpoint desktop của dialog/sheet: `md` = `48rem` (768px).

| Token | Giá trị | Utility | Dùng cho |
| --- | --- | --- | --- |
| `--touch-target` | 2.75rem (44px) | `h-touch`, `min-h-touch`, `size-touch` | Nút, input, icon button |
| `--page-x` | 1rem | `px-page-x` | Padding ngang trang |
| `--page-y` | 1.5rem | `py-page-y` | Padding dọc trang |
| `--section-gap` | 1.5rem | `gap-section` | Khoảng giữa section/card |
| `--card-padding` | 1.25rem | `p-card`, `px-card` | Padding card, dialog, sheet |
| `--stack-gap` | 0.5rem | `gap-stack` | Label + field, title + description |
| `--field-gap` | 0.5rem | `gap-field` | Nhóm form field |
| `--inline-gap` | 0.75rem | `gap-inline` | Hàng ngang, header action |

Layout trang mới:

```tsx
<main className="mx-auto flex w-full max-w-3xl flex-col gap-section px-page-x py-page-y">
```

## 6. Shadow

Shadow dùng warm brown trong suốt, không dùng đen tuyệt đối.

| Token | Utility | Dùng cho |
| --- | --- | --- |
| `--elevation-card` | `shadow-card` | Card, nút primary/secondary |
| `--elevation-raised` | `shadow-raised` | Dialog, bottom sheet |

## 7. Component mapping

| Component | Token chính |
| --- | --- |
| `AppButton` primary | `bg-primary`, `text-primary-foreground`, `rounded-control`, `min-h-touch`, `shadow-card` |
| `AppButton` secondary | `bg-secondary`, `text-secondary-foreground` |
| `AppButton` destructive | `bg-destructive`, `text-destructive-foreground` |
| `AppButton` ghost | `text-foreground`, `hover:bg-muted` |
| `AppCard` | `bg-card`, `border-border`, `rounded-surface`, `p-card`, `shadow-card` |
| `AppInput` | `bg-background`, `border-border`, `rounded-control`, `min-h-touch`, focus `border-primary` |
| `AppBadge` | `rounded-pill`; success `bg-sage/35`, warning `bg-butter/70`, danger `bg-destructive/15` |
| `AppDialog` | desktop `rounded-surface shadow-raised`; mobile sheet `rounded-t-surface` |

## 8. Responsive

- Mặc định layout dọc, full width, touch target 44px.
- `md:` mở rộng dialog, có thể giảm nhẹ chiều cao nút `sm` vì pointer chính xác hơn.
- `AppDialog` `presentation="auto"`: sheet dưới `md`, dialog từ `md`.
- Safe area: `pb-[max(var(--card-padding),env(safe-area-inset-bottom))]` trên sheet.

## 9. Checklist khi làm trang mới

1. Đọc file này trước khi chọn màu, radius, spacing.
2. Dùng token/utility ở trên; không copy hex từ mockup vào className.
3. Dùng shared components trước primitive.
4. Giữ business logic trong Server Actions / `lib/`; UI chỉ nhận props hiển thị.
5. Kiểm tra mobile trước, rồi `md` trở lên.
