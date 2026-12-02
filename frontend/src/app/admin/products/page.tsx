"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Edit, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import {
  Brand,
  Category,
  PagedResult,
  ProductDetail,
  ProductSummary,
  ProductType,
} from "@/types/api";
import { formatINR, resolveImageUrl } from "@/lib/utils";
import { AdminShell } from "@/components/admin/AdminShell";
import { Badge, Button, Input, Textarea } from "@/components/ui/primitives";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    sku: "",
    shortDescription: "",
    description: "",
    features: "",
    price: 0,
    originalPrice: 0,
    discountPercentage: 0,
    productType: "Machine" as ProductType,
    categoryId: "",
    brandId: "",
    stockQuantity: 10,
    lowStockThreshold: 5,
    isActive: true,
    isFeatured: false,
    isPopular: false,
    isDemoSample: true,
    metaTitle: "",
    metaDescription: "",
    imageUrls: ["/images/cat-machines.jpg"],
    specs: [{ specKey: "Machine Type", specValue: "" }],
  });

  const loadData = useCallback(async () => {
    try {
      const [prods, cats, brds] = await Promise.all([
        apiRequest<PagedResult<ProductSummary>>(
          `/api/products?includeInactive=true&pageSize=100&search=${encodeURIComponent(search)}`
        ),
        apiRequest<Category[]>("/api/categories?includeInactive=true"),
        apiRequest<Brand[]>("/api/brands?includeInactive=true"),
      ]);
      setProducts(prods.items);
      setCategories(cats);
      setBrands(brds);
    } catch {}
  }, [search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      name: "",
      sku: "",
      shortDescription: "",
      description: "",
      features: "",
      price: 0,
      originalPrice: 0,
      discountPercentage: 0,
      productType: "Machine",
      categoryId: categories[0]?.id || "",
      brandId: brands[0]?.id || "",
      stockQuantity: 10,
      lowStockThreshold: 5,
      isActive: true,
      isFeatured: false,
      isPopular: false,
      isDemoSample: true,
      metaTitle: "",
      metaDescription: "",
      imageUrls: ["/images/cat-machines.jpg"],
      specs: [
        { specKey: "Machine Type", specValue: "" },
        { specKey: "Brewing Capacity", specValue: "" },
        { specKey: "Water Tank Capacity", specValue: "" },
        { specKey: "Power Consumption", specValue: "" },
        { specKey: "Warranty Information", specValue: "" },
      ],
    });
    setModalOpen(true);
  };

  const openEdit = async (id: string) => {
    try {
      const detail = await apiRequest<ProductDetail>(`/api/products/${id}?includeInactive=true`);
      setEditingId(detail.id);
      setForm({
        name: detail.name,
        sku: detail.sku,
        shortDescription: detail.shortDescription,
        description: detail.description,
        features: detail.features,
        price: detail.price,
        originalPrice: detail.originalPrice || 0,
        discountPercentage: detail.discountPercentage,
        productType: detail.productType,
        categoryId: detail.categoryId,
        brandId: detail.brandId,
        stockQuantity: detail.stockQuantity,
        lowStockThreshold: detail.lowStockThreshold,
        isActive: detail.isActive,
        isFeatured: detail.isFeatured,
        isPopular: detail.isPopular,
        isDemoSample: detail.isDemoSample,
        metaTitle: detail.metaTitle || "",
        metaDescription: detail.metaDescription || "",
        imageUrls: detail.images.length ? detail.images.map((i) => i.imageUrl) : ["/images/cat-machines.jpg"],
        specs: detail.specifications.length
          ? detail.specifications.map((s) => ({ specKey: s.specKey, specValue: s.specValue }))
          : [{ specKey: "Specification", specValue: "" }],
      });
      setModalOpen(true);
    } catch {
      toast.error("Failed to load product details");
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await apiRequest<{ url: string }>("/api/uploads/image", {
        method: "POST",
        body: fd,
      });
      setForm((prev) => ({ ...prev, imageUrls: [...prev.imageUrls, res.url] }));
      toast.success("Image uploaded");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        name: form.name,
        sku: form.sku,
        shortDescription: form.shortDescription,
        description: form.description,
        features: form.features,
        price: Number(form.price),
        originalPrice: form.originalPrice > 0 ? Number(form.originalPrice) : null,
        discountPercentage: Number(form.discountPercentage),
        productType: form.productType,
        categoryId: form.categoryId,
        brandId: form.brandId,
        stockQuantity: Number(form.stockQuantity),
        lowStockThreshold: Number(form.lowStockThreshold),
        isActive: form.isActive,
        isFeatured: form.isFeatured,
        isPopular: form.isPopular,
        isDemoSample: form.isDemoSample,
        metaTitle: form.metaTitle || null,
        metaDescription: form.metaDescription || null,
        images: form.imageUrls
          .filter((u) => u.trim())
          .map((u, idx) => ({ imageUrl: u.trim(), altText: form.name, isPrimary: idx === 0, displayOrder: idx + 1 })),
        specifications: form.specs
          .filter((s) => s.specKey.trim() && s.specValue.trim())
          .map((s, idx) => ({ specKey: s.specKey, specValue: s.specValue, displayOrder: idx + 1 })),
      };

      if (editingId) {
        await apiRequest(`/api/products/${editingId}`, { method: "PUT", body: JSON.stringify(payload) });
        toast.success("Product updated");
      } else {
        await apiRequest("/api/products", { method: "POST", body: JSON.stringify(payload) });
        toast.success("Product created");
      }
      setModalOpen(false);
      loadData();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save product");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await apiRequest(`/api/products/${id}`, { method: "DELETE" });
      toast.success("Product deleted");
      loadData();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    }
  };

  return (
    <AdminShell title="Product Management" subtitle="Add, edit, price, upload images, and manage specifications">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Input
          placeholder="Search products by name or SKU..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        <Button variant="gold" onClick={openCreate}>
          <Plus className="w-4 h-4" /> Add Product
        </Button>
      </div>

      <div className="coffee-card overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-cream-200/70 text-xs uppercase text-espresso-700">
            <tr>
              <th className="p-4">Product</th>
              <th className="p-4">SKU</th>
              <th className="p-4">Category / Brand</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream-200">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-cream-50">
                <td className="p-4 flex items-center gap-3">
                  <img
                    src={resolveImageUrl(p.primaryImageUrl)}
                    alt={p.name}
                    className="w-11 h-11 rounded-lg object-cover bg-cream-200 shrink-0"
                  />
                  <div>
                    <div className="font-semibold text-espresso-900">{p.name}</div>
                    {p.isFeatured && <Badge variant="gold">Featured</Badge>}
                  </div>
                </td>
                <td className="p-4 text-xs text-espresso-600">{p.sku}</td>
                <td className="p-4 text-xs">
                  <div>{p.categoryName}</div>
                  <div className="text-espresso-600">{p.brandName}</div>
                </td>
                <td className="p-4 font-semibold">{formatINR(p.price)}</td>
                <td className="p-4">
                  <Badge variant={p.stockQuantity > 5 ? "success" : "danger"}>{p.stockQuantity}</Badge>
                </td>
                <td className="p-4">
                  <Badge variant={p.isActive ? "success" : "muted"}>
                    {p.isActive ? "Active" : "Inactive"}
                  </Badge>
                </td>
                <td className="p-4 text-right space-x-2">
                  <Button size="sm" variant="outline" onClick={() => openEdit(p.id)}>
                    <Edit className="w-3.5 h-3.5" />
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(p.id)}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl"
          >
            <h2 className="font-serif text-2xl font-bold">{editingId ? "Edit Product" : "Add Product"}</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold block mb-1">Product Name *</label>
                <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">SKU *</label>
                <Input required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Category *</label>
                <select
                  value={form.categoryId}
                  onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                  className="w-full h-10 rounded-xl border border-cream-400 px-3 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Brand *</label>
                <select
                  value={form.brandId}
                  onChange={(e) => setForm({ ...form, brandId: e.target.value })}
                  className="w-full h-10 rounded-xl border border-cream-400 px-3 text-sm"
                >
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Product Type</label>
                <select
                  value={form.productType}
                  onChange={(e) => setForm({ ...form, productType: e.target.value as ProductType })}
                  className="w-full h-10 rounded-xl border border-cream-400 px-3 text-sm"
                >
                  <option value="Machine">Machine</option>
                  <option value="Beans">Beans</option>
                  <option value="Premix">Premix</option>
                  <option value="Accessory">Accessory</option>
                  <option value="WhiteLabel">WhiteLabel</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Price (₹) *</label>
                <Input type="number" step="0.01" required value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Original Price (₹)</label>
                <Input type="number" step="0.01" value={form.originalPrice} onChange={(e) => setForm({ ...form, originalPrice: Number(e.target.value) })} />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Discount %</label>
                <Input type="number" value={form.discountPercentage} onChange={(e) => setForm({ ...form, discountPercentage: Number(e.target.value) })} />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Stock Quantity</label>
                <Input type="number" value={form.stockQuantity} onChange={(e) => setForm({ ...form, stockQuantity: Number(e.target.value) })} />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Low Stock Threshold</label>
                <Input type="number" value={form.lowStockThreshold} onChange={(e) => setForm({ ...form, lowStockThreshold: Number(e.target.value) })} />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1">Short Description</label>
              <Input value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Full Description</label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Features (one per line)</label>
              <Textarea value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} />
            </div>

            {/* Image Upload & URLs */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold">Product Images</label>
                <label className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold text-gold-600">
                  <Upload className="w-3.5 h-3.5" /> {uploading ? "Uploading..." : "Upload Image"}
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </label>
              </div>
              {form.imageUrls.map((url, idx) => (
                <div key={idx} className="flex gap-2">
                  <Input
                    value={url}
                    onChange={(e) => {
                      const next = [...form.imageUrls];
                      next[idx] = e.target.value;
                      setForm({ ...form, imageUrls: next });
                    }}
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setForm({ ...form, imageUrls: form.imageUrls.filter((_, i) => i !== idx) })}
                  >
                    Remove
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setForm({ ...form, imageUrls: [...form.imageUrls, ""] })}
              >
                + Add Image URL
              </Button>
            </div>

            {/* Specifications */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold">Technical Specifications</label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setForm({ ...form, specs: [...form.specs, { specKey: "", specValue: "" }] })}
                >
                  + Add Spec
                </Button>
              </div>
              {form.specs.map((sp, idx) => (
                <div key={idx} className="grid grid-cols-5 gap-2">
                  <Input
                    className="col-span-2"
                    placeholder="Key (e.g. Water Tank)"
                    value={sp.specKey}
                    onChange={(e) => {
                      const next = [...form.specs];
                      next[idx].specKey = e.target.value;
                      setForm({ ...form, specs: next });
                    }}
                  />
                  <Input
                    className="col-span-2"
                    placeholder="Value"
                    value={sp.specValue}
                    onChange={(e) => {
                      const next = [...form.specs];
                      next[idx].specValue = e.target.value;
                      setForm({ ...form, specs: next });
                    }}
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setForm({ ...form, specs: form.specs.filter((_, i) => i !== idx) })}
                  >
                    Del
                  </Button>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-5 text-xs font-medium">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
                Active
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />
                Featured on Homepage
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={form.isPopular} onChange={(e) => setForm({ ...form, isPopular: e.target.checked })} />
                Popular
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={form.isDemoSample} onChange={(e) => setForm({ ...form, isDemoSample: e.target.checked })} />
                Demo Sample Badge
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="submit" variant="gold">Save Product</Button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
