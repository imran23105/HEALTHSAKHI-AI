import { useEffect, useRef, useState } from "react";
import {
  Camera,
  FileText,
  Image as ImageIcon,
  Link2,
  ShieldCheck,
  Sparkles,
  Upload,
  Video,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  ErrorState,
  Input,
  Loader,
  Textarea,
  notify,
} from "../../components/common";
import AnalysisResult from "../../components/factChecker/AnalysisResult";
import {
  analyzeFactCheck,
  fetchAnalysisById,
} from "../../services/factCheckService";
import { DEMO_FACT_CHECK_SAMPLE } from "../../utils/demoData";
import { formatFileSize, getApiErrorMessage } from "../../utils/formatters";

const INPUT_MODES = [
  { id: "text", label: "Text", icon: FileText },
  { id: "image", label: "Image", icon: ImageIcon },
  { id: "screenshot", label: "Screenshot", icon: Camera },
  { id: "video", label: "Video", icon: Video },
  { id: "url", label: "Public URL", icon: Link2 },
];

const STAGE_LABELS = {
  queued: "Video queued for asynchronous background processing...",
  fetching_url: "Fetching and extracting text from public URL...",
  running_ocr: "Extracting text from uploaded image via OCR...",
  extracting_audio: "Extracting audio track from video...",
  transcribing_audio: "Transcribing speech to text...",
  extracting_claims: "Extracting checkable health claims...",
  retrieving_evidence: "Querying WHO, ICMR, MoHFW, NICE, PubMed & Cochrane...",
  evaluating_evidence: "Comparing claims against retrieved medical evidence...",
  completed: "Analysis complete",
};

