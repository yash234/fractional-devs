import { Site, type Props, metadata } from "@fd/site";
export const generateMetadata = (props: Props) => metadata(props, "framework");
export const dynamic = "force-dynamic";
export default async function Page(props: Props) {
  return Site({ ...props, brand: "framework" });
}
