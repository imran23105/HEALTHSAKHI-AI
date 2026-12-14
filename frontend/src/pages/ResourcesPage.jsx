import { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileEdit,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Loader,
  Modal,
  PageContainer,
  SectionHeading,
} from "../components/common";
import { fetchArticleById, fetchArticles } from "../services/healthService";
import { formatShortDate, getApiErrorMessage } from "../utils/formatters";

export default function ResourcesPage() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeArticle, setActiveArticle] = useState(null);

  const loadArticles = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetchArticles();
      setArticles(Array.isArray(res?.items) ? res.items : []);
    } catch (err) {
      setArticles([]);
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadArticles();
  }, [loadArticles]);

  const handleRead = async (article) => {
    try {
      const res = await fetchArticleById(article.id || article.slug);
      setActiveArticle(res?.item || article);
    } catch {
      setActiveArticle(article);
    }
  };

  return (
    <PageContainer className="py-14 sm:py-20">
      <SectionHeading
        eyebrow="Educational Resources"
        eyebrowIcon={BookOpen}
        title="Health Literacy & Nutrition Guides"
        description="Published educational articles loaded from MongoDB with review status, publication dates, and external references."
      />

      {!loading && error && (
        <ErrorState
          className="mt-8"
          title="Unable to load articles from MongoDB"
          message={error}
          onRetry={loadArticles}
        />
      )}

      {loading ? (
        <Card className="mt-10 p-8">
          <Loader centered label="Loading educational articles..." />
        </Card>
      ) : articles.length === 0 ? (
        <EmptyState
          className="mt-10"
          icon={BookOpen}
          title="No published articles yet"
          description="Run the health content seeder or publish articles from the Admin Console."
        />
      ) : (
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {articles.map((article) => {
            const isApproved = article.reviewStatus === "approved";
            return (
              <Card
                key={article.id || article.slug}
                hoverable
                className="flex h-full flex-col justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="primary" size="sm">
                      {article.category}
                    </Badge>
                    <Badge
                      variant={isApproved ? "success" : "warning"}
                      size="sm"
                      icon={isApproved ? CheckCircle2 : FileEdit}
                    >
                      {isApproved ? "Reviewed" : "Draft"}
                    </Badge>
                  </div>

                  <h3 className="mt-4 text-lg font-bold text-[#102B4E]">{article.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                    {article.summary || article.content?.slice(0, 140)}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="inline-flex items-center gap-1 text-xs text-[#64748B]">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {article.readTime || "5 min"}
                  </span>
                  <Button variant="secondary" size="sm" onClick={() => handleRead(article)}>
                    Read Article
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(activeArticle)}
        onClose={() => setActiveArticle(null)}
        title={activeArticle?.title}
        description={activeArticle?.category}
        size="lg"
      >
        {activeArticle && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge
                variant={activeArticle.reviewStatus === "approved" ? "success" : "warning"}
                size="sm"
              >
                {activeArticle.reviewStatus === "approved"
                  ? activeArticle.reviewNote || "Medically Reviewed"
                  : "Unreviewed Educational Draft"}
              </Badge>
              {activeArticle.publishedAt && (
                <span className="inline-flex items-center gap-1 text-xs text-[#64748B]">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  Published: {formatShortDate(activeArticle.publishedAt)}
                </span>
              )}
            </div>

            <p className="text-sm leading-relaxed text-[#1F2937]">{activeArticle.content}</p>

            {activeArticle.references?.length > 0 && (
              <div className="border-t border-slate-100 pt-3">
                <p className="text-xs font-bold text-[#102B4E]">References</p>
                <ul className="mt-2 space-y-1.5 text-xs">
                  {activeArticle.references.map((ref, idx) => (
                    <li key={idx}>
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#0C6849] hover:underline"
                      >
                        <span>
                          {ref.source ? `[${ref.source}] ` : ""}
                          {ref.title}
                        </span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Modal>
    </PageContainer>
  );
}
