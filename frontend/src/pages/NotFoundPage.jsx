import { ArrowLeft, Compass } from "lucide-react";
import { Badge, Button, Card, PageContainer } from "../components/common";

export default function NotFoundPage() {
  return (
    <PageContainer size="narrow" className="py-20">
      <Card variant="elevated" className="p-8 text-center sm:p-12">
        <Badge variant="navy" icon={Compass}>
          404 Error
        </Badge>
        <h1 className="mt-4 text-3xl font-bold text-[#102B4E]">Page Not Found</h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#64748B]">
          The page you are looking for does not exist or may have moved. Return to the
          Arogya Guard homepage to continue exploring.
        </p>
        <div className="mt-6 flex justify-center">
          <Button to="/" variant="primary" leftIcon={ArrowLeft}>
            Return Home
          </Button>
        </div>
      </Card>
    </PageContainer>
  );
}
