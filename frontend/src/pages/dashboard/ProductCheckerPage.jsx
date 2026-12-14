import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Camera,
  Eye,
  FlaskConical,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { z } from "zod";
import {
  Badge,
  Button,
  Card,
  DataTable,
  Dropdown,
  ErrorState,
  Input,
  Loader,
  Modal,
  Textarea,
  notify,
} from "../../components/common";
import ProductAnalysis from "../../components/productChecker/ProductAnalysis";
import {
  analyzeProduct,
  deleteProductAnalysis,
  fetchProductById,
  fetchProductHistory,
} from "../../services/productService";
import { DEMO_PRODUCT_SAMPLE } from "../../utils/demoData";
import {
  formatFileSize,
  formatShortDate,
  getApiErrorMessage,
} from "../../utils/formatters";

const PRODUCT_TYPE_OPTIONS = [
  { label: "Leave-on Skincare", value: "Leave-on Skincare" },
  { label: "Rinse-off Cleanser", value: "Rinse-off Cleanser" },
  { label: "Sunscreen / Active Care", value: "Sunscreen / Active Care" },
  { label: "Supplement / Nutrition", value: "Supplement / Nutrition" },
  { label: "Packaged Food", value: "Packaged Food" },
];

const productSchema = z.object({
  productName: z.string().trim().min(2, "Enter the product name."),
  brand: z.string().trim().min(1, "Enter the brand name."),
  productType: z.string().trim().min(1),
  ingredients: z.string().trim().optional(),
});

