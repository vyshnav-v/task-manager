import React from "react";
import {
  Plus,
  ShoppingCart,
  Filter,
  SortAsc,
  Edit,
  Trash2,
  X,
  Package,
} from "lucide-react";
import toast from "react-hot-toast";
import { productService } from "../services/productService";
import { cartService } from "../services/cartService";
import { fileService } from "../services/fileService";
import Pagination from "../components/Pagination";
import Modal from "../components/Modal";
import { ProductForm } from "../components/forms";
import LoadingSkeleton from "../components/LoadingSkeleton";
import EmptyState from "../components/EmptyState";
import { useModal, useFetch, useCRUD, usePagination } from "../hooks";
import { useRole } from "../hooks/useRole";
import type { Product } from "../types";

const Products = () => {
  const modal = useModal<Product>();
  const pagination = usePagination({ initialPage: 1, pageSize: 12 });
  const { isAdmin } = useRole();

  const [filters, setFilters] = React.useState({
    category: "",
    minPrice: "",
    maxPrice: "",
    sort: "name",
  });
  const [showFilters, setShowFilters] = React.useState(false);

  const {
    data: products,
    isLoading,
    refetch,
  } = useFetch<Product[]>({
    fetchFn: () =>
      productService.getProducts({
        page: pagination.currentPage,
        limit: pagination.pageSize,
        sort: filters.sort,
        category: filters.category || undefined,
        minPrice: filters.minPrice ? Number(filters.minPrice) : undefined,
        maxPrice: filters.maxPrice ? Number(filters.maxPrice) : undefined,
      }),
    dependencies: [
      pagination.currentPage,
      filters.sort,
      filters.category,
      filters.minPrice,
      filters.maxPrice,
    ],
  });

  // Update pagination count when products data changes
  React.useEffect(() => {
    if (products) {
      if (products.length === pagination.pageSize) {
        pagination.setTotalPages(pagination.currentPage + 1);
      } else {
        const actualTotal =
          (pagination.currentPage - 1) * pagination.pageSize + products.length;
        pagination.updateTotalCount(actualTotal);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products]);

  const crud = useCRUD<Product>({
    createFn: productService.createProduct,
    updateFn: productService.updateProduct,
    deleteFn: productService.deleteProduct,
    onSuccess: refetch,
    messages: {
      createSuccess: "Product created successfully!",
      updateSuccess: "Product updated successfully!",
      deleteSuccess: "Product deleted successfully!",
    },
  });

  const handleAddToCart = async (productId: string) => {
    try {
      await cartService.addToCart(productId, 1);
      toast.success("Added to cart!");
    } catch (error) {
      console.error("Error adding to cart:", error);
      toast.error("Failed to add to cart");
    }
  };

  const handleSortChange = (value: string) => {
    setFilters({ ...filters, sort: value });
    pagination.setCurrentPage(1);
  };

  const applyFilters = () => {
    pagination.setCurrentPage(1);
    setShowFilters(false);
  };

  const clearFilters = () => {
    setFilters({
      category: "",
      minPrice: "",
      maxPrice: "",
      sort: "name",
    });
    pagination.setCurrentPage(1);
    setShowFilters(false);
  };

  const handleOpenProductModal = (product?: Product) => {
    modal.open(product);
  };

  const handleProductImageChange = async (file: File) => {
    try {
      const response = await fileService.uploadFile(file, {
        title: "Product Image",
        description: "Uploaded via product form",
      });

      if (response.data) {
        const imageUrl =
          response.data.url || `/uploads/${response.data.filename}`;
        toast.success("Image uploaded successfully!");
        return imageUrl;
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      toast.error("Failed to upload image");
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent, formData: any) => {
    e.preventDefault();

    if (
      !formData.name ||
      !formData.price ||
      !formData.category ||
      !formData.stock
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    const productData = {
      name: formData.name,
      description: formData.description,
      price: Number(formData.price),
      category: formData.category,
      stock: Number(formData.stock),
      imageUrl: formData.imageUrl,
    };

    if (modal.editingItem) {
      await crud.update(modal.editingItem._id, productData);
    } else {
      await crud.create(productData);
    }
    modal.close();
  };

  // Sort options with grouped categories
  const sortOptions = [
    { value: "name", label: "Name (A-Z)", group: "Name" },
    { value: "-name", label: "Name (Z-A)", group: "Name" },
    { value: "price", label: "Price (Low to High)", group: "Price" },
    { value: "-price", label: "Price (High to Low)", group: "Price" },
    { value: "-createdAt", label: "Newest First", group: "Date" },
    { value: "createdAt", label: "Oldest First", group: "Date" },
    { value: "-stock", label: "Stock (High to Low)", group: "Stock" },
    { value: "stock", label: "Stock (Low to High)", group: "Stock" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-600 mt-2">
            Browse and manage products
            {products && ` (${products.length} items)`}
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={() => handleOpenProductModal()}
            className="btn-primary"
          >
            <Plus size={20} className="inline mr-2" />
            New Product
          </button>
        )}
      </div>

      {/* Filters & Sort Bar */}
      <div className="card">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 flex-1 min-w-[200px]">
            <SortAsc size={20} className="text-gray-400" />
            <select
              value={filters.sort}
              onChange={(e) => handleSortChange(e.target.value)}
              className="input-field flex-1"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary ${showFilters ? "bg-primary-100" : ""}`}
          >
            <Filter size={20} className="inline mr-2" />
            Filters
            {(filters.category || filters.minPrice || filters.maxPrice) && (
              <span className="ml-2 px-2 py-0.5 bg-primary-600 text-white text-xs rounded-full">
                Active
              </span>
            )}
          </button>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t space-y-4 animate-slideDown">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <input
                  type="text"
                  value={filters.category}
                  onChange={(e) =>
                    setFilters({ ...filters, category: e.target.value })
                  }
                  placeholder="e.g., Electronics"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Min Price
                </label>
                <input
                  type="number"
                  value={filters.minPrice}
                  onChange={(e) =>
                    setFilters({ ...filters, minPrice: e.target.value })
                  }
                  placeholder="0"
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Price
                </label>
                <input
                  type="number"
                  value={filters.maxPrice}
                  onChange={(e) =>
                    setFilters({ ...filters, maxPrice: e.target.value })
                  }
                  placeholder="1000"
                  className="input-field"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={applyFilters} className="btn-primary">
                Apply Filters
              </button>
              <button onClick={clearFilters} className="btn-secondary">
                <X size={16} className="inline mr-1" />
                Clear
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {isLoading ? (
          <LoadingSkeleton count={8} type="card" />
        ) : !products || products.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No products found"
            description={
              filters.category || filters.minPrice || filters.maxPrice
                ? "Try adjusting your filters"
                : "Add your first product to get started"
            }
            action={
              !(filters.category || filters.minPrice || filters.maxPrice)
                ? {
                    label: "Add Product",
                    onClick: () => handleOpenProductModal(),
                  }
                : undefined
            }
          />
        ) : (
          products.map((product) => (
            <div
              key={product._id}
              className="card-hover relative group overflow-hidden"
            >
              {/* Product Image */}
              <div className="relative h-48 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg mb-4 overflow-hidden">
                {product.imageUrl ? (
                  <img
                    src={
                      product.imageUrl.startsWith("http")
                        ? product.imageUrl
                        : `${import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:5000"}${product.imageUrl}`
                    }
                    alt={product.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.currentTarget;
                      target.style.display = "none";
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package size={48} className="text-gray-400" />
                  </div>
                )}

                {/* Action Buttons (shown on hover) - Admin only */}
                {isAdmin && (
                  <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleOpenProductModal(product)}
                      className="p-2 bg-white rounded-lg shadow-lg hover:bg-gray-100 transition-colors"
                      title="Edit product"
                    >
                      <Edit size={16} className="text-gray-600" />
                    </button>
                    <button
                      onClick={() => crud.remove(product._id)}
                      className="p-2 bg-white rounded-lg shadow-lg hover:bg-red-50 transition-colors"
                      title="Delete product"
                      disabled={crud.isDeleting}
                    >
                      <Trash2 size={16} className="text-red-600" />
                    </button>
                  </div>
                )}

                {/* Stock Badge */}
                {product.stock < 10 && (
                  <div className="absolute bottom-2 left-2">
                    <span className="px-2 py-1 bg-red-500 text-white text-xs rounded-full">
                      {product.stock === 0
                        ? "Out of Stock"
                        : `Only ${product.stock} left`}
                    </span>
                  </div>
                )}
              </div>

              {/* Product Details */}
              <div className="space-y-2">
                <h3 className="font-bold text-lg text-gray-900 line-clamp-2">
                  {product.name}
                </h3>
                <p className="text-gray-600 text-sm line-clamp-2">
                  {product.description}
                </p>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold text-primary-600">
                      ${product.price.toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-500">{product.category}</p>
                  </div>
                  {!isAdmin && (
                    <button
                      onClick={() => handleAddToCart(product._id)}
                      disabled={product.stock === 0}
                      className={`btn-primary text-sm ${
                        product.stock === 0
                          ? "opacity-50 cursor-not-allowed"
                          : ""
                      }`}
                    >
                      <ShoppingCart size={16} className="inline mr-1" />
                      Add to Cart
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {!isLoading && pagination.totalPages > 1 && (
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          onPageChange={pagination.goToPage}
          isLoading={isLoading}
        />
      )}

      {/* Product Modal */}
      <Modal
        isOpen={modal.isOpen}
        onClose={modal.close}
        title={modal.isEditing ? "Edit Product" : "Add New Product"}
        size="lg"
      >
        <ProductFormWrapper
          product={modal.editingItem}
          onSubmit={handleSubmit}
          onCancel={modal.close}
          onImageChange={handleProductImageChange}
          isSubmitting={crud.isLoading}
        />
      </Modal>
    </div>
  );
};

// Product Form Wrapper
const ProductFormWrapper = ({
  product,
  onSubmit,
  onCancel,
  onImageChange,
  isSubmitting,
}: {
  product: Product | null;
  onSubmit: (e: React.FormEvent, formData: any) => void;
  onCancel: () => void;
  onImageChange: (file: File) => Promise<string | null>;
  isSubmitting: boolean;
}) => {
  const [formData, setFormData] = React.useState({
    name: product?.name || "",
    description: product?.description || "",
    price: product?.price.toString() || "",
    category: product?.category || "",
    stock: product?.stock.toString() || "",
    imageUrl: product?.imageUrl || "",
  });

  React.useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        description: product.description,
        price: product.price.toString(),
        category: product.category,
        stock: product.stock.toString(),
        imageUrl: product.imageUrl || "",
      });
    }
  }, [product]);

  const handleFormChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleImageChangeWrapper = async (file: File) => {
    const imageUrl = await onImageChange(file);
    if (imageUrl) {
      setFormData({ ...formData, imageUrl });
    }
  };

  return (
    <ProductForm
      formData={formData}
      isEditing={!!product}
      isSubmitting={isSubmitting}
      onChange={handleFormChange}
      onImageChange={handleImageChangeWrapper}
      onSubmit={(e) => onSubmit(e, formData)}
      onCancel={onCancel}
    />
  );
};

export default Products;
