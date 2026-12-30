import { requireAdmin } from "@/lib/auth";
import { MediaLibrary } from "@/components/admin/media-picker";
import { Title } from "@/components/admin/ui";

export const metadata = { title: "Media" };

export default async function Media() {
  await requireAdmin();
  return (
    <>
      <Title text="All images and videos. Uploaded images are resized and converted to WebP automatically, so pages stay fast.">Media</Title>
      <MediaLibrary />
    </>
  );
}
