"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
  Search,
  ChevronDown,
  SlidersHorizontal,
  Plus,
  Pencil,
  Trash2,
  Layers,
  X,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import Pagination from "@/components/admin/Pagination";

interface Category {
  id: number;
  category_name: string;
}

interface Product {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  price: string;
  stock: number;
  image_url: string | null;
  category_id: number | null;
  categories: Category | null;
  skin_tone: string[];
  skin_type: string[];
}

const SKIN_TONES = ["Fair", "Light", "Medium", "Tan", "Deep"];
const SKIN_TYPES = ["Dry", "Oily", "Combination", "Sensitive", "Normal"];

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [editModal, setEditModal] = useState<Product | null>(null);
  const [deleteModal, setDeleteModal] = useState<Product | null>(null);
  const [stockModal, setStockModal] = useState<Product | null>(null);
  const [addModal, setAddModal] = useState<Partial<Product> | null>(null);
  const [newStock, setNewStock] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const pageSize = 10;

  async function fetchProducts() {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        search: debouncedSearch,
        category: selectedCategory,
        page: String(currentPage),
        pageSize: String(pageSize),
      });
      const res = await fetch(`/api/admin/products?${params.toString()}`);
      const data = await res.json();
      setProducts(data.products || []);
      setTotalProducts(data.total || 0);
    } catch (error) {
      console.error("Failed to fetch products:", error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchCategories() {
    try {
      const res = await fetch("/api/admin/categories");
      const data = await res.json();
      setCategories(data);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  }

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    fetchProducts();
  }, [debouncedSearch, selectedCategory, currentPage]);

  function openEdit(product: Product) {
    setEditModal({
      ...product,
      skin_tone: product.skin_tone || [],
      skin_type: product.skin_type || [],
    });
    setPreviewUrl(product.image_url);
    setSelectedFile(null);
  }

  async function saveEdit() {
    if (!editModal) return;
    try {
      const formData = new FormData();
      formData.append("name", editModal.name);
      formData.append("slug", editModal.slug);
      formData.append("description", editModal.description || "");
      formData.append("price", editModal.price);
      formData.append("stock", String(editModal.stock));
      formData.append(
        "category_id",
        editModal.category_id ? String(editModal.category_id) : "",
      );
      formData.append("image_url", editModal.image_url || "");
      if (selectedFile) {
        formData.append("image", selectedFile);
      }
      const category = categories.find((c) => c.id === editModal.category_id);
      const isMakeup = category?.category_name.toLowerCase().includes("makeup");
      const isSkinCare =
        category?.category_name.toLowerCase().includes("skin care") ||
        category?.category_name.toLowerCase().includes("skincare");

      if (isMakeup) {
        (editModal.skin_tone || []).forEach((tone) =>
          formData.append("skin_tone", tone),
        );
      }
      if (isSkinCare) {
        (editModal.skin_type || []).forEach((type) =>
          formData.append("skin_type", type),
        );
      }

      const res = await fetch(`/api/admin/products/${editModal.id}`, {
        method: "PUT",
        body: formData,
      });
      if (res.ok) {
        await fetchProducts();
        setEditModal(null);
        setSelectedFile(null);
        setPreviewUrl(null);
        showToast("Product updated successfully");
      } else {
        const err = await res.json();
        showToast(err.error || "Failed to save", "error");
      }
    } catch (error) {
      console.error("Failed to save edit:", error);
      alert("An unexpected error occurred while saving.");
    }
  }

  async function saveAdd() {
    if (!addModal) return;
    try {
      const formData = new FormData();
      formData.append("name", addModal.name || "");
      formData.append("slug", addModal.slug || "");
      formData.append("description", addModal.description || "");
      formData.append("price", addModal.price || "");
      formData.append("stock", String(addModal.stock || 0));
      formData.append(
        "category_id",
        addModal.category_id ? String(addModal.category_id) : "",
      );
      if (selectedFile) {
        formData.append("image", selectedFile);
      }
      const category = categories.find((c) => c.id === addModal.category_id);
      const isMakeup = category?.category_name.toLowerCase().includes("makeup");
      const isSkinCare =
        category?.category_name.toLowerCase().includes("skin care") ||
        category?.category_name.toLowerCase().includes("skincare");

      if (isMakeup) {
        (addModal.skin_tone || []).forEach((tone) =>
          formData.append("skin_tone", tone),
        );
      }
      if (isSkinCare) {
        (addModal.skin_type || []).forEach((type) =>
          formData.append("skin_type", type),
        );
      }

      const res = await fetch("/api/admin/products", {
        method: "POST",
        body: formData,
      });
      if (res.ok) {
        await fetchProducts();
        setAddModal(null);
        setSelectedFile(null);
        setPreviewUrl(null);
        showToast("Product created successfully");
      } else {
        const err = await res.json();
        showToast(err.error || "Failed to create", "error");
      }
    } catch (error) {
      console.error("Failed to add product:", error);
      alert("An unexpected error occurred while creating product.");
    }
  }

  async function confirmDelete() {
    if (deleteModal === null) return;
    try {
      const res = await fetch(`/api/admin/products/${deleteModal.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await fetchProducts();
        setDeleteModal(null);
        showToast("Product deleted successfully");
      }
    } catch (error) {
      console.error("Failed to delete product:", error);
    }
  }

  function openStock(product: Product) {
    setStockModal(product);
    setNewStock(String(product.stock));
  }

  async function saveStock() {
    if (!stockModal) return;
    const qty = parseInt(newStock, 10);
    if (isNaN(qty) || qty < 0) return;

    try {
      const res = await fetch(`/api/admin/products/${stockModal.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: qty }),
      });
      if (res.ok) {
        await fetchProducts();
        setStockModal(null);
        showToast("Stock updated successfully");
      }
    } catch (error) {
      console.error("Failed to update stock:", error);
    }
  }

  return (
    <>
      <div className="p-8 pb-0">
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={16}
            />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-gray-200 rounded-lg outline-none focus:border-gray-400 transition-colors"
            />
          </div>

          <div className="relative">
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="appearance-none pl-4 pr-8 py-2.5 text-sm bg-white border border-gray-200 rounded-lg outline-none focus:border-gray-400 transition-colors cursor-pointer min-w-[140px]"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.category_name}
                </option>
              ))}
            </select>
            <ChevronDown
              className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              size={16}
            />
          </div>

          <button
            onClick={() => {
              setAddModal({
                name: "",
                slug: "",
                price: "",
                description: "",
                stock: 0,
                category_id: null,
                image_url: "",
                skin_tone: [],
                skin_type: [],
              });
              setPreviewUrl(null);
              setSelectedFile(null);
            }}
            className="flex items-center gap-2 px-5 py-2.5 text-sm bg-stone-500 text-white rounded-lg hover:bg-stone-600 transition-colors ml-auto cursor-pointer"
          >
            <Plus size={16} />
            Add Product
          </button>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden min-h-[400px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center p-20 gap-3">
              <Loader2 className="animate-spin text-gray-400" size={40} />
              <p className="text-gray-500 font-medium">Loading products...</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-[1fr_120px_120px_100px_160px_120px_120px] items-center px-6 py-3 border-b border-gray-100 bg-gray-50/50">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                  Product
                </span>
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                  SKU (Slug)
                </span>
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                  Category
                </span>
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                  Price
                </span>
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                  Stock
                </span>
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                  Status
                </span>
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                  Actions
                </span>
              </div>

              {products.length === 0 ? (
                <div className="p-20 text-center text-gray-500">
                  No products found in database.
                </div>
              ) : (
                products.map((product, i) => {
                  const status = product.stock > 0 ? "Active" : "Out of Stock";
                  const statusColor =
                    product.stock > 0
                      ? "bg-green-50 text-green-700 border border-green-200"
                      : "bg-red-100 text-red-600 border border-red-200";

                  return (
                    <div
                      key={product.id}
                      className={`grid grid-cols-[1fr_120px_120px_100px_160px_120px_120px] items-center px-6 py-4 ${i !== products.length - 1
                        ? "border-b border-gray-100"
                        : ""
                        } hover:bg-gray-50 transition-colors`}
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0 relative">
                          {product.image_url ? (
                            <Image
                              src={product.image_url}
                              alt={product.name}
                              fill
                              className="object-cover"
                              sizes="40px"
                            />
                          ) : (
                            <div className="text-gray-300">📦</div>
                          )}
                        </div>
                        <div className="truncate">
                          <p className="text-sm font-semibold text-gray-900 truncate leading-snug">
                            {product.name}
                          </p>
                          <p className="text-xs text-gray-400 truncate">
                            {product.description || "No description"}
                          </p>
                        </div>
                      </div>

                      <span className="text-sm text-gray-500 truncate pr-4">
                        {product.slug}
                      </span>
                      <span className="text-sm text-gray-600">
                        {product.categories?.category_name || "Uncategorized"}
                      </span>
                      <span className="text-sm font-semibold text-gray-900">
                        Rs {product.price}
                      </span>

                      <span className="text-sm font-medium text-gray-900">
                        {product.stock}
                      </span>

                      <div>
                        <span
                          className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide ${statusColor}`}
                        >
                          {status}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEdit(product)}
                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => openStock(product)}
                          className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                        >
                          <Layers size={15} />
                        </button>
                        <button
                          onClick={() => setDeleteModal(product)}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </>
          )}

          <Pagination
            currentPage={currentPage}
            totalItems={totalProducts}
            pageSize={pageSize}
            currentItemsCount={products.length}
            itemName="products"
            onPageChange={setCurrentPage}
            loading={loading}
          />
        </div>
      </div>

      {editModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setEditModal(null)}
          />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-900">Edit Product</h2>
              <button
                onClick={() => setEditModal(null)}
                className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                  Name
                </label>
                <input
                  type="text"
                  value={editModal.name}
                  onChange={(e) =>
                    setEditModal({ ...editModal, name: e.target.value })
                  }
                  className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg focus:border-gray-900 outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                    Slug (SKU)
                  </label>
                  <input
                    type="text"
                    value={editModal.slug}
                    onChange={(e) =>
                      setEditModal({ ...editModal, slug: e.target.value })
                    }
                    className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg focus:border-gray-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                    Price (Rs)
                  </label>
                  <input
                    type="text"
                    value={editModal.price}
                    onChange={(e) =>
                      setEditModal({ ...editModal, price: e.target.value })
                    }
                    className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg focus:border-gray-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                    Stock
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={editModal.stock}
                    onChange={(e) =>
                      setEditModal({
                        ...editModal,
                        stock: Math.max(0, parseInt(e.target.value, 10) || 0),
                      })
                    }
                    className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg focus:border-gray-900 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                  Category
                </label>
                <select
                  value={editModal.category_id || ""}
                  onChange={(e) =>
                    setEditModal({
                      ...editModal,
                      category_id: e.target.value
                        ? parseInt(e.target.value, 10)
                        : null,
                    })
                  }
                  className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg focus:border-gray-900 outline-none bg-white font-medium text-gray-700"
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.category_name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editModal.description || ""}
                  onChange={(e) =>
                    setEditModal({ ...editModal, description: e.target.value })
                  }
                  className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg focus:border-gray-900 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                  Product Image
                </label>
                <div className="flex gap-4">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setSelectedFile(file);
                        setPreviewUrl(URL.createObjectURL(file));
                      }
                    }}
                    className="flex-1 px-4 py-2 text-sm border border-gray-200 rounded-lg focus:border-gray-900 outline-none"
                  />
                  <div className="w-10 h-10 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0 relative">
                    {previewUrl ? (
                      <Image
                        src={previewUrl}
                        alt="Preview"
                        fill
                        className="object-cover"
                        sizes="40px"
                      />
                    ) : (
                      <Layers className="text-gray-300" size={16} />
                    )}
                  </div>
                </div>
              </div>
              {(() => {
                const category = categories.find(
                  (c) => c.id === editModal.category_id,
                );
                const isMakeup = category?.category_name
                  .toLowerCase()
                  .includes("makeup");
                const isSkinCare =
                  category?.category_name.toLowerCase().includes("skin care") ||
                  category?.category_name.toLowerCase().includes("skincare");

                return (
                  <>
                    {isMakeup && (
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-2">
                          Suitable Skin Tones
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {SKIN_TONES.map((tone) => (
                            <button
                              key={tone}
                              type="button"
                              onClick={() => {
                                const tones = (
                                  editModal.skin_tone || []
                                ).includes(tone)
                                  ? (editModal.skin_tone || []).filter(
                                    (t) => t !== tone,
                                  )
                                  : [...(editModal.skin_tone || []), tone];
                                setEditModal({
                                  ...editModal,
                                  skin_tone: tones,
                                });
                              }}
                              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${(editModal.skin_tone || []).includes(tone)
                                ? "bg-black text-white"
                                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                }`}
                            >
                              {tone}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {isSkinCare && (
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-2">
                          Suitable Skin Types
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {SKIN_TYPES.map((type) => (
                            <button
                              key={type}
                              type="button"
                              onClick={() => {
                                const types = (
                                  editModal.skin_type || []
                                ).includes(type)
                                  ? (editModal.skin_type || []).filter(
                                    (t) => t !== type,
                                  )
                                  : [...(editModal.skin_type || []), type];
                                setEditModal({
                                  ...editModal,
                                  skin_type: types,
                                });
                              }}
                              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${(editModal.skin_type || []).includes(type)
                                ? "bg-black text-white"
                                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                }`}
                            >
                              {type}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setEditModal(null)}
                className="px-5 py-2 text-sm text-gray-500 hover:bg-gray-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={saveEdit}
                className="px-5 py-2 text-sm text-white bg-black hover:bg-gray-800 rounded-lg font-medium"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {addModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setAddModal(null)}
          />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-gray-900">
                Add New Product
              </h2>
              <button
                onClick={() => setAddModal(null)}
                className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                  Name
                </label>
                <input
                  type="text"
                  value={addModal.name}
                  onChange={(e) =>
                    setAddModal({ ...addModal, name: e.target.value })
                  }
                  className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg focus:border-gray-900 outline-none"
                  placeholder="e.g. Silk Serum"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                    Slug (SKU)
                  </label>
                  <input
                    type="text"
                    value={addModal.slug}
                    onChange={(e) =>
                      setAddModal({ ...addModal, slug: e.target.value })
                    }
                    className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg focus:border-gray-900 outline-none"
                    placeholder="silk-serum"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                    Price (Rs)
                  </label>
                  <input
                    type="text"
                    value={addModal.price}
                    onChange={(e) =>
                      setAddModal({ ...addModal, price: e.target.value })
                    }
                    className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg focus:border-gray-900 outline-none"
                    placeholder="29.99"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                    Stock
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={addModal.stock}
                    onChange={(e) =>
                      setAddModal({
                        ...addModal,
                        stock: Math.max(0, parseInt(e.target.value, 10) || 0),
                      })
                    }
                    className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg focus:border-gray-900 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                    Category
                  </label>
                  <select
                    value={addModal.category_id || ""}
                    onChange={(e) =>
                      setAddModal({
                        ...addModal,
                        category_id: e.target.value
                          ? parseInt(e.target.value, 10)
                          : null,
                      })
                    }
                    className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg focus:border-gray-900 outline-none bg-white font-medium text-gray-700"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.category_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={addModal.description || ""}
                  onChange={(e) =>
                    setAddModal({ ...addModal, description: e.target.value })
                  }
                  className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg focus:border-gray-900 outline-none"
                  placeholder="Product description..."
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                  Product Image
                </label>
                <div className="flex gap-4">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setSelectedFile(file);
                        setPreviewUrl(URL.createObjectURL(file));
                      }
                    }}
                    className="flex-1 px-4 py-2 text-sm border border-gray-200 rounded-lg focus:border-gray-900 outline-none"
                  />
                  <div className="w-10 h-10 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0 relative">
                    {previewUrl ? (
                      <Image
                        src={previewUrl}
                        alt="Preview"
                        fill
                        className="object-cover"
                        sizes="40px"
                      />
                    ) : (
                      <Layers className="text-gray-300" size={16} />
                    )}
                  </div>
                </div>
              </div>
              {(() => {
                const category = categories.find(
                  (c) => c.id === addModal.category_id,
                );
                const isMakeup = category?.category_name
                  .toLowerCase()
                  .includes("makeup");
                const isSkinCare =
                  category?.category_name.toLowerCase().includes("skin care") ||
                  category?.category_name.toLowerCase().includes("skincare");

                return (
                  <>
                    {isMakeup && (
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-2">
                          Suitable Skin Tones
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {SKIN_TONES.map((tone) => (
                            <button
                              key={tone}
                              type="button"
                              onClick={() => {
                                const tones = (
                                  addModal.skin_tone || []
                                ).includes(tone)
                                  ? (addModal.skin_tone || []).filter(
                                    (t) => t !== tone,
                                  )
                                  : [...(addModal.skin_tone || []), tone];
                                setAddModal({ ...addModal, skin_tone: tones });
                              }}
                              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${(addModal.skin_tone || []).includes(tone)
                                ? "bg-black text-white"
                                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                }`}
                            >
                              {tone}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {isSkinCare && (
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-2">
                          Suitable Skin Types
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {SKIN_TYPES.map((type) => (
                            <button
                              key={type}
                              type="button"
                              onClick={() => {
                                const types = (
                                  addModal.skin_type || []
                                ).includes(type)
                                  ? (addModal.skin_type || []).filter(
                                    (t) => t !== type,
                                  )
                                  : [...(addModal.skin_type || []), type];
                                setAddModal({ ...addModal, skin_type: types });
                              }}
                              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${(addModal.skin_type || []).includes(type)
                                ? "bg-black text-white"
                                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                }`}
                            >
                              {type}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setAddModal(null)}
                className="px-5 py-2 text-sm text-gray-500 hover:bg-gray-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={saveAdd}
                className="px-5 py-2 text-sm text-white bg-stone-600 hover:bg-stone-700 rounded-lg font-medium cursor-pointer"
              >
                Add New Product
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setDeleteModal(null)}
          />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <div className="w-12 h-12 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 size={24} />
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-2">
              Delete Product?
            </h2>
            <p className="text-sm text-gray-500 mb-6">
              This action cannot be undone. Permanent removal.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteModal(null)}
                className="flex-1 px-4 py-2 text-sm text-gray-500 hover:bg-gray-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="flex-1 px-4 py-2 text-sm text-white bg-rose-300 hover:bg-rose-400 rounded-lg font-medium"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {stockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setStockModal(null)}
          />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              Update Stock
            </h2>
            <div className="mb-4">
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                New Quantity
              </label>
              <input
                type="number"
                min="0"
                value={newStock}
                autoFocus
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  setNewStock(String(Math.max(0, val || 0)));
                }}
                className="w-full px-4 py-2 text-sm border border-gray-200 rounded-lg focus:border-gray-900 outline-none"
              />
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setStockModal(null)}
                className="px-4 py-2 text-sm text-gray-500 hover:bg-gray-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={saveStock}
                className="px-4 py-2 text-sm text-white bg-black hover:bg-gray-800 rounded-lg font-medium"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}
      {toast && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div
            className={`flex items-center gap-3 px-6 py-3 rounded-2xl shadow-2xl border ${toast.type === "success"
              ? "bg-white border-emerald-100 text-emerald-900"
              : "bg-white border-red-100 text-red-900"
              }`}
          >
            {toast.type === "success" ? (
              <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500">
                <CheckCircle2 size={18} />
              </div>
            ) : (
              <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center text-red-500">
                <X size={18} />
              </div>
            )}
            <p className="text-sm font-bold tracking-tight">{toast.message}</p>
          </div>
        </div>
      )}
    </>
  );
}
