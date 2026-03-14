import { Construction } from "lucide-react";

interface PlaceholderPageProps {
  title: string;
  description: string;
}

const PlaceholderPage = ({ title, description }: PlaceholderPageProps) => (
  <div className="flex flex-col items-center justify-center h-[60vh] text-center">
    <Construction className="h-12 w-12 text-muted-foreground mb-4" />
    <h1 className="page-title">{title}</h1>
    <p className="text-[14px] text-muted-foreground mt-2 max-w-md">{description}</p>
  </div>
);

export default PlaceholderPage;
