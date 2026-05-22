import { Badge } from "@/components/ui/badge";

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  description: string;
  status?: string;
  children?: React.ReactNode;
};

export function PageHeader({
  eyebrow,
  title,
  description,
  status,
  children,
}: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-6 border-b bg-muted/25 px-5 py-8 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:px-12">
      <div className="max-w-3xl">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {eyebrow ? (
            <p className="text-xs font-medium uppercase text-muted-foreground">
              {eyebrow}
            </p>
          ) : null}
          {status ? <Badge variant="muted">{status}</Badge> : null}
        </div>
        <h1 className="font-serif text-3xl font-semibold tracking-normal text-foreground sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
          {description}
        </p>
      </div>
      {children ? <div className="flex flex-wrap gap-2">{children}</div> : null}
    </header>
  );
}
