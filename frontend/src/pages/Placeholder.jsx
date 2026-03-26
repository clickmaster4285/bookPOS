import { Construction } from "lucide-react";
const PlaceholderPage = ({ title, description }) => (<div className="flex flex-col items-center justify-center h-[60vh] text-center">
    <Construction className="h-12 w-12 text-muted-foreground mb-4"/>
    <h1 className="page-title">{title}</h1>
    <p className="text-[14px] text-muted-foreground mt-2 max-w-md">{description}</p>
  </div>);
export default PlaceholderPage;
