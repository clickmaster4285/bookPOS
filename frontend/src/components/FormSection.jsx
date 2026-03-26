export default function FormSection({ title, children }) {
   return (
      <div className="space-y-4">
         <h2 className="section-title">{title}</h2>
         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {children}
         </div>
      </div>
   );
}
