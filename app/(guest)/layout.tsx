import { GuestChrome } from "@/components/common/guest-chrome";

export default function GuestLayout({
   children,
}: Readonly<{
   children: React.ReactNode;
}>) {
   return <GuestChrome>{children}</GuestChrome>;
}