export default function ProductCheckerPage() {
  const [productName, setProductName] = useState("");
  const [brand, setBrand] = useState("");
  const [productType, setProductType] = useState("Leave-on Skincare");
  const [ingredients, setIngredients] = useState("");
  const [labelImage, setLabelImage] = useState(null);
  const [productPhoto, setProductPhoto] = useState(null);

  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [setupInfo, setSetupInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);

  // Previous analysis history + search state
  const [historyItems, setHistoryItems] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [modalReport, setModalReport] = useState(null);

  const parsedIngredientPreview = useMemo(() => {
    return ingredients
      .split(/[,;\n]+/)
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 30);
  }, [ingredients]);

  const loadHistory = useCallback(async (q = "") => {
    setHistoryLoading(true);
    setHistoryError("");
    try {
      const res = await fetchProductHistory(q ? { q } : {});
      setHistoryItems(Array.isArray(res?.items) ? res.items : []);
    } catch (err) {
      setHistoryItems([]);
      setHistoryError(getApiErrorMessage(err));
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setApiError("");
    setSetupInfo(null);

    const parsed = productSchema.safeParse({
      productName,
      brand,
      productType,
      ingredients,
    });
    if (!parsed.success) {
      const next = {};
      parsed.error.issues.forEach((issue) => {
        next[issue.path[0]] = issue.message;
      });
      setFieldErrors(next);
      return;
    }

    if (!ingredients.trim() && !labelImage && !productPhoto) {
      setFieldErrors({
        ingredients: "Provide an ingredient list or upload a label image / product photo.",
      });
      return;
    }

    setFieldErrors({});
    setLoading(true);
    try {
      let res;
      if (labelImage || productPhoto) {
        const fd = new FormData();
        fd.append("productName", parsed.data.productName);
        fd.append("brand", parsed.data.brand);
        fd.append("productType", parsed.data.productType);
        if (ingredients.trim()) fd.append("ingredients", ingredients.trim());
        if (labelImage) fd.append("labelImage", labelImage);
        if (productPhoto) fd.append("productPhoto", productPhoto);
        res = await analyzeProduct(fd);
      } else {
        res = await analyzeProduct({
          productName: parsed.data.productName,
          brand: parsed.data.brand,
          productType: parsed.data.productType,
          ingredients: ingredients.trim(),
        });
      }
      setAnalysis(res);
      notify.success("Product ingredients analyzed and saved");
      loadHistory(searchQuery);
    } catch (err) {
      const details = err?.response?.data?.details;
      const msg = getApiErrorMessage(err);
      if (details?.code === "AI_NOT_CONFIGURED") {
        setSetupInfo({
          message: msg,
          setupRequired: details.setupRequired || ["ENABLE_AI_FEATURES=true", "OPENAI_API_KEY"],
          parsedIngredientsPreview: details.parsedIngredientsPreview || [],
        });
      } else {
        setApiError(msg);
      }
      notify.error("Product analysis failed", msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    loadHistory(searchQuery.trim());
  };

  const handleViewHistoryItem = async (id) => {
    try {
      const res = await fetchProductById(id);
      setModalReport(res?.item || res);
    } catch (err) {
      notify.error("Unable to load product report", getApiErrorMessage(err));
    }
  };

  const handleDeleteHistoryItem = async (id) => {
    try {
      await deleteProductAnalysis(id);
      setHistoryItems((prev) => prev.filter((item) => (item.id || item._id) !== id));
      if ((modalReport?.id || modalReport?._id) === id) setModalReport(null);
      notify.success("Product analysis deleted");
    } catch (err) {
      notify.error("Delete failed", getApiErrorMessage(err));
    }
  };

  const historyColumns = [
    {
      key: "productName",
      header: "Product",
      render: (row) => (
        <div>
          <p className="font-semibold text-[#102B4E]">{row.productName}</p>
          <p className="text-xs text-[#64748B]">{row.brand}</p>
        </div>
      ),
    },
    {
      key: "productType",
      header: "Category",
      render: (row) => (
        <Badge variant="outline" size="sm">
          {row.productType || "Skincare"}
        </Badge>
      ),
    },
    {
      key: "ingredients",
      header: "Ingredients",
      render: (row) => (
        <span className="text-xs text-[#64748B]">
          {(row.ingredients || []).length} identified
        </span>
      ),
    },
    {
      key: "createdAt",
      header: "Analyzed",
      render: (row) => (
        <span className="text-xs text-[#64748B]">{formatShortDate(row.createdAt)}</span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (row) => {
        const recordId = row.id || row._id;
        return (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              leftIcon={Eye}
              onClick={() => handleViewHistoryItem(recordId)}
            >
              View
            </Button>
            <button
              type="button"
              onClick={() => handleDeleteHistoryItem(recordId)}
              aria-label={`Delete ${row.productName}`}
              className="rounded-lg p-1.5 text-[#64748B] hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-8">
      {/* Ingredient & Product Upload Form */}
      <Card variant="elevated" className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <Badge variant="primary" icon={FlaskConical}>
              AI Product &amp; Skincare Ingredient Checker
            </Badge>
            <h2 className="mt-3 text-xl font-bold text-[#102B4E]">
              Analyze Skincare, Cosmetic, Supplement, or Packaged Product Labels
            </h2>
            <p className="mt-1 text-sm text-[#64748B]">
              Enter product details and ingredients or upload label/product photos for OCR
              extraction and structured ingredient education.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            leftIcon={Sparkles}
            onClick={() => {
              setApiError("");
              setSetupInfo(null);
              setAnalysis(DEMO_PRODUCT_SAMPLE);
            }}
          >
            View Demo Report
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          <div className="grid gap-5 sm:grid-cols-3">
            <Input
              label="Product Name"
              placeholder="e.g., Gentle Barrier Serum"
              required
              value={productName}
              error={fieldErrors.productName}
              onChange={(e) => setProductName(e.target.value)}
            />
            <Input
              label="Brand"
              placeholder="e.g., Brand Name"
              required
              value={brand}
              error={fieldErrors.brand}
              onChange={(e) => setBrand(e.target.value)}
            />
            <Dropdown
              label="Product Category"
              options={PRODUCT_TYPE_OPTIONS}
              value={productType}
              onChange={(val) => setProductType(val)}
            />
          </div>

          <Textarea
            label="Ingredient List"
            rows={4}
            placeholder="Paste ingredients separated by commas (e.g., Aqua, Niacinamide, Glycerin, Phenoxyethanol)..."
            value={ingredients}
            error={fieldErrors.ingredients}
            onChange={(e) => setIngredients(e.target.value)}
          />

          {/* Live parsed ingredient list preview */}
          {parsedIngredientPreview.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-[#F7FAF8] p-3.5">
              <p className="text-xs font-semibold text-[#102B4E]">
                Parsed Ingredient List ({parsedIngredientPreview.length})
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {parsedIngredientPreview.map((item, idx) => (
                  <Badge key={`${item}-${idx}`} variant="outline" size="sm">
                    {item}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Dual image upload section: Label Image + Product Photograph */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#1F2937]">
                Product Label Image (OCR)
              </label>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-[#F7FAF8] px-5 py-6 text-center transition-colors hover:border-[#16A36A]">
                <Upload className="h-6 w-6 text-[#16A36A]" aria-hidden="true" />
                <span className="mt-2 text-sm font-semibold text-[#102B4E]">
                  {labelImage ? labelImage.name : "Upload ingredient label photo"}
                </span>
                <span className="mt-1 text-xs text-[#64748B]">
                  {labelImage
                    ? `Selected: ${formatFileSize(labelImage.size)}`
                    : "PNG, JPG, or WEBP up to 25 MB"}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={(e) => setLabelImage(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-[#1F2937]">
                Product Photograph (Optional)
              </label>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-[#F7FAF8] px-5 py-6 text-center transition-colors hover:border-[#102B4E]">
                <Camera className="h-6 w-6 text-[#102B4E]" aria-hidden="true" />
                <span className="mt-2 text-sm font-semibold text-[#102B4E]">
                  {productPhoto ? productPhoto.name : "Upload front product photograph"}
                </span>
                <span className="mt-1 text-xs text-[#64748B]">
                  {productPhoto
                    ? `Selected: ${formatFileSize(productPhoto.size)}`
                    : "PNG, JPG, or WEBP up to 25 MB"}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={(e) => setProductPhoto(e.target.files?.[0] || null)}
                />
              </label>
            </div>
          </div>

          {loading && (
            <div className="rounded-2xl border border-emerald-200 bg-[#F7FAF8] p-4">
              <Loader label="Extracting label text, retrieving ingredient data, and generating report..." />
            </div>
          )}

          {setupInfo && (
            <div className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-5 text-sm text-amber-950">
              <p className="font-bold">AI Provider Credentials Required for Live Analysis</p>
              <p className="text-xs leading-relaxed text-amber-900">
                {setupInfo.message} Configure{" "}
                <span className="font-semibold">{setupInfo.setupRequired.join(", ")}</span> in{" "}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono">
                  backend/.env
                </code>
                .
              </p>
              {setupInfo.parsedIngredientsPreview?.length > 0 && (
                <div className="rounded-xl border border-amber-200 bg-white p-3 text-xs text-[#1F2937]">
                  <span className="font-semibold text-[#0C6849]">
                    Identified Ingredients (before AI step):{" "}
                  </span>
                  {setupInfo.parsedIngredientsPreview.join(", ")}
                </div>
              )}
              <div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setAnalysis(DEMO_PRODUCT_SAMPLE)}
                >
                  View Clearly Labelled Demo Result
                </Button>
              </div>
            </div>
          )}

          {apiError && (
            <ErrorState
              title="Product analysis could not be completed"
              message={apiError}
              secondaryAction={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setAnalysis(DEMO_PRODUCT_SAMPLE)}
                >
                  View Demo Result
                </Button>
              }
            />
          )}

          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="lg" loading={loading}>
              Analyze Product Ingredients
            </Button>
          </div>
        </form>
      </Card>

      {/* Product Analysis Report */}
      <ProductAnalysis analysis={analysis} />

      {/* Previous Analysis History + Product Search Form */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[#102B4E]">
              Previous Product Analysis History
            </h3>
            <p className="text-xs text-[#64748B]">
              Search saved product reports by product name, brand, or ingredient.
            </p>
          </div>
        </div>

        <Card className="p-4">
          <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3 sm:flex-row">
            <div className="flex-1">
              <Input
                placeholder="Search saved products by name, brand, or ingredient..."
                leftIcon={Search}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" variant="primary">
                Search
              </Button>
              {searchQuery && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchQuery("");
                    loadHistory("");
                  }}
                >
                  Reset
                </Button>
              )}
            </div>
          </form>
        </Card>

        {!historyLoading && historyError && (
          <ErrorState
            title="Unable to fetch product history"
            message={historyError}
            onRetry={() => loadHistory(searchQuery)}
          />
        )}

        <DataTable
          columns={historyColumns}
          data={historyItems}
          loading={historyLoading}
          emptyTitle="No saved product analyses yet"
          emptyDescription="Analyze a product above to view ingredient breakdowns and store history."
        />
      </section>

      <Modal
        isOpen={Boolean(modalReport)}
        onClose={() => setModalReport(null)}
        title="Saved Product Analysis Report"
        size="xl"
      >
        <ProductAnalysis analysis={modalReport} />
      </Modal>
    </div>
  );
}
