import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  LogOut,
  Package,
  Plus,
  Shield,
  Trash2,
} from 'lucide-react';
import { User, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  OWNER_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../firebase';
import {
  CollectionTag,
  ConcentrationType,
  FragranceCategory,
  Inquiry,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductVariant,
  Review,
} from '../types';
import {
  DEFAULT_PRODUCTS,
  DEFAULT_REVIEWS,
  STUDIO_IMAGE_PRESETS,
  formatPkr,
} from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  onProductsChanged: () => void;
  onReviewsChanged: () => void;
}

type AdminTab = 'orders' | 'products' | 'inquiries' | 'reviews';

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Dispatched',
  'Delivered',
  'Cancelled',
];

const PAYMENT_STATUSES: PaymentStatus[] = [
  'Pending',
  'Awaiting Verification',
  'Paid',
];

const CATEGORIES: FragranceCategory[] = [
  'Oud & Woody',
  'Amber & Oriental',
  'Floral & Musk',
  'Fresh & Citrus',
  'Discovery Sets',
];

const COLLECTION_TAGS: CollectionTag[] = [
  'Featured',
  'Best Seller',
  'New Arrival',
  'Signature',
];

const CONCENTRATIONS: ConcentrationType[] = [
  'Extrait de Parfum',
  'Eau de Parfum',
  'Attar Oil',
];

