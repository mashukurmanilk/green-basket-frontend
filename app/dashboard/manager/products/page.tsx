"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Edit3,
  Loader2,
  Package,
  Plus,
  Search,
  Store,
  Trash2,
  X,
} from "lucide-react";
import DashboardShell from "@/components/dashboard/DashboardShell";
import {
  ConfirmModal,
  DashboardSkeleton,
  EmptyState,
  ErrorBanner,
  PaginationBar,
  StockBadge,
} from "@/components/dashboard/ui";
import { formatMoney } from "@/lib/format";

type CategoryOption = {
  id: string;
  name: string;
  slug: string;
};

type StoreInfo = {
  _id?: string;
  name: string;
  address?: string;
  logo?: string;
};

type ManagerProduct = {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  unit: string;
  price: number;
  discountPrice: number | null;
  onOffer: boolean;
  stock: number;
  isActive: boolean;
  category: CategoryOption | null;
};

type ProductDraft = {
  name: string;
  categoryId: string;
  unit: string;
  price: string;
  discountPrice: string;
  stock: string;
  imageUrl: string;
  description: string;
  isActive: boolean;
};

const EMPTY_DRAFT: ProductDraft = {
  name: "",
  categoryId: "",
  unit: "1 kg",
  price: "",
  discountPrice: "",
  stock: "10",
  imageUrl: "",
  description: "",
  isActive: true,
};

