import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import FormField from "@/components/FormField";
import FormSection from "@/components/FormSection";
import { toast } from "@/hooks/use-toast";

const categories = [
  { label: "Books", value: "books" },
  { label: "Notebooks", value: "notebooks" },
  { label: "Pens", value: "pens" },
  { label: "Art Supplies", value: "art-supplies" },
  { label: "Accessories", value: "accessories" },
];

const suppliers = [
  { label: "Penguin Books", value: "penguin" },
  { label: "Moleskine SPA", value: "moleskine" },
  { label: "Pilot Corp", value: "pilot" },
  { label: "Newell Brands", value: "newell" },
  { label: "Bloomsbury", value: "bloomsbury" },
];

const genres = [
  { label: "Fiction", value: "fiction" },
  { label: "Non-Fiction", value: "non-fiction" },
  { label: "Science Fiction", value: "sci-fi" },
  { label: "Mystery", value: "mystery" },
  { label: "Romance", value: "romance" },
  { label: "Children", value: "children" },
  { label: "Educational", value: "educational" },
];

const languages = [
  { label: "English", value: "en" },
  { label: "Spanish", value: "es" },
  { label: "French", value: "fr" },
  { label: "Arabic", value: "ar" },
];

const ProductNew = () => {
  const navigate = useNavigate();
  const [isBook, setIsBook] = useState(true);
  const [form, setForm] = useState({
    name: "", category: "books", description: "", barcode: "",
    buyPrice: "", sellPrice: "", tax: "",
    stock: "", minStock: "", supplier: "", shelfLocation: "",
    author: "", publisher: "", isbn: "", edition: "", genre: "", language: "en",
  });

  const set = (key: string) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleSave = () => {
    if (!form.name) {
      toast({ title: "Validation Error", description: "Product name is required.", variant: "destructive" });
      return;
    }
    toast({ title: "Product Created", description: `"${form.name}" has been added.` });
    navigate("/products");
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/products")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="page-title">New Product</h1>
          <p className="text-[14px] text-muted-foreground mt-0.5">Add a new item to your catalog</p>
        </div>
      </div>

      <Card className="border">
        <CardContent className="p-6 space-y-8">
          <FormSection title="General Information">
            <FormField label="Product Name" required placeholder="e.g. The Great Gatsby" value={form.name} onChange={set("name")} />
            <FormField label="Category" required fieldType="select" value={form.category} onChange={(v) => { set("category")(v); setIsBook(v === "books"); }} options={categories} />
            <FormField label="Description" fieldType="textarea" placeholder="Brief description..." value={form.description} onChange={set("description")} className="md:col-span-2" />
            <FormField label="Barcode" placeholder="Scan or enter barcode" value={form.barcode} onChange={set("barcode")} />
            <div className="space-y-1.5">
              <Label className="text-[13px] font-medium text-foreground">Product Image</Label>
              <div className="border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center gap-2 text-muted-foreground hover:border-primary/50 transition-colors cursor-pointer">
                <Upload className="h-8 w-8" />
                <p className="text-[13px]">Click to upload or drag & drop</p>
                <p className="text-[11px]">PNG, JPG up to 5MB</p>
              </div>
            </div>
          </FormSection>

          <Separator />

          <FormSection title="Pricing">
            <FormField label="Buying Price" required type="number" placeholder="0.00" value={form.buyPrice} onChange={set("buyPrice")} helper="Cost price from supplier" />
            <FormField label="Selling Price" required type="number" placeholder="0.00" value={form.sellPrice} onChange={set("sellPrice")} helper="Retail price for customers" />
            <FormField label="Tax (%)" type="number" placeholder="0" value={form.tax} onChange={set("tax")} />
          </FormSection>

          <Separator />

          <FormSection title="Inventory">
            <FormField label="Stock Quantity" required type="number" placeholder="0" value={form.stock} onChange={set("stock")} />
            <FormField label="Minimum Stock Level" type="number" placeholder="5" value={form.minStock} onChange={set("minStock")} helper="Alert when stock drops below this" />
            <FormField label="Supplier" fieldType="select" placeholder="Select supplier" value={form.supplier} onChange={set("supplier")} options={suppliers} />
            <FormField label="Shelf Location" placeholder="e.g. A3-R2" value={form.shelfLocation} onChange={set("shelfLocation")} />
          </FormSection>

          {isBook && (
            <>
              <Separator />
              <FormSection title="Book Details">
                <FormField label="Author" placeholder="Author name" value={form.author} onChange={set("author")} />
                <FormField label="Publisher" placeholder="Publisher name" value={form.publisher} onChange={set("publisher")} />
                <FormField label="ISBN" placeholder="978-..." value={form.isbn} onChange={set("isbn")} />
                <FormField label="Edition" placeholder="e.g. 1st Edition" value={form.edition} onChange={set("edition")} />
                <FormField label="Genre" fieldType="select" placeholder="Select genre" value={form.genre} onChange={set("genre")} options={genres} />
                <FormField label="Language" fieldType="select" value={form.language} onChange={set("language")} options={languages} />
              </FormSection>
            </>
          )}

          <Separator />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Switch id="book-toggle" checked={isBook} onCheckedChange={setIsBook} />
              <Label htmlFor="book-toggle" className="text-[13px] text-muted-foreground">This is a book</Label>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => navigate("/products")}>Cancel</Button>
            <Button onClick={handleSave}>Save Product</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProductNew;