export function AdminDashboard({
  user,
  authReady,
  onProductsChanged,
  onReviewsChanged,
}: AdminDashboardProps) {
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(true);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [actionMessage, setActionMessage] = useState('');

  // Product Form State
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [pName, setPName] = useState('');
  const [pSlug, setPSlug] = useState('');
  const [pSubtitle, setPSubtitle] = useState('');
  const [pCategory, setPCategory] = useState<FragranceCategory>('Oud & Woody');
  const [pCollectionTag, setPCollectionTag] = useState<CollectionTag>('Featured');
  const [pConcentration, setPConcentration] =
    useState<ConcentrationType>('Extrait de Parfum');
  const [pDescription, setPDescription] = useState('');
  const [pTopNotes, setPTopNotes] = useState('');
  const [pHeartNotes, setPHeartNotes] = useState('');
  const [pBaseNotes, setPBaseNotes] = useState('');
  const [pImageUrl, setPImageUrl] = useState(STUDIO_IMAGE_PRESETS[0].path);
  const [pIsActive, setPIsActive] = useState(true);
  const [pVariants, setPVariants] = useState<ProductVariant[]>([
    { size: '50ml', pricePkr: 5500, stock: 20 },
  ]);
  const [savingProduct, setSavingProduct] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Review Form State
  const [rName, setRName] = useState('');
  const [rCity, setRCity] = useState('');
  const [rProduct, setRProduct] = useState('');
  const [rRating, setRRating] = useState(5);
  const [rComment, setRComment] = useState('');
  const [savingReview, setSavingReview] = useState(false);

  // Verify admin role when auth changes
  useEffect(() => {
    let cancelled = false;
    async function verifyAdmin() {
      if (!authReady) return;
      if (!user) {
        setIsAuthorizedAdmin(false);
        setCheckingRole(false);
        return;
      }

      setCheckingRole(true);
      try {
        if (user.emailVerified && user.email === OWNER_ADMIN_EMAIL) {
          if (!cancelled) {
            setIsAuthorizedAdmin(true);
            setCheckingRole(false);
          }
          return;
        }
        const adminDoc = await getDoc(doc(db, 'admins', user.uid));
        if (!cancelled) {
          setIsAuthorizedAdmin(adminDoc.exists() && user.emailVerified);
        }
      } catch {
        if (!cancelled) setIsAuthorizedAdmin(false);
      } finally {
        if (!cancelled) setCheckingRole(false);
      }
    }
    void verifyAdmin();
    return () => {
      cancelled = true;
    };
  }, [authReady, user?.uid, user?.email, user?.emailVerified]);

  const loadAdminData = async () => {
    if (!isAuthorizedAdmin) return;
    setLoadingData(true);
    try {
      const [ordersSnap, productsSnap, inquiriesSnap, reviewsSnap] =
        await Promise.all([
          getDocs(
            query(
              collection(db, 'orders'),
              orderBy('createdAt', 'desc'),
              limit(100)
            )
          ),
          getDocs(query(collection(db, 'products'), limit(100))),
          getDocs(
            query(
              collection(db, 'inquiries'),
              orderBy('createdAt', 'desc'),
              limit(100)
            )
          ),
          getDocs(query(collection(db, 'reviews'), limit(50))),
        ]);

      setOrders(
        ordersSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Order, 'id'>),
        }))
      );
      setProducts(
        productsSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Product, 'id'>),
        }))
      );
      setInquiries(
        inquiriesSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Inquiry, 'id'>),
        }))
      );
      setReviews(
        reviewsSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Review, 'id'>),
        }))
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'admin-dashboard');
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (isAuthorizedAdmin) {
      void loadAdminData();
    }
  }, [isAuthorizedAdmin]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : 'Unable to sign in.'
      );
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setIsAuthorizedAdmin(false);
  };

  const notify = (msg: string) => {
    setActionMessage(msg);
    window.setTimeout(() => setActionMessage(''), 3000);
  };

  const handleSeedCatalog = async () => {
    setLoadingData(true);
    try {
      const batch = writeBatch(db);
      for (const item of DEFAULT_PRODUCTS) {
        const { isCatalogFallback: _ignored, id, ...rest } = item;
        batch.set(doc(db, 'products', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const rev of DEFAULT_REVIEWS) {
        const { id, ...rest } = rev;
        batch.set(doc(db, 'reviews', id), {
          ...rest,
          createdAt: serverTimestamp(),
        });
      }
      await batch.commit();
      await loadAdminData();
      onProductsChanged();
      onReviewsChanged();
      notify('Published 6 signature perfumes and initial reviews to Firestore.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    } finally {
      setLoadingData(false);
    }
  };

  const handleOrderUpdate = async (
    orderId: string,
    status: OrderStatus,
    paymentStatus: PaymentStatus
  ) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status,
        paymentStatus,
        updatedAt: serverTimestamp(),
      });
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, status, paymentStatus } : o
        )
      );
      notify('Order status updated.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const openNewProductForm = () => {
    setEditingProductId(null);
    setPName('');
    setPSlug('');
    setPSubtitle('');
    setPCategory('Oud & Woody');
    setPCollectionTag('Featured');
    setPConcentration('Extrait de Parfum');
    setPDescription('');
    setPTopNotes('');
    setPHeartNotes('');
    setPBaseNotes('');
    setPImageUrl(STUDIO_IMAGE_PRESETS[0].path);
    setPIsActive(true);
    setPVariants([
      { size: '30ml', pricePkr: 3800, stock: 15 },
      { size: '50ml', pricePkr: 5800, stock: 20 },
    ]);
    setShowProductForm(true);
  };

  const openEditProductForm = (product: Product) => {
    setEditingProductId(product.id);
    setPName(product.name);
    setPSlug(product.slug);
    setPSubtitle(product.subtitle);
    setPCategory(product.category);
    setPCollectionTag(product.collectionTag);
    setPConcentration(product.concentration);
    setPDescription(product.description);
    setPTopNotes(product.notes.top);
    setPHeartNotes(product.notes.heart);
    setPBaseNotes(product.notes.base);
    setPImageUrl(product.imageUrl);
    setPIsActive(product.isActive);
    setPVariants(
      product.variants.length > 0
        ? product.variants.map((v) => ({ ...v }))
        : [{ size: '50ml', pricePkr: product.basePricePkr, stock: product.totalStock }]
    );
    setShowProductForm(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingProduct) return;

    const cleanSlug =
      (pSlug || pName)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || `perfume-${Date.now()}`;

    const sanitizedVariants = pVariants
      .slice(0, 6)
      .filter((v) => v.size.trim().length > 0)
      .map((v) => ({
        size: v.size.trim().slice(0, 30),
        pricePkr: Math.max(0, Number(v.pricePkr) || 0),
        stock: Math.max(0, Math.floor(Number(v.stock) || 0)),
      }));

    if (sanitizedVariants.length === 0) {
      notify('Please add at least one bottle size variant.');
      return;
    }

    const basePricePkr = Math.min(...sanitizedVariants.map((v) => v.pricePkr));
    const totalStock = sanitizedVariants.reduce((sum, v) => sum + v.stock, 0);

    const productId = editingProductId || `ek-${cleanSlug}`.slice(0, 64);

    setSavingProduct(true);
    try {
      const payload = {
        slug: cleanSlug.slice(0, 120),
        name: pName.trim().slice(0, 100),
        subtitle: pSubtitle.trim().slice(0, 140),
        category: pCategory,
        collectionTag: pCollectionTag,
        concentration: pConcentration,
        description: pDescription.trim().slice(0, 1500),
        notes: {
          top: (pTopNotes.trim() || 'Bergamot').slice(0, 200),
          heart: (pHeartNotes.trim() || 'Amber').slice(0, 200),
          base: (pBaseNotes.trim() || 'Musk').slice(0, 200),
        },
        imageUrl: pImageUrl.trim().slice(0, 500),
        variants: sanitizedVariants,
        basePricePkr,
        totalStock,
        isActive: pIsActive,
        updatedAt: serverTimestamp(),
      };

      if (editingProductId) {
        await updateDoc(doc(db, 'products', productId), payload);
        notify('Product updated.');
      } else {
        await setDoc(doc(db, 'products', productId), {
          ...payload,
          createdAt: serverTimestamp(),
        });
        notify('New fragrance added to store.');
      }

      setShowProductForm(false);
      await loadAdminData();
      onProductsChanged();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `products/${productId}`);
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    try {
      await deleteDoc(doc(db, 'products', productId));
      setConfirmDeleteId(null);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      onProductsChanged();
      notify('Product removed.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
    }
  };

  const handleToggleInquiryStatus = async (inquiry: Inquiry) => {
    const nextStatus = inquiry.status === 'New' ? 'Reviewed' : 'New';
    try {
      await updateDoc(doc(db, 'inquiries', inquiry.id), {
        status: nextStatus,
      });
      setInquiries((prev) =>
        prev.map((i) => (i.id === inquiry.id ? { ...i, status: nextStatus } : i))
      );
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.UPDATE,
        `inquiries/${inquiry.id}`
      );
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingReview) return;
    setSavingReview(true);
    const revId = `rev-${Date.now()}`;
    try {
      await setDoc(doc(db, 'reviews', revId), {
        customerName: rName.trim().slice(0, 80),
        city: rCity.trim().slice(0, 60),
        productName: rProduct.trim().slice(0, 100),
        rating: Math.min(5, Math.max(1, Number(rRating) || 5)),
        comment: rComment.trim().slice(0, 600),
        isPublished: true,
        createdAt: serverTimestamp(),
      });
      setRName('');
      setRCity('');
      setRProduct('');
      setRComment('');
      await loadAdminData();
      onReviewsChanged();
      notify('Customer review published.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `reviews/${revId}`);
    } finally {
      setSavingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    try {
      await deleteDoc(doc(db, 'reviews', reviewId));
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      onReviewsChanged();
      notify('Review deleted.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `reviews/${reviewId}`);
    }
  };

  const stats = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'Cancelled');
    const totalRevenue = validOrders.reduce((s, o) => s + o.totalPkr, 0);
    const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
    const lowStockProducts = products.filter((p) => p.totalStock <= 15).length;
    return {
      totalRevenue,
      totalOrders: orders.length,
      pendingOrders,
      lowStockProducts,
    };
  }, [orders, products]);

  const filteredOrders = useMemo(
    () =>
      statusFilter === 'All'
        ? orders
        : orders.filter((o) => o.status === statusFilter),
    [orders, statusFilter]
  );

  if (!authReady || checkingRole) {
    return (
      <div className="bg-[#F4EFE6] min-h-[70vh] flex items-center justify-center p-6">
        <p className="text-sm text-[#171717]/70">Verifying admin session...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-[#F4EFE6] min-h-[75vh] flex items-center justify-center p-6">
        <div className="bg-white border border-[#171717]/10 p-8 sm:p-10 max-w-md w-full text-center">
          <Shield
            className="w-8 h-8 text-[#8C6829] mx-auto mb-4"
            aria-hidden="true"
          />
          <h1 className="font-display text-3xl font-semibold text-[#171717] mb-2">
            Store Admin Access
          </h1>
          <p className="text-sm text-[#171717]/70 leading-relaxed mb-6">
            Sign in with the authorized store owner Google account to manage E.K PERFUMES products, stock levels, and customer orders.
          </p>
          {authError && (
            <p className="text-xs text-[#991B1B] mb-4">{authError}</p>
          )}
          <button
            type="button"
            onClick={handleSignIn}
            className="w-full py-3 bg-[#171717] text-white text-sm font-semibold hover:bg-[#171717]/90 transition-colors cursor-pointer"
          >
            Sign In with Google
          </button>
        </div>
      </div>
    );
  }

  if (!isAuthorizedAdmin) {
    return (
      <div className="bg-[#F4EFE6] min-h-[75vh] flex items-center justify-center p-6">
        <div className="bg-white border border-[#171717]/10 p-8 sm:p-10 max-w-md w-full text-center">
          <AlertTriangle
            className="w-8 h-8 text-[#991B1B] mx-auto mb-4"
            aria-hidden="true"
          />
          <h1 className="font-display text-3xl font-semibold text-[#171717] mb-2">
            Access Restricted
          </h1>
          <p className="text-sm text-[#171717]/70 leading-relaxed mb-6">
            Signed in as <span className="font-medium text-[#171717]">{user.email}</span>. Administrative tools are restricted to verified store owners.
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="px-6 py-2.5 bg-[#171717] text-white text-sm font-semibold hover:bg-[#171717]/90 transition-colors cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F4EFE6] min-h-[80vh] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#171717]/10 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8C6829] mb-1">
              Store Operations
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#171717]">
              E.K PERFUMES Admin Dashboard
            </h1>
            <p className="text-xs text-[#171717]/65 mt-1">
              Signed in as {user.email}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {products.length === 0 && (
              <button
                type="button"
                onClick={handleSeedCatalog}
                className="px-4 py-2 bg-[#C9A15B] text-[#171717] text-xs font-semibold hover:bg-[#D4AE6A] transition-colors cursor-pointer"
              >
                Publish 6 Signature Perfumes to Database
              </button>
            )}
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#171717]/15 text-xs font-semibold text-[#171717] hover:border-[#171717] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {actionMessage && (
          <div
            role="status"
            className="mb-6 px-4 py-3 bg-[#171717] text-[#C9A15B] text-xs font-medium"
          >
            {actionMessage}
          </div>
        )}

        {/* KPI Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white border border-[#171717]/10 p-5">
            <p className="text-xs text-[#171717]/60">Total Sales (Active)</p>
            <p className="font-display text-2xl sm:text-3xl font-semibold text-[#171717] mt-1 tabular-nums">
              {formatPkr(stats.totalRevenue)}
            </p>
          </div>
          <div className="bg-white border border-[#171717]/10 p-5">
            <p className="text-xs text-[#171717]/60">Total Orders</p>
            <p className="font-display text-2xl sm:text-3xl font-semibold text-[#171717] mt-1 tabular-nums">
              {stats.totalOrders}
            </p>
          </div>
          <div className="bg-white border border-[#171717]/10 p-5">
            <p className="text-xs text-[#171717]/60">Pending Orders</p>
            <p className="font-display text-2xl sm:text-3xl font-semibold text-[#8C6829] mt-1 tabular-nums">
              {stats.pendingOrders}
            </p>
          </div>
          <div className="bg-white border border-[#171717]/10 p-5">
            <p className="text-xs text-[#171717]/60">Low-Stock Products (&le;15)</p>
            <p className="font-display text-2xl sm:text-3xl font-semibold text-[#991B1B] mt-1 tabular-nums">
              {stats.lowStockProducts}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {(
            [
              { id: 'orders', label: `Orders (${orders.length})` },
              { id: 'products', label: `Products & Inventory (${products.length})` },
              { id: 'inquiries', label: `Inquiries (${inquiries.length})` },
              { id: 'reviews', label: `Reviews (${reviews.length})` },
            ] as { id: AdminTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#171717] text-white'
                  : 'bg-white border border-[#171717]/10 text-[#171717]/75 hover:text-[#171717]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loadingData && (
          <p className="text-xs text-[#171717]/60 mb-4">Syncing Firestore records...</p>
        )}

        {/* TAB 1: ORDERS */}
        {activeTab === 'orders' && (
          <div className="bg-white border border-[#171717]/10 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <h2 className="font-display text-2xl font-semibold text-[#171717]">
                Customer Orders
              </h2>
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'All' | OrderStatus)
                }
                aria-label="Filter orders by status"
                className="px-3.5 py-2 bg-[#FAF7F2] border border-[#171717]/15 text-xs font-medium text-[#171717]"
              >
                <option value="All">All Statuses</option>
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {filteredOrders.length === 0 ? (
              <p className="text-sm text-[#171717]/65 py-8 text-center">
                No orders found for the selected filter.
              </p>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="p-5 bg-[#FAF7F2] border border-[#171717]/10 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="font-mono text-xs font-semibold text-[#8C6829]">
                          {order.orderNumber}
                        </p>
                        <h3 className="text-base font-semibold text-[#171717] mt-0.5">
                          {order.customerName} ·{' '}
                          <span className="tabular-nums font-normal text-[#171717]/80">
                            {order.phone}
                          </span>
                        </h3>
                        <p className="text-xs text-[#171717]/70 mt-1">
                          {order.address}, {order.city}
                        </p>
                        {order.notes && (
                          <p className="text-xs text-[#171717]/65 mt-1">
                            Note: {order.notes}
                          </p>
                        )}
                      </div>

                      <div className="text-right">
                        <p className="text-lg font-semibold text-[#171717] tabular-nums">
                          {formatPkr(order.totalPkr)}
                        </p>
                        <p className="text-xs text-[#171717]/65">
                          {order.paymentMethod}
                        </p>
                      </div>
                    </div>

                    <div className="text-xs text-[#171717]/80 border-t border-[#171717]/10 pt-3 flex flex-wrap gap-x-4 gap-y-1">
                      {order.items.map((item, idx) => (
                        <span key={idx}>
                          {item.name} ({item.size}) × {item.quantity} —{' '}
                          <span className="tabular-nums">
                            {formatPkr(item.unitPrice * item.quantity)}
                          </span>
                        </span>
                      ))}
                    </div>

                    <div className="pt-3 border-t border-[#171717]/10 flex flex-wrap items-center gap-4">
                      <label className="text-xs font-medium text-[#171717]/75 flex items-center gap-2">
                        <span>Order Status:</span>
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleOrderUpdate(
                              order.id,
                              e.target.value as OrderStatus,
                              order.paymentStatus
                            )
                          }
                          className="px-2.5 py-1.5 bg-white border border-[#171717]/20 text-xs font-semibold text-[#171717]"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="text-xs font-medium text-[#171717]/75 flex items-center gap-2">
                        <span>Payment:</span>
                        <select
                          value={order.paymentStatus}
                          onChange={(e) =>
                            handleOrderUpdate(
                              order.id,
                              order.status,
                              e.target.value as PaymentStatus
                            )
                          }
                          className="px-2.5 py-1.5 bg-white border border-[#171717]/20 text-xs font-semibold text-[#171717]"
                        >
                          {PAYMENT_STATUSES.map((ps) => (
                            <option key={ps} value={ps}>
                              {ps}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PRODUCTS & INVENTORY */}
        {activeTab === 'products' && (
          <div className="space-y-6">
            <div className="bg-white border border-[#171717]/10 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <h2 className="font-display text-2xl font-semibold text-[#171717]">
                  Perfume Catalog &amp; Stock
                </h2>
                <button
                  type="button"
                  onClick={openNewProductForm}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#C9A15B] text-[#171717] text-xs font-semibold hover:bg-[#D4AE6A] cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Add Perfume</span>
                </button>
              </div>

              {products.length === 0 ? (
                <div className="py-10 text-center">
                  <Package
                    className="w-8 h-8 text-[#171717]/30 mx-auto mb-3"
                    aria-hidden="true"
                  />
                  <p className="text-sm text-[#171717]/70 mb-4">
                    No products are saved in Firestore yet. The storefront currently displays the default curated catalog.
                  </p>
                  <button
                    type="button"
                    onClick={handleSeedCatalog}
                    className="px-5 py-2.5 bg-[#171717] text-white text-xs font-semibold hover:bg-[#171717]/90 cursor-pointer"
                  >
                    Publish 6 Signature Perfumes Now
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-[#171717]/15 text-xs text-[#171717]/60">
                        <th className="py-3 pr-4 font-semibold">Product</th>
                        <th className="py-3 px-3 font-semibold">Category</th>
                        <th className="py-3 px-3 font-semibold">Base Price</th>
                        <th className="py-3 px-3 font-semibold">Total Stock</th>
                        <th className="py-3 px-3 font-semibold">Visibility</th>
                        <th className="py-3 pl-3 text-right font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#171717]/10">
                      {products.map((product) => (
                        <tr key={product.id}>
                          <td className="py-3.5 pr-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 bg-[#FAF7F2] shrink-0 overflow-hidden border border-[#171717]/10">
                                <ResilientImage
                                  src={product.imageUrl}
                                  alt={product.name}
                                  fallbackTitle={product.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div>
                                <p className="font-semibold text-[#171717]">
                                  {product.name}
                                </p>
                                <p className="text-xs text-[#171717]/60">
                                  {product.variants.map((v) => v.size).join(', ')}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-3 text-xs text-[#171717]/75">
                            {product.category}
                          </td>
                          <td className="py-3.5 px-3 font-medium tabular-nums">
                            {formatPkr(product.basePricePkr)}
                          </td>
                          <td className="py-3.5 px-3 tabular-nums">
                            <span
                              className={`text-xs font-semibold ${
                                product.totalStock === 0
                                  ? 'text-[#991B1B]'
                                  : product.totalStock <= 15
                                  ? 'text-[#9A5B13]'
                                  : 'text-[#166534]'
                              }`}
                            >
                              {product.totalStock} units
                            </span>
                          </td>
                          <td className="py-3.5 px-3 text-xs">
                            {product.isActive ? 'Published' : 'Hidden'}
                          </td>
                          <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditProductForm(product)}
                                className="px-3 py-1.5 border border-[#171717]/20 text-xs font-medium hover:border-[#171717] cursor-pointer"
                              >
                                Edit
                              </button>
                              {confirmDeleteId === product.id ? (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteProduct(product.id)}
                                  className="px-3 py-1.5 bg-[#991B1B] text-white text-xs font-medium cursor-pointer"
                                >
                                  Confirm
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(product.id)}
                                  aria-label={`Delete ${product.name}`}
                                  className="p-1.5 text-[#171717]/50 hover:text-[#991B1B] cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Product Add / Edit Form */}
            {showProductForm && (
              <form
                onSubmit={handleSaveProduct}
                className="bg-white border border-[#171717]/15 p-6 sm:p-8 space-y-5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-2xl font-semibold text-[#171717]">
                    {editingProductId ? 'Edit Perfume' : 'Add New Perfume'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowProductForm(false)}
                    className="text-xs font-semibold text-[#171717]/60 hover:text-[#171717] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Perfume Name *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={pName}
                      onChange={(e) => setPName(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#171717]/15 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      URL Slug (lowercase &amp; hyphens)
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={pSlug}
                      onChange={(e) => setPSlug(e.target.value)}
                      placeholder="auto-generated if blank"
                      className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#171717]/15 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Category
                    </label>
                    <select
                      value={pCategory}
                      onChange={(e) =>
                        setPCategory(e.target.value as FragranceCategory)
                      }
                      className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#171717]/15 text-sm"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Collection Tag
                    </label>
                    <select
                      value={pCollectionTag}
                      onChange={(e) =>
                        setPCollectionTag(e.target.value as CollectionTag)
                      }
                      className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#171717]/15 text-sm"
                    >
                      {COLLECTION_TAGS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Concentration
                    </label>
                    <select
                      value={pConcentration}
                      onChange={(e) =>
                        setPConcentration(e.target.value as ConcentrationType)
                      }
                      className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#171717]/15 text-sm"
                    >
                      {CONCENTRATIONS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Short Subtitle *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={140}
                    value={pSubtitle}
                    onChange={(e) => setPSubtitle(e.target.value)}
                    placeholder="e.g. Smoky Agarwood & Spiced Cedar"
                    className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#171717]/15 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Detailed Description *
                  </label>
                  <textarea
                    required
                    rows={3}
                    maxLength={1500}
                    value={pDescription}
                    onChange={(e) => setPDescription(e.target.value)}
                    className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#171717]/15 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Top Notes *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={200}
                      value={pTopNotes}
                      onChange={(e) => setPTopNotes(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#171717]/15 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Heart Notes *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={200}
                      value={pHeartNotes}
                      onChange={(e) => setPHeartNotes(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#171717]/15 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Base Notes *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={200}
                      value={pBaseNotes}
                      onChange={(e) => setPBaseNotes(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#171717]/15 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Studio Image Preset
                    </label>
                    <select
                      value={pImageUrl}
                      onChange={(e) => setPImageUrl(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#171717]/15 text-sm"
                    >
                      {STUDIO_IMAGE_PRESETS.map((preset) => (
                        <option key={preset.path} value={preset.path}>
                          {preset.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Image URL (Editable) *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={500}
                      value={pImageUrl}
                      onChange={(e) => setPImageUrl(e.target.value)}
                      className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#171717]/15 text-sm"
                    />
                  </div>
                </div>

                {/* Variants */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold">
                      Bottle Sizes, PKR Pricing &amp; Stock
                    </label>
                    {pVariants.length < 6 && (
                      <button
                        type="button"
                        onClick={() =>
                          setPVariants((prev) => [
                            ...prev,
                            { size: '100ml', pricePkr: 8500, stock: 10 },
                          ])
                        }
                        className="text-xs font-semibold text-[#8C6829] hover:underline cursor-pointer"
                      >
                        + Add Size
                      </button>
                    )}
                  </div>
                  <div className="space-y-2">
                    {pVariants.map((variant, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                        <input
                          type="text"
                          placeholder="Size (e.g. 50ml)"
                          value={variant.size}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPVariants((prev) =>
                              prev.map((v, i) =>
                                i === idx ? { ...v, size: val } : v
                              )
                            );
                          }}
                          className="col-span-4 px-3 py-2 bg-[#FAF7F2] border border-[#171717]/15 text-sm"
                        />
                        <input
                          type="number"
                          min={0}
                          placeholder="Price PKR"
                          value={variant.pricePkr}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setPVariants((prev) =>
                              prev.map((v, i) =>
                                i === idx ? { ...v, pricePkr: val } : v
                              )
                            );
                          }}
                          className="col-span-4 px-3 py-2 bg-[#FAF7F2] border border-[#171717]/15 text-sm tabular-nums"
                        />
                        <input
                          type="number"
                          min={0}
                          placeholder="Stock"
                          value={variant.stock}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setPVariants((prev) =>
                              prev.map((v, i) =>
                                i === idx ? { ...v, stock: val } : v
                              )
                            );
                          }}
                          className="col-span-3 px-3 py-2 bg-[#FAF7F2] border border-[#171717]/15 text-sm tabular-nums"
                        />
                        {pVariants.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setPVariants((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            aria-label="Remove size"
                            className="col-span-1 text-center text-xs text-[#991B1B] cursor-pointer"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pIsActive}
                    onChange={(e) => setPIsActive(e.target.checked)}
                    className="accent-[#171717]"
                  />
                  <span>Published on Storefront</span>
                </label>

                <div className="pt-2 flex gap-3">
                  <button
                    type="submit"
                    disabled={savingProduct}
                    className="px-6 py-2.5 bg-[#171717] text-white text-xs font-semibold hover:bg-[#171717]/90 cursor-pointer"
                  >
                    {savingProduct ? 'Saving...' : 'Save Perfume'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowProductForm(false)}
                    className="px-5 py-2.5 border border-[#171717]/20 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* TAB 3: INQUIRIES */}
        {activeTab === 'inquiries' && (
          <div className="bg-white border border-[#171717]/10 p-5 sm:p-6">
            <h2 className="font-display text-2xl font-semibold text-[#171717] mb-5">
              Customer Inquiries
            </h2>
            {inquiries.length === 0 ? (
              <p className="text-sm text-[#171717]/65 py-8 text-center">
                No inquiries received yet.
              </p>
            ) : (
              <div className="space-y-4">
                {inquiries.map((inq) => (
                  <div
                    key={inq.id}
                    className="p-4 bg-[#FAF7F2] border border-[#171717]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#171717]">
                        {inq.name} ·{' '}
                        <span className="font-normal text-[#171717]/75">
                          {inq.contact}
                        </span>
                      </p>
                      <p className="text-sm text-[#171717]/80 mt-1">
                        {inq.message}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleInquiryStatus(inq)}
                      className={`px-3.5 py-1.5 text-xs font-semibold shrink-0 cursor-pointer ${
                        inq.status === 'New'
                          ? 'bg-[#C9A15B] text-[#171717]'
                          : 'bg-[#171717] text-white'
                      }`}
                    >
                      {inq.status}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: REVIEWS */}
        {activeTab === 'reviews' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 bg-white border border-[#171717]/10 p-5 sm:p-6">
              <h2 className="font-display text-2xl font-semibold text-[#171717] mb-4">
                Published Customer Reviews
              </h2>
              {reviews.length === 0 ? (
                <p className="text-sm text-[#171717]/65 py-6">
                  No reviews in Firestore yet. Add genuine customer testimonials using the form.
                </p>
              ) : (
                <div className="space-y-3">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="p-4 bg-[#FAF7F2] border border-[#171717]/10 flex items-start justify-between gap-4"
                    >
                      <div>
                        <p className="text-xs font-semibold text-[#8C6829]">
                          {rev.customerName} ({rev.city}) · {rev.productName} ·{' '}
                          {rev.rating}/5
                        </p>
                        <p className="text-sm text-[#171717]/80 mt-1">
                          {rev.comment}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(rev.id)}
                        aria-label={`Delete review by ${rev.customerName}`}
                        className="text-[#171717]/45 hover:text-[#991B1B] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={handleAddReview}
              className="lg:col-span-5 bg-white border border-[#171717]/10 p-5 sm:p-6 space-y-4"
            >
              <h3 className="font-display text-2xl font-semibold text-[#171717]">
                Publish Genuine Review
              </h3>
              <input
                type="text"
                required
                maxLength={80}
                value={rName}
                onChange={(e) => setRName(e.target.value)}
                placeholder="Customer Name"
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#171717]/15 text-sm"
              />
              <input
                type="text"
                required
                maxLength={60}
                value={rCity}
                onChange={(e) => setRCity(e.target.value)}
                placeholder="City (e.g. Karachi)"
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#171717]/15 text-sm"
              />
              <input
                type="text"
                required
                maxLength={100}
                value={rProduct}
                onChange={(e) => setRProduct(e.target.value)}
                placeholder="Perfume Purchased (e.g. Oud Royal — 50ml)"
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#171717]/15 text-sm"
              />
              <select
                value={rRating}
                onChange={(e) => setRRating(Number(e.target.value))}
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#171717]/15 text-sm"
              >
                <option value={5}>5 Stars</option>
                <option value={4}>4 Stars</option>
                <option value={3}>3 Stars</option>
              </select>
              <textarea
                required
                rows={3}
                maxLength={600}
                value={rComment}
                onChange={(e) => setRComment(e.target.value)}
                placeholder="Verified customer comment..."
                className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#171717]/15 text-sm"
              />
              <button
                type="submit"
                disabled={savingReview}
                className="w-full py-2.5 bg-[#171717] text-white text-xs font-semibold hover:bg-[#171717]/90 cursor-pointer"
              >
                {savingReview ? 'Publishing...' : 'Publish Review'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
