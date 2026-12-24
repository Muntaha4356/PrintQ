import Link from "next/link";
import { Card } from "./ui/card";
import { buttonVariants } from "./ui/button";
import { ArrowLeftIcon } from "./icons";

export function NotFound({
  message,
  backTo,
  backLabel,
}: {
  message: string;
  backTo: string;
  backLabel: string;
}) {
  return (
    <Card
      className="mx-auto max-w-md p-8 text-center"
      sticker="/stickers/paper-plane.png"
      stickerClassName="top-4 right-4 w-16 opacity-70"
    >
      <p className="text-lg font-semibold tracking-tight text-foreground">Not found</p>
      <p className="mt-1 text-sm text-muted-foreground">{message}</p>
      <Link href={backTo} className={buttonVariants({ className: "mt-5" })}>
        <ArrowLeftIcon className="h-4 w-4" />
        {backLabel}
      </Link>
    </Card>
  );
}
