import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { TypographyH2 } from "@/components/ui/TypographyH2";

export default function ImageCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="w-full max-w-md mx-auto shadow-md rounded-2xl">
      <CardHeader className="flex items-center justify-center text-center">
        <TypographyH2>{title}</TypographyH2>
      </CardHeader>
      <CardContent className="flex items-center justify-center">
        {children}
      </CardContent>
    </Card>
  );
}