export default function ManagerProductsPage() {
  const [store, setStore] = useState<StoreInfo | null>(null);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [products, setProducts] = useState<ManagerProduct[]>([]);
  const [q, setQ] = useState("");
  const [stockFilter, setStockFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Add / Edit Product modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ManagerProduct | null>(null);
  const [draft, setDraft] = useState<ProductDraft>(EMPTY_DRAFT);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState<ManagerProduct | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Edit Store modal
  const [storeModalOpen, setStoreModalOpen] = useState(false);
  const [storeDraft, setStoreDraft] = useState({ name: "", address: "", logo: "" });
  const [storeSaving, setStoreSaving] = useState(false);
  const [storeError, setStoreError] = useState<string | null>(null);

  const [refreshKey, setRefreshKey] = useState(0);

  const loadProducts = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/categories", { cache: "no-store" }),
      fetch("/api/manager/store", { cache: "no-store" }),
    ])
      .then(async ([catRes, storeRes]) => {
        if (!active) return;
        if (catRes.ok) {
          const catJson = (await catRes.json().catch(() => null)) as {
            items?: CategoryOption[];
          } | null;
          if (active && Array.isArray(catJson?.items)) setCategories(catJson.items);
        }
        if (storeRes.ok) {
          const storeJson = (await storeRes.json().catch(() => null)) as {
            store?: StoreInfo;
          } | null;
          if (active && storeJson?.store) setStore(storeJson.store);
        }
      })
      .catch(() => {
        /* non-fatal */
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page), limit: "12" });
    if (q.trim()) params.set("q", q.trim());
    if (stockFilter) params.set("stock", stockFilter);

    fetch(`/api/manager/products?${params.toString()}`, { cache: "no-store" })
      .then(async (res) => {
        const json = (await res.json().catch(() => null)) as {
          success?: boolean;
          message?: string;
          items?: ManagerProduct[];
          total?: number;
          totalPages?: number;
        } | null;
        if (!active) return;
        if (!res.ok || !json?.success) {
          setError(json?.message ?? "Could not load your products.");
          return;
        }
        setProducts(json.items ?? []);
        setTotal(json.total ?? 0);
        setTotalPages(json.totalPages ?? 1);
        setError(null);
      })
      .catch(() => {
        if (active) setError("Could not reach the server. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, q, stockFilter, refreshKey]);

  const openAddModal = () => {
    setEditing(null);
    setDraft({
      ...EMPTY_DRAFT,
      categoryId: categories[0]?.id ?? "",
    });
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (product: ManagerProduct) => {
    setEditing(product);
    setDraft({
      name: product.name,
      categoryId: product.category?.id ?? categories[0]?.id ?? "",
      unit: product.unit,
      price: String(product.price),
      discountPrice: product.discountPrice != null ? String(product.discountPrice) : "",
      stock: String(product.stock),
      imageUrl: product.imageUrl ?? "",
      description: product.description ?? "",
      isActive: product.isActive,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setToast(null);

    const price = Number(draft.price);
    const discount = draft.discountPrice.trim() ? Number(draft.discountPrice) : null;
    const stock = Number(draft.stock);

    if (draft.name.trim().length < 2) {
      setFormError("Product name must be at least 2 characters.");
      return;
    }
    if (!draft.categoryId) {
      setFormError("Select a category.");
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setFormError("Price must be greater than 0.");
      return;
    }
    if (discount !== null && (!Number.isFinite(discount) || discount < 0 || discount >= price)) {
      setFormError("Discount price must be lower than the regular price.");
      return;
    }
    if (!Number.isInteger(stock) || stock < 0) {
      setFormError("Stock must be a non-negative whole number.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: draft.name.trim(),
        categoryId: draft.categoryId,
        unit: draft.unit.trim() || "1 unit",
        price,
        discountPrice: discount,
        stock,
        imageUrl: draft.imageUrl.trim(),
        description: draft.description.trim(),
        isActive: draft.isActive,
      };

      const res = await fetch(
        editing
          ? `/api/manager/products/${encodeURIComponent(editing.id)}`
          : "/api/manager/products",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const json = (await res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!res.ok || !json?.success) {
        setFormError(json?.message ?? "Could not save product.");
        return;
      }

      setModalOpen(false);
      setToast(
        editing ? `Updated "${payload.name}".` : `Added "${payload.name}" to your store.`,
      );
      await loadProducts();
    } catch {
      setFormError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError(null);
    setToast(null);
    try {
      const res = await fetch(
        `/api/manager/products/${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" },
      );
      const json = (await res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!res.ok || !json?.success) {
        setError(json?.message ?? "Could not delete product.");
        return;
      }

      setToast(`Deleted "${deleteTarget.name}".`);
      setDeleteTarget(null);
      await loadProducts();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  const openStoreModal = () => {
    setStoreDraft({
      name: store?.name ?? "",
      address: store?.address ?? "",
      logo: store?.logo ?? "",
    });
    setStoreError(null);
    setStoreModalOpen(true);
  };

  const saveStore = async (e: React.FormEvent) => {
    e.preventDefault();
    setStoreError(null);
    if (storeDraft.name.trim().length < 2) {
      setStoreError("Store name must be at least 2 characters.");
      return;
    }

    setStoreSaving(true);
    try {
      const res = await fetch("/api/manager/store", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: storeDraft.name.trim(),
          address: storeDraft.address.trim(),
          logo: storeDraft.logo.trim(),
        }),
      });
      const json = (await res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        store?: StoreInfo;
      } | null;

      if (!res.ok || !json?.success) {
        setStoreError(json?.message ?? "Could not update store details.");
        return;
      }
      if (json.store) setStore(json.store);
      setStoreModalOpen(false);
      setToast("Store details updated.");
    } catch {
      setStoreError("Could not reach the server. Please try again.");
    } finally {
      setStoreSaving(false);
    }
  };

  return (
    <DashboardShell
      role="manager"
      title="My Store"
      subtitle="Add, edit, or remove products belonging exclusively to your store."
    >
      {/* Store Info Card */}
      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-ink-950/10 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-brand-100 text-brand-700">
            {store?.logo && /^https?:\/\//.test(store.logo) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={store.logo}
                alt={store.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <Store className="h-6 w-6" />
            )}
          </div>
          <div>
            <p className="font-display text-lg text-ink-950 uppercase">
              {store?.name ?? "Your Store"}
            </p>
            <p className="text-xs text-ink-600">
              {store?.address || "No store address added yet."}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={openStoreModal}
            className="inline-flex items-center gap-1.5 rounded-full border border-ink-950/15 px-4 py-2 text-xs font-bold text-ink-950 transition hover:border-brand-500"
          >
            <Edit3 className="h-3.5 w-3.5" />
            Edit Store
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-5 py-2 text-xs font-bold text-ink-950 uppercase transition hover:bg-brand-400"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex max-w-md flex-1 items-center gap-2 rounded-full border border-ink-950/15 bg-white px-4 py-2.5 focus-within:border-brand-500">
          <Search className="h-4 w-4 shrink-0 text-ink-600" />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search your products…"
            className="min-w-0 flex-1 bg-transparent text-sm text-ink-950 outline-none"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {[
            { value: "", label: "All stock" },
            { value: "available", label: "Available" },
            { value: "low", label: "Low stock" },
            { value: "out", label: "Out of stock" },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => {
                setStockFilter(opt.value);
                setPage(1);
              }}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                stockFilter === opt.value
                  ? "bg-ink-950 text-brand-400"
                  : "border border-ink-950/15 bg-white text-ink-700 hover:border-brand-500"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className="mb-5 flex items-center gap-2 rounded-2xl border border-brand-200 bg-brand-50 px-5 py-3 text-sm font-semibold text-brand-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-600" />
          {toast}
        </div>
      )}

      {error && (
        <div className="mb-5">
          <ErrorBanner message={error} onRetry={() => void loadProducts()} />
        </div>
      )}

      {loading ? (
        <DashboardSkeleton cards={4} />
      ) : products.length === 0 ? (
        <EmptyState
          icon={<Package className="h-7 w-7" />}
          title="No products found"
          description="Add your first product to start receiving orders from GreenBasket customers."
          actionLabel="Add Product"
          onAction={openAddModal}
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-ink-950/10 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-ink-950/10 bg-cream/60 text-[11px] font-bold tracking-wider text-ink-600 uppercase">
                    <th className="px-5 py-3.5">Product</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Price</th>
                    <th className="px-4 py-3.5">Stock</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-950/5">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-cream/50">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-cream">
                            {product.imageUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={product.imageUrl}
                                alt={product.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <span className="flex h-full w-full items-center justify-center text-ink-600">
                                <Package className="h-5 w-5" />
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-bold text-ink-950">
                              {product.name}
                            </p>
                            <p className="text-xs text-ink-600">{product.unit}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-ink-700">
                        {product.category?.name ?? "—"}
                      </td>
                      <td className="px-4 py-3.5">
                        {product.onOffer && product.discountPrice != null ? (
                          <div>
                            <span className="font-bold text-brand-700">
                              {formatMoney(product.discountPrice)}
                            </span>
                            <span className="ml-2 text-xs text-ink-600 line-through">
                              {formatMoney(product.price)}
                            </span>
                          </div>
                        ) : (
                          <span className="font-bold text-ink-950">
                            {formatMoney(product.price)}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <StockBadge stock={product.stock} />
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                            product.isActive
                              ? "border-brand-200 bg-brand-50 text-brand-800"
                              : "border-ink-950/15 bg-cream text-ink-600"
                          }`}
                        >
                          {product.isActive ? "Active" : "Hidden"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            aria-label={`Edit ${product.name}`}
                            className="inline-flex items-center gap-1 rounded-full border border-ink-950/15 px-3 py-1.5 text-xs font-bold text-ink-950 transition hover:border-brand-500"
                          >
                            <Edit3 className="h-3.5 w-3.5" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(product)}
                            aria-label={`Delete ${product.name}`}
                            className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 transition hover:bg-red-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <PaginationBar
            page={page}
            totalPages={totalPages}
            total={total}
            onChange={setPage}
          />
        </>
      )}

      {/* Add / Edit Product Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-ink-950/70 p-4 backdrop-blur-sm"
            onClick={saving ? undefined : () => setModalOpen(false)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={saveProduct}
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-ink-950/10 bg-white p-6 shadow-2xl sm:p-8"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-xl text-ink-950 uppercase">
                  {editing ? "Edit Product" : "Add Product"}
                </h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-ink-600 hover:bg-cream"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold tracking-wider text-ink-600 uppercase">
                    Product Name *
                  </label>
                  <input
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    placeholder="Organic Avocados"
                    className="w-full rounded-xl border border-ink-950/15 px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold tracking-wider text-ink-600 uppercase">
                    Category *
                  </label>
                  <select
                    value={draft.categoryId}
                    onChange={(e) => setDraft({ ...draft, categoryId: e.target.value })}
                    className="w-full rounded-xl border border-ink-950/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                  >
                    {categories.length === 0 && <option value="">No categories loaded</option>}
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold tracking-wider text-ink-600 uppercase">
                    Unit *
                  </label>
                  <input
                    value={draft.unit}
                    onChange={(e) => setDraft({ ...draft, unit: e.target.value })}
                    placeholder="1 kg / 500 g / 1 litre"
                    className="w-full rounded-xl border border-ink-950/15 px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold tracking-wider text-ink-600 uppercase">
                    Price *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={draft.price}
                    onChange={(e) => setDraft({ ...draft, price: e.target.value })}
                    placeholder="4.99"
                    className="w-full rounded-xl border border-ink-950/15 px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold tracking-wider text-ink-600 uppercase">
                    Discount Price (optional)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={draft.discountPrice}
                    onChange={(e) =>
                      setDraft({ ...draft, discountPrice: e.target.value })
                    }
                    placeholder="3.99"
                    className="w-full rounded-xl border border-ink-950/15 px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold tracking-wider text-ink-600 uppercase">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    value={draft.stock}
                    onChange={(e) => setDraft({ ...draft, stock: e.target.value })}
                    className="w-full rounded-xl border border-ink-950/15 px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                  />
                </div>

                <div className="flex items-end pb-2">
                  <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-ink-900">
                    <input
                      type="checkbox"
                      checked={draft.isActive}
                      onChange={(e) =>
                        setDraft({ ...draft, isActive: e.target.checked })
                      }
                      className="h-4 w-4 accent-brand-600"
                    />
                    Visible in public shop
                  </label>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold tracking-wider text-ink-600 uppercase">
                    Image URL
                  </label>
                  <input
                    type="url"
                    value={draft.imageUrl}
                    onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full rounded-xl border border-ink-950/15 px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold tracking-wider text-ink-600 uppercase">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={draft.description}
                    onChange={(e) =>
                      setDraft({ ...draft, description: e.target.value })
                    }
                    placeholder="Describe freshness, origin, and storage tips…"
                    className="w-full resize-none rounded-xl border border-ink-950/15 px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700"
                >
                  {formError}
                </p>
              )}

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                  className="rounded-full border border-ink-950/15 px-5 py-2.5 text-sm font-bold text-ink-950 hover:bg-cream"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-2.5 text-sm font-bold text-ink-950 transition hover:bg-brand-400 disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editing ? "Save Changes" : "Add Product"}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Store Modal */}
      <AnimatePresence>
        {storeModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-ink-950/70 p-4 backdrop-blur-sm"
            onClick={storeSaving ? undefined : () => setStoreModalOpen(false)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={saveStore}
              className="w-full max-w-lg rounded-3xl border border-ink-950/10 bg-white p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-xl text-ink-950 uppercase">
                  Edit Store Info
                </h2>
                <button
                  type="button"
                  onClick={() => setStoreModalOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-ink-600 hover:bg-cream"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-bold tracking-wider text-ink-600 uppercase">
                    Store Name *
                  </label>
                  <input
                    value={storeDraft.name}
                    onChange={(e) =>
                      setStoreDraft({ ...storeDraft, name: e.target.value })
                    }
                    className="w-full rounded-xl border border-ink-950/15 px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold tracking-wider text-ink-600 uppercase">
                    Address
                  </label>
                  <input
                    value={storeDraft.address}
                    onChange={(e) =>
                      setStoreDraft({ ...storeDraft, address: e.target.value })
                    }
                    placeholder="House 12, Road 4, Dhanmondi"
                    className="w-full rounded-xl border border-ink-950/15 px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold tracking-wider text-ink-600 uppercase">
                    Logo URL
                  </label>
                  <input
                    type="url"
                    value={storeDraft.logo}
                    onChange={(e) =>
                      setStoreDraft({ ...storeDraft, logo: e.target.value })
                    }
                    placeholder="https://example.com/logo.png"
                    className="w-full rounded-xl border border-ink-950/15 px-4 py-2.5 text-sm outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              {storeError && (
                <p
                  role="alert"
                  className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700"
                >
                  {storeError}
                </p>
              )}

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setStoreModalOpen(false)}
                  className="rounded-full border border-ink-950/15 px-5 py-2.5 text-sm font-bold text-ink-950 hover:bg-cream"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={storeSaving}
                  className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-2.5 text-sm font-bold text-ink-950 hover:bg-brand-400 disabled:opacity-60"
                >
                  {storeSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Store
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Product Confirmation */}
      <ConfirmModal
        open={deleteTarget !== null}
        title="Delete product?"
        description={`"${deleteTarget?.name ?? ""}" will be permanently removed from your store and any customer carts holding it.`}
        confirmLabel="Delete Product"
        destructive
        busy={deleting}
        onConfirm={() => void confirmDelete()}
        onClose={() => setDeleteTarget(null)}
      />
    </DashboardShell>
  );
}