export default function FactCheckerPage() {
  const [mode, setMode] = useState("text");
  const [claimText, setClaimText] = useState("");
  const [claimUrl, setClaimUrl] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [screenshotFile, setScreenshotFile] = useState(null);
  const [videoFile, setVideoFile] = useState(null);

  const [validationError, setValidationError] = useState("");
  const [apiError, setApiError] = useState("");
  const [setupInfo, setSetupInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [stageLabel, setStageLabel] = useState("");
  const [result, setResult] = useState(null);

  const pollRef = useRef(null);

  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  const startAsyncVideoPolling = (analysisId) => {
    if (pollRef.current) clearInterval(pollRef.current);

    pollRef.current = setInterval(async () => {
      try {
        const res = await fetchAnalysisById(analysisId);
        const item = res?.item || res;
        if (item?.processingStage) {
          setStageLabel(STAGE_LABELS[item.processingStage] || item.processingStage);
        }
        if (item?.status === "completed") {
          clearInterval(pollRef.current);
          pollRef.current = null;
          setLoading(false);
          setStageLabel("");
          setResult(item);
          notify.success("Video fact-check completed");
        } else if (item?.status === "failed") {
          clearInterval(pollRef.current);
          pollRef.current = null;
          setLoading(false);
          setStageLabel("");
          setApiError(item.errorMessage || "Asynchronous video processing failed.");
          notify.error("Video analysis failed", item.errorMessage);
        }
      } catch (err) {
        clearInterval(pollRef.current);
        pollRef.current = null;
        setLoading(false);
        setStageLabel("");
        setApiError(getApiErrorMessage(err));
      }
    }, 2500);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setValidationError("");
    setApiError("");
    setSetupInfo(null);

    try {
      let response;

      if (mode === "text") {
        if (claimText.trim().length < 10) {
          setValidationError("Enter at least 10 characters describing the health claim.");
          return;
        }
        setLoading(true);
        setStageLabel("Extracting claims and querying medical sources...");
        response = await analyzeFactCheck({ inputType: "text", claim: claimText.trim() });
      } else if (mode === "url") {
        try {
          const parsed = new URL(claimUrl.trim());
          if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("invalid");
        } catch {
          setValidationError("Enter a valid public http:// or https:// URL.");
          return;
        }
        setLoading(true);
        setStageLabel(STAGE_LABELS.fetching_url);
        response = await analyzeFactCheck({ inputType: "url", url: claimUrl.trim() });
      } else if (mode === "image" || mode === "screenshot") {
        const selected = mode === "image" ? imageFile : screenshotFile;
        if (!selected) {
          setValidationError(`Select a ${mode} file (PNG, JPG, WEBP) to analyze.`);
          return;
        }
        setLoading(true);
        setStageLabel(STAGE_LABELS.running_ocr);
        const fd = new FormData();
        fd.append("inputType", mode);
        fd.append("file", selected);
        response = await analyzeFactCheck(fd);
      } else if (mode === "video") {
        if (!videoFile) {
          setValidationError("Select a video file (MP4, WEBM, MOV) to analyze.");
          return;
        }
        setLoading(true);
        setStageLabel(STAGE_LABELS.extracting_audio);
        const fd = new FormData();
        fd.append("inputType", "video");
        fd.append("file", videoFile);
        response = await analyzeFactCheck(fd);
      }

      if (response?.async && response?.id) {
        setStageLabel(STAGE_LABELS.queued);
        notify.info("Video queued", "Processing large video asynchronously...");
        startAsyncVideoPolling(response.id);
        return;
      }

      setResult(response);
      setLoading(false);
      setStageLabel("");
      notify.success("Fact-check analysis completed");
    } catch (err) {
      setLoading(false);
      setStageLabel("");
      const details = err?.response?.data?.details;
      const msg = getApiErrorMessage(err);
      if (details?.code === "AI_NOT_CONFIGURED") {
        setSetupInfo({
          message: msg,
          setupRequired: details.setupRequired || ["ENABLE_AI_FEATURES=true", "OPENAI_API_KEY"],
          extractedTextPreview: details.extractedTextPreview || "",
        });
      } else {
        setApiError(msg);
      }
      notify.error("Fact-check request could not complete", msg);
    }
  };

  const activeMediaFile = mode === "image" ? imageFile : screenshotFile;

  return (
    <div className="space-y-6">
      <Card variant="elevated" className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <Badge variant="primary" icon={ShieldCheck}>
              AI Health Fact Checker
            </Badge>
            <h2 className="mt-3 text-xl font-bold text-[#102B4E]">
              Verify a Health Claim, Image, Screenshot, Video, or URL
            </h2>
            <p className="mt-1 text-sm text-[#64748B]">
              Extracts claims via OCR, audio transcription, or article parsing and compares
              them against WHO, ICMR, MoHFW, NICE, PubMed, and Cochrane records.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            leftIcon={Sparkles}
            onClick={() => {
              setApiError("");
              setSetupInfo(null);
              setResult(DEMO_FACT_CHECK_SAMPLE);
            }}
          >
            View Demo Report
          </Button>
        </div>

        {/* 5 Input Mode Tabs */}
        <div
          role="tablist"
          aria-label="Submission mode"
          className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-5"
        >
          {INPUT_MODES.map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setMode(tab.id);
                  setValidationError("");
                  setApiError("");
                  setSetupInfo(null);
                }}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? "border-[#16A36A] bg-emerald-50 text-[#0C6849]"
                    : "border-slate-200 bg-white text-[#64748B] hover:bg-[#F7FAF8] hover:text-[#102B4E]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {mode === "text" && (
            <Textarea
              label="Health-Related Text or Claim"
              rows={4}
              placeholder="Paste or type a health claim you encountered online..."
              value={claimText}
              error={validationError}
              onChange={(e) => setClaimText(e.target.value)}
              required
            />
          )}

          {mode === "url" && (
            <Input
              label="Public Health Article or Post URL"
              type="url"
              placeholder="https://example.com/health-article"
              leftIcon={Link2}
              value={claimUrl}
              error={validationError}
              onChange={(e) => setClaimUrl(e.target.value)}
              required
            />
          )}

          {(mode === "image" || mode === "screenshot") && (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-[#1F2937]">
                {mode === "screenshot"
                  ? "Upload Social Media / WhatsApp / Article Screenshot (OCR)"
                  : "Upload Health Product or Infographic Image (OCR)"}
              </label>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-[#F7FAF8] px-6 py-8 text-center transition-colors hover:border-[#16A36A]">
                <Upload className="h-7 w-7 text-[#16A36A]" aria-hidden="true" />
                <span className="mt-2 text-sm font-semibold text-[#102B4E]">
                  {activeMediaFile
                    ? activeMediaFile.name
                    : `Click to select a ${mode} file`}
                </span>
                <span className="mt-1 text-xs text-[#64748B]">
                  {activeMediaFile
                    ? `Selected size: ${formatFileSize(activeMediaFile.size)}`
                    : "PNG, JPG, or WEBP up to 25 MB"}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    if (mode === "image") setImageFile(file);
                    else setScreenshotFile(file);
                  }}
                />
              </label>
              {validationError && (
                <p className="text-xs font-medium text-rose-600">{validationError}</p>
              )}
            </div>
          )}

          {mode === "video" && (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-[#1F2937]">
                Upload Health Video Clip (Audio Extraction + Speech-to-Text)
              </label>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-[#F7FAF8] px-6 py-8 text-center transition-colors hover:border-[#16A36A]">
                <Video className="h-7 w-7 text-[#102B4E]" aria-hidden="true" />
                <span className="mt-2 text-sm font-semibold text-[#102B4E]">
                  {videoFile ? videoFile.name : "Click to select a video file"}
                </span>
                <span className="mt-1 text-xs text-[#64748B]">
                  {videoFile
                    ? `Selected size: ${formatFileSize(videoFile.size)} (Large videos process asynchronously)`
                    : "MP4, WEBM, or MOV up to 25 MB"}
                </span>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  className="sr-only"
                  onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                />
              </label>
              {validationError && (
                <p className="text-xs font-medium text-rose-600">{validationError}</p>
              )}
            </div>
          )}

          {loading && (
            <div className="rounded-2xl border border-emerald-200 bg-[#F7FAF8] p-5">
              <Loader
                size="md"
                label={stageLabel || "Running multi-step health verification pipeline..."}
              />
            </div>
          )}

          {setupInfo && (
            <div className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-5 text-sm text-amber-950">
              <p className="font-bold">AI Provider Credentials Required for Live Analysis</p>
              <p className="text-xs leading-relaxed text-amber-900">
                {setupInfo.message} Required configuration in{" "}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono">
                  backend/.env
                </code>
                :{" "}
                <span className="font-semibold">{setupInfo.setupRequired.join(", ")}</span>.
              </p>
              {setupInfo.extractedTextPreview && (
                <div className="rounded-xl border border-amber-200 bg-white p-3 text-xs text-[#1F2937]">
                  <span className="font-semibold text-[#0C6849]">
                    Extracted Text Preview (before AI step):{" "}
                  </span>
                  {setupInfo.extractedTextPreview}
                </div>
              )}
              <div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setResult(DEMO_FACT_CHECK_SAMPLE)}
                >
                  View Clearly Labelled Demo Result
                </Button>
              </div>
            </div>
          )}

          {apiError && (
            <ErrorState
              title="Fact-check could not be completed"
              message={apiError}
              secondaryAction={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setResult(DEMO_FACT_CHECK_SAMPLE)}
                >
                  View Demo Result
                </Button>
              }
            />
          )}

          <div className="flex justify-end">
            <Button type="submit" variant="primary" size="lg" loading={loading}>
              Analyze Health Claim
            </Button>
          </div>
        </form>
      </Card>

      <AnalysisResult result={result} />
    </div>
  );
}
