<?php
declare(strict_types=1);
require_once dirname(__DIR__) . '/includes/bootstrap.php';
require_admin();
$pdo = null;
try {
    $pdo = db();
} catch (Throwable $error) {
    admin_error($error);
}
$flash = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    try {
        $action = (string)($_POST['action'] ?? '');
        if ($action === 'save_product') {
            $id = filter_var($_POST['id'] ?? '', FILTER_VALIDATE_INT) ?: null;
            $name = trim((string)($_POST['name'] ?? ''));
            $category = (string)($_POST['category'] ?? '');
            $price = filter_var($_POST['price'] ?? '', FILTER_VALIDATE_FLOAT);
            $stock = filter_var($_POST['stock'] ?? '', FILTER_VALIDATE_INT);
            $image = trim((string)($_POST['image_url'] ?? ''));
            $tag = trim((string)($_POST['tag'] ?? ''));
            $colors = array_values(array_filter(array_map('trim', explode(',', (string)($_POST['colors'] ?? '')))));
            $uploadedImage = $_FILES['image_file'] ?? null;
            if ($name === '' || mb_strlen($name) > 190 || !in_array($category, ['abaya', 'dress', 'set', 'accessories'], true) ||
                $price === false || $price <= 0 || $stock === false || $stock < 0 ||
                count($colors) < 1 || count($colors) > 8 ||
                array_filter($colors, static fn($color) => !preg_match('/^#[0-9a-fA-F]{6}$/', $color))) {
                throw new InvalidArgumentException('تحققي من اسم المنتج وتصنيفه وسعره ومخزونه وألوانه.');
            }
            $hasUpload = is_array($uploadedImage) && ($uploadedImage['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE;
            if ($hasUpload) {
                if ($uploadedImage['error'] !== UPLOAD_ERR_OK || $uploadedImage['size'] > 5 * 1024 * 1024 ||
                    !is_uploaded_file($uploadedImage['tmp_name'])) {
                    throw new InvalidArgumentException('الصورة غير صالحة أو يتجاوز حجمها 5 ميغابايت.');
                }
                $imageInfo = getimagesize($uploadedImage['tmp_name']);
                $mime = (new finfo(FILEINFO_MIME_TYPE))->file($uploadedImage['tmp_name']);
                $extensions = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
                if (!$imageInfo || !isset($extensions[$mime]) || $imageInfo['mime'] !== $mime) {
                    throw new InvalidArgumentException('صيغة الصورة المدعومة هي JPG أو PNG أو WebP فقط.');
                }
                $uploadDirectory = dirname(__DIR__) . '/uploads/products';
                if (!is_dir($uploadDirectory) && !mkdir($uploadDirectory, 0755, true) && !is_dir($uploadDirectory)) {
                    throw new RuntimeException('Could not create product image directory');
                }
                $filename = bin2hex(random_bytes(16)) . '.' . $extensions[$mime];
                if (!move_uploaded_file($uploadedImage['tmp_name'], $uploadDirectory . '/' . $filename)) {
                    throw new RuntimeException('Could not save product image');
                }
                $image = 'uploads/products/' . $filename;
            }
            $validImageUrl = filter_var($image, FILTER_VALIDATE_URL) && str_starts_with(strtolower($image), 'https://');
            $validLocalImage = preg_match('#^uploads/products/[a-zA-Z0-9._-]+$#', $image) === 1;
            if (!$validImageUrl && !$validLocalImage) {
                throw new InvalidArgumentException('أدخلي رابط صورة HTTPS صالحًا أو ارفعي صورة معتمدة.');
            }
            $values = [
                'name' => $name, 'category' => $category, 'price' => $price, 'stock' => $stock,
                'image_url' => $image, 'colors_json' => json_encode($colors, JSON_THROW_ON_ERROR),
                'tag' => mb_substr($tag, 0, 80),
            ];
            if ($id) {
                $values['id'] = $id;
                $values['active'] = isset($_POST['active']) ? 'true' : 'false';
                $sql = 'UPDATE products SET name=:name, category=:category, price=:price, stock=:stock,
                        image_url=:image_url, colors_json=:colors_json, tag=:tag, active=:active WHERE id=:id';
            } else {
                $sql = 'INSERT INTO products (name, category, price, stock, image_url, colors_json, tag)
                        VALUES (:name, :category, :price, :stock, :image_url, :colors_json, :tag)';
            }
            $pdo->prepare($sql)->execute($values);
            header('Location: index.php#products');
            exit;
        }

        if ($action === 'set_order_status') {
            $orderId = filter_var($_POST['order_id'] ?? '', FILTER_VALIDATE_INT);
            $status = (string)($_POST['status'] ?? '');
            $allowed = ['new', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled'];
            if (!$orderId || !in_array($status, $allowed, true)) {
                throw new InvalidArgumentException('حالة الطلب غير صالحة.');
            }
            $pdo->beginTransaction();
            $orderQuery = $pdo->prepare('SELECT status FROM orders WHERE id=:id FOR UPDATE');
            $orderQuery->execute(['id' => $orderId]);
            $currentStatus = $orderQuery->fetchColumn();
            if ($currentStatus === false) {
                throw new InvalidArgumentException('الطلب غير موجود.');
            }
            $transitions = [
                'new' => ['confirmed', 'cancelled'],
                'confirmed' => ['preparing', 'cancelled'],
                'preparing' => ['shipped', 'cancelled'],
                'shipped' => ['delivered'],
                'delivered' => [],
                'cancelled' => ['new'],
            ];
            if ($status !== $currentStatus && !in_array($status, $transitions[$currentStatus] ?? [], true)) {
                throw new InvalidArgumentException('لا يمكن تغيير الطلب إلى هذه الحالة من وضعه الحالي.');
            }
            if ($currentStatus !== 'cancelled' && $status === 'cancelled') {
                $itemsQuery = $pdo->prepare('SELECT product_id, quantity FROM order_items WHERE order_id=:id AND product_id IS NOT NULL');
                $itemsQuery->execute(['id' => $orderId]);
                $restoreStock = $pdo->prepare('UPDATE products SET stock=stock+:quantity WHERE id=:id');
                foreach ($itemsQuery as $item) {
                    $restoreStock->execute(['quantity' => $item['quantity'], 'id' => $item['product_id']]);
                }
            } elseif ($currentStatus === 'cancelled' && $status !== 'cancelled') {
                $itemsQuery = $pdo->prepare('SELECT product_id, quantity FROM order_items WHERE order_id=:id AND product_id IS NOT NULL');
                $itemsQuery->execute(['id' => $orderId]);
                $reserveStock = $pdo->prepare('UPDATE products SET stock=stock-:decrease WHERE id=:id AND stock>=:minimum');
                foreach ($itemsQuery as $item) {
                    $reserveStock->execute([
                        'decrease' => $item['quantity'], 'minimum' => $item['quantity'], 'id' => $item['product_id'],
                    ]);
                    if ($reserveStock->rowCount() !== 1) {
                        throw new InvalidArgumentException('المخزون غير كافٍ لإعادة تفعيل الطلب.');
                    }
                }
            }
            $pdo->prepare('UPDATE orders SET status=:status WHERE id=:id')->execute(['status' => $status, 'id' => $orderId]);
            $pdo->commit();
            header('Location: index.php#orders');
            exit;
        }

        if ($action === 'toggle_product') {
            $productId = filter_var($_POST['product_id'] ?? '', FILTER_VALIDATE_INT);
            if (!$productId) {
                throw new InvalidArgumentException('المنتج غير صالح.');
            }
            $pdo->prepare('UPDATE products SET active = NOT active WHERE id = :id')
                ->execute(['id' => $productId]);
            header('Location: index.php#products');
            exit;
        }
        throw new InvalidArgumentException('الإجراء غير معروف.');
    } catch (InvalidArgumentException $error) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        $flash = $error->getMessage();
    } catch (Throwable $error) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        admin_error($error);
    }
}

