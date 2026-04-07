import React from "react";
import { Search, RotateCcw, Barcode, Layers, Plus, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ProductImage from "@/components/ProductImage";
import { getImageUrl } from "@/lib/utils";

const StockIndicator = ({ stock, isBundle }) => {
  if (isBundle) return null;
  if (stock === 0)
    return <Badge variant="outline" className="text-[10px] bg-red-50 text-red-600 border-red-100 font-bold px-1.5 py-0 rounded-full">Out of stock</Badge>;
  if (stock <= 5)
    return <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-600 border-amber-100 font-bold px-1.5 py-0 rounded-full">{stock} left</Badge>;
  return <Badge variant="outline" className="text-[10px] bg-emerald-50 text-emerald-600 border-emerald-100 font-bold px-1.5 py-0 rounded-full">In stock</Badge>;
};

const ProductGallery = ({
  products,
  bundles = [],
  isLoading,
  categories,
  activeCategory,
  onCategoryChange,
  search,
  onSearchChange,
  onAddToCart,
  onAddBundle,
  onLoadHeld,
  formatCurrency
}) => {
  const displayItems = activeCategory === "All" 
    ? [...products, ...bundles] 
    : activeCategory === "Bundles" 
      ? bundles 
      : products;

  return (
    <div className="flex-1 flex flex-col min-w-0">
      {/* Search & Actions */}
      <div className="flex gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search products or bundles..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-[14px] shadow-sm transition-all focus:border-primary focus:ring-4 focus:ring-primary/5 focus:outline-none"
            autoFocus
          />
        </div>
        <Button 
          variant="outline" 
          size="icon" 
          className="h-11 w-11 shrink-0 rounded-xl border-slate-200 hover:bg-slate-50" 
          onClick={onLoadHeld} 
          title="Load Held Bill"
        >
          <RotateCcw className="h-4.5 w-4.5 text-slate-500" />
        </Button>
      </div>

      {/* Category Pills */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => onCategoryChange(cat)}
            className={`px-4 py-2 rounded-xl text-[13px] font-semibold transition-all duration-200 border ${
              activeCategory === cat 
                ? "bg-slate-900 text-white border-slate-900 shadow-lg shadow-slate-200" 
                : "bg-white text-slate-500 border-slate-100 hover:border-slate-300 hover:bg-slate-50"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Items Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center flex-1">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-slate-100 border-t-primary rounded-full animate-spin" />
            <p className="text-slate-400 text-sm font-medium animate-pulse">Refining catalog...</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 overflow-auto flex-1 pr-1 scrollbar-thin scrollbar-thumb-muted">
          {displayItems.map((item) => {
            const isBundle = !!item.items;
            
            if (isBundle) {
                return (
                    <button
                        key={item._id}
                        onClick={() => onAddBundle(item)}
                        className="relative flex flex-col bg-white border border-primary/10 h-56 rounded-2xl overflow-hidden text-left transition-all duration-500 group/card hover:shadow-2xl hover:shadow-primary/5 hover:-translate-y-1.5 hover:border-primary/40 active:scale-[0.98] cursor-pointer"
                    >
                        <div className="h-28 bg-primary/5 flex items-center justify-center relative group/img shrink-0">
                            <div className="h-16 w-16 bg-white rounded-2xl shadow-sm flex items-center justify-center text-primary group-hover/card:scale-110 transition-transform duration-500">
                                <Package className="h-8 w-8" />
                            </div>
                            <div className="absolute top-3 right-3">
                                <Badge className="bg-primary text-white border-none font-bold text-[10px] px-2 py-0.5 rounded-lg">
                                    BUNDLE
                                </Badge>
                            </div>
                        </div>
                        <div className="p-3 flex flex-col flex-1">
                            <div className="mb-1">
                                <p className="text-[13px] font-bold text-slate-800 line-clamp-2 leading-tight group-hover:text-primary transition-colors">
                                    {item.name}
                                </p>
                                <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">
                                    {item.items.length} Products Included
                                </p>
                            </div>
                            <div className="mt-auto flex items-end justify-between">
                                <div className="flex flex-col">
                                    <p className="text-[10px] text-slate-400 font-medium leading-none mb-1">Type</p>
                                    <p className="text-[13px] font-bold text-slate-900 leading-none tracking-tight">Book Set</p>
                                </div>
                                <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20 group-hover:bg-primary group-hover:text-white transition-all duration-500 shadow-sm">
                                    <Plus className="h-4 w-4" />
                                </div>
                            </div>
                        </div>
                    </button>
                );
            }

            const variant = item.variants?.[0] || {};
            const price = variant.priceHistory?.[variant.priceHistory?.length - 1]?.sellingPrice || 0;
            const stock = item.totalStock || 0;

            return (
              <button
                key={item._id || item.id}
                onClick={() => onAddToCart(item)}
                disabled={stock === 0}
                className={`
                  relative flex flex-col bg-white border border-slate-100 rounded-2xl overflow-hidden h-56 text-left transition-all duration-500 group/card
                  ${stock === 0 ? "opacity-60 grayscale-[0.5] cursor-not-allowed" : "hover:shadow-2xl hover:shadow-slate-200/50 hover:-translate-y-1.5 hover:border-primary/20 active:scale-[0.98] cursor-pointer"}
                `}
               >
                <div className="h-28 overflow-hidden relative group/img shrink-0">
                  <ProductImage
                    src={getImageUrl(item.variants?.[0]?.images?.[0] || item.image)}
                    alt={item.productName}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover/card:scale-110"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-slate-900/60 via-transparent to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-300" />

                  <div className="absolute top-3 left-3 flex flex-col gap-2">
                    <Badge className="bg-white/90 backdrop-blur-md text-slate-900 border-none shadow-sm font-semibold text-[10px] px-2 py-0.5 rounded-lg">
                      {item.brand?.name || 'Generic'}
                    </Badge>
                  </div>

                  {item.variants?.length > 1 && (
                    <div className="absolute top-3 right-3 h-7 w-7 bg-primary rounded-lg flex items-center justify-center text-white shadow-lg border border-primary/20 animate-in zoom-in-50 duration-300">
                      <Layers className="h-4 w-4" />
                    </div>
                  )}

                  <div className="absolute bottom-3 right-3">
                    <StockIndicator stock={stock} isBundle={false} />
                  </div>
                </div>

                {/* Content Section */}
                <div className="p-3 flex flex-col flex-1">
                  <div className="mb-1">
                    <p className="text-[13px] font-semibold text-slate-800 line-clamp-2 leading-tight group-hover:text-primary transition-colors">
                      {item.productName}
                    </p>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">
                      {item.category?.name || "Inventory"}
                    </p>
                  </div>

                  <div className="mt-auto flex items-end justify-between">
                    <div className="flex flex-col">
                      <p className="text-[10px] text-slate-400 font-medium leading-none mb-1">Price</p>
                      <p className="text-[15px] font-bold text-slate-900 leading-none tracking-tight">
                        {formatCurrency(price)}
                      </p>
                    </div>
                    <div className="h-8 w-8 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 border border-slate-100 group-hover:bg-primary group-hover:text-white group-hover:border-primary group-hover:rotate-90 transition-all duration-500 shadow-sm">
                      <Plus className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ProductGallery;
