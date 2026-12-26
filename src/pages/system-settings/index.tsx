import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BrandingSettings from "./branding-settings";
import PaymentSettings from "./payment-settings";
import SignatureSettings from "./signature-settings";

/** Global admins only (see routes/access.ts): branding, signatures and payment provider settings. */
export default function SystemSettingsPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-4 p-6">
      <div>
        <h2 className="text-2xl font-semibold">System settings</h2>
        <p className="text-slate-500">
          Change the portal&apos;s name and logo, the signatories on permits and
          licences, and the payment keys. Changes take effect straight away.
        </p>
      </div>
      <Tabs defaultValue="branding">
        <TabsList>
          <TabsTrigger value="branding">Branding</TabsTrigger>
          <TabsTrigger value="signatures">Signatories</TabsTrigger>
          <TabsTrigger value="payment">Payment</TabsTrigger>
        </TabsList>
        <TabsContent value="branding" className="pt-4">
          <BrandingSettings />
        </TabsContent>
        <TabsContent value="signatures" className="pt-4">
          <SignatureSettings />
        </TabsContent>
        <TabsContent value="payment" className="pt-4">
          <PaymentSettings />
        </TabsContent>
      </Tabs>
    </div>
  );
}