try {
    $products = $pdo->query('SELECT * FROM products ORDER BY created_at DESC')->fetchAll();
    $normalizeBoolean = static fn($value): bool => in_array($value, [true, 1, '1', 't', 'true'], true);
    foreach ($products as &$product) {
        $product['active'] = $normalizeBoolean($product['active']);
    }
    unset($product);
    $orders = $pdo->query(
        "SELECT o.*,
          (SELECT STRING_AGG(oi.product_name || ' × ' || oi.quantity::text, '، ')
           FROM order_items oi WHERE oi.order_id=o.id) AS item_summary
         FROM orders o ORDER BY o.created_at DESC LIMIT 100"
    )->fetchAll();
    $stats = [
        'products' => (int)$pdo->query('SELECT COUNT(*) FROM products WHERE active=TRUE')->fetchColumn(),
        'new_orders' => (int)$pdo->query("SELECT COUNT(*) FROM orders WHERE status='new'")->fetchColumn(),
        'orders' => (int)$pdo->query('SELECT COUNT(*) FROM orders')->fetchColumn(),
        'revenue' => (float)$pdo->query("SELECT COALESCE(SUM(total),0) FROM orders WHERE status='delivered' AND created_at >= DATE_TRUNC('month', CURRENT_TIMESTAMP)")->fetchColumn(),
    ];
    $editId = filter_var($_GET['edit'] ?? '', FILTER_VALIDATE_INT);
    $editProduct = null;
    if ($editId) {
        $statement = $pdo->prepare('SELECT * FROM products WHERE id=:id');
        $statement->execute(['id' => $editId]);
        $editProduct = $statement->fetch() ?: null;
        if ($editProduct) {
            $editProduct['active'] = $normalizeBoolean($editProduct['active']);
        }
    }
} catch (Throwable $error) {
    admin_error($error);
}
$categoryNames = ['abaya' => 'عبايات', 'dress' => 'فساتين', 'set' => 'أطقم', 'accessories' => 'طرح وإكسسوارات'];
$statusNames = [
    'new' => 'جديد', 'confirmed' => 'تم التأكيد', 'preparing' => 'قيد التجهيز',
    'shipped' => 'تم الشحن', 'delivered' => 'تم التسليم', 'cancelled' => 'ملغي',
];
$editColors = $editProduct ? implode(', ', json_decode($editProduct['colors_json'], true) ?: []) : '#142f50, #e8b9b8';
?>
<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>لوحة سدن | الإدارة</title><link rel="stylesheet" href="admin.css">
</head>
<body>
<div class="admin-shell">
  <aside class="sidebar">
    <a class="sidebar-brand" href="#overview" aria-label="سدن - لوحة الإدارة">
      <img src="../assets/sadan-arabic-final.png" alt="سدن" class="sidebar-logo">
      <small>إدارة المتجر</small>
    </a>
    <nav>
      <a class="active" href="#overview">نظرة عامة</a>
      <a href="#orders">الطلبات</a>
      <a href="#products">المنتجات والمخزون</a>
      <a href="#product-form">إضافة منتج</a>
    </nav>
    <div class="sidebar-bottom">
      <a href="../" target="_blank" rel="noopener">عرض المتجر ↗</a>
      <form method="post" action="logout.php">
        <input type="hidden" name="csrf" value="<?= h(csrf_token()) ?>">
        <button class="logout-button" type="submit">تسجيل الخروج</button>
      </form>
    </div>
  </aside>
  <main class="admin-main">
    <header class="topbar"><strong>لوحة التحكم</strong><span>مرحبًا، <?= h($_SESSION['admin_email'] ?? '') ?></span></header>
    <div class="content">
      <?php if ($flash !== ''): ?><div class="notice error flash"><?= h($flash) ?></div><?php endif; ?>
      <section id="overview">
        <div class="page-heading"><div><h1>نظرة عامة</h1><p>ملخص أداء متجر سدن</p></div></div>
        <div class="stats">
          <div class="stat"><span>المنتجات النشطة</span><strong><?= h($stats['products']) ?></strong></div>
          <div class="stat"><span>إجمالي الطلبات</span><strong><?= h($stats['orders']) ?></strong></div>
          <div class="stat"><span>طلبات جديدة</span><strong><?= h($stats['new_orders']) ?></strong></div>
          <div class="stat"><span>مبيعات هذا الشهر · ر.ق</span><strong><?= h(number_format($stats['revenue'], 2)) ?></strong></div>
        </div>
      </section>

      <section class="panel" id="orders">
        <div class="panel-head"><h2>أحدث الطلبات</h2><span class="pill"><?= count($orders) ?> طلب</span></div>
        <?php if (!$orders): ?><div class="empty">لا توجد طلبات بعد.</div><?php else: ?>
          <div class="table-wrap"><table>
            <thead><tr><th>رقم الطلب</th><th>العميلة</th><th>المنتجات</th><th>التواصل والعنوان</th><th>المجموع</th><th>التاريخ</th><th>الحالة</th><th>تحديث</th></tr></thead>
            <tbody>
              <?php foreach ($orders as $order): ?>
                <tr>
                  <td><strong><?= h($order['order_number']) ?></strong></td>
                  <td><?= h($order['customer_name']) ?></td>
                  <td><?= h($order['item_summary'] ?? '—') ?><?php if (!empty($order['notes'])): ?><br><small><?= h($order['notes']) ?></small><?php endif; ?></td>
                  <td><?= h($order['phone']) ?><br><?= h($order['area']) ?> · <?= h($order['address']) ?></td>
                  <td><?= h(number_format((float)$order['total'], 2)) ?> ر.ق</td>
                  <td><?= h(date('Y-m-d H:i', strtotime($order['created_at']))) ?></td>
                  <td><span class="pill <?= $order['status'] === 'new' ? 'new' : ($order['status'] === 'delivered' ? 'delivered' : '') ?>"><?= h($statusNames[$order['status']] ?? $order['status']) ?></span></td>
                  <td><form class="actions" method="post">
                    <input type="hidden" name="csrf" value="<?= h(csrf_token()) ?>">
                    <input type="hidden" name="action" value="set_order_status">
                    <input type="hidden" name="order_id" value="<?= h($order['id']) ?>">
                    <select name="status" aria-label="حالة الطلب">
                      <?php foreach ($statusNames as $value => $label): ?>
                        <option value="<?= h($value) ?>" <?= $order['status'] === $value ? 'selected' : '' ?>><?= h($label) ?></option>
                      <?php endforeach; ?>
                    </select><button class="small-button" type="submit">حفظ</button>
                  </form></td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table></div>
        <?php endif; ?>
      </section>

      <section class="panel" id="products">
        <div class="panel-head"><h2>المنتجات والمخزون</h2><a class="small-button" href="#product-form">إضافة منتج جديد</a></div>
        <?php if (!$products): ?><div class="empty">لا توجد منتجات.</div><?php else: ?>
          <div class="table-wrap"><table>
            <thead><tr><th>المنتج</th><th>التصنيف</th><th>السعر</th><th>المخزون</th><th>الحالة</th><th>إجراءات</th></tr></thead>
            <tbody>
              <?php foreach ($products as $product): ?>
                <tr>
                  <td><div class="product-cell"><img src="<?= h(str_starts_with(strtolower($product['image_url']), 'https://') ? $product['image_url'] : '../' . $product['image_url']) ?>" alt=""><strong><?= h($product['name']) ?></strong></div></td>
                  <td><?= h($categoryNames[$product['category']] ?? $product['category']) ?></td>
                  <td><?= h(number_format((float)$product['price'], 2)) ?> ر.ق</td>
                  <td><?= h($product['stock']) ?></td>
                  <td><span class="pill <?= $product['active'] ? 'delivered' : '' ?>"><?= $product['active'] ? 'نشط' : 'مخفي' ?></span></td>
                  <td><div class="actions">
                    <a class="small-button" href="index.php?edit=<?= h($product['id']) ?>#product-form">تعديل</a>
                    <form method="post">
                      <input type="hidden" name="csrf" value="<?= h(csrf_token()) ?>">
                      <input type="hidden" name="action" value="toggle_product">
                      <input type="hidden" name="product_id" value="<?= h($product['id']) ?>">
                      <button class="small-button" type="submit"><?= $product['active'] ? 'إخفاء' : 'تفعيل' ?></button>
                    </form>
                  </div></td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table></div>
        <?php endif; ?>
      </section>

      <section class="panel" id="product-form">
        <div class="panel-head"><h2><?= $editProduct ? 'تعديل المنتج' : 'إضافة منتج' ?></h2></div>
        <div class="panel-body">
          <form method="post" enctype="multipart/form-data">
            <input type="hidden" name="csrf" value="<?= h(csrf_token()) ?>">
            <input type="hidden" name="action" value="save_product">
            <input type="hidden" name="id" value="<?= h($editProduct['id'] ?? '') ?>">
            <div class="form-grid">
              <label>اسم المنتج<input name="name" required maxlength="190" value="<?= h($editProduct['name'] ?? '') ?>"></label>
              <label>التصنيف<select name="category" required>
                <?php foreach ($categoryNames as $value => $label): ?>
                  <option value="<?= h($value) ?>" <?= ($editProduct['category'] ?? 'abaya') === $value ? 'selected' : '' ?>><?= h($label) ?></option>
                <?php endforeach; ?>
              </select></label>
              <label>السعر · ر.ق<input name="price" type="number" min="0.01" step="0.01" required value="<?= h($editProduct['price'] ?? '') ?>"></label>
              <label>الكمية في المخزون<input name="stock" type="number" min="0" required value="<?= h($editProduct['stock'] ?? 0) ?>"></label>
              <label class="wide">رابط صورة HTTPS أو مسار الصورة الحالية<input name="image_url" required value="<?= h($editProduct['image_url'] ?? '') ?>"></label>
              <label class="wide">أو ارفعي صورة جديدة (JPG / PNG / WebP، بحد أقصى 5MB)<input name="image_file" type="file" accept="image/jpeg,image/png,image/webp"></label>
              <label>شارة المنتج<input name="tag" maxlength="80" placeholder="جديد، حصري..." value="<?= h($editProduct['tag'] ?? '') ?>"></label>
              <label>ألوان المنتج<input name="colors" required placeholder="#142f50, #e8b9b8" value="<?= h($editColors) ?>"></label>
              <?php if ($editProduct): ?><label><span>حالة الظهور</span><span><input type="checkbox" name="active" value="1" <?= $editProduct['active'] ? 'checked' : '' ?>> عرض في المتجر</span></label><?php endif; ?>
            </div>
            <div class="form-actions"><button class="button" type="submit"><?= $editProduct ? 'حفظ التعديلات' : 'إضافة المنتج' ?></button>
              <?php if ($editProduct): ?><a class="secondary-button" href="index.php#product-form">إلغاء</a><?php endif; ?>
            </div>
          </form>
        </div>
      </section>
    </div>
  </main>
</div>
</body>
</html>
