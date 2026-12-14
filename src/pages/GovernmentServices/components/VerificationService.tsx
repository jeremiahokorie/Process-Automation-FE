import React, { useState } from "react";
import { motion } from "framer-motion";
import { Search, CheckCircle, XCircle, Loader2, FileCheck } from "lucide-react";
import { toast } from "sonner";
import TextField from "@/components/ui/forms/floating-input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useVerifyGlobal } from "@/api/global/use-verify-global";
import { cn } from "@/lib/utils";

const VerificationService = () => {
  const [docNumber, setDocNumber] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const { data, isLoading, isError, refetch } = useVerifyGlobal(searchQuery);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docNumber.trim()) {
      toast.error("Please enter a document number");
      return;
    }
    setSearchQuery(docNumber.trim());
    refetch();
  };

  return (
    <div className="max-w-4xl mx-auto w-full space-y-8">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold text-slate-900">Verify Government Document</h2>
        <p className="text-slate-500">Enter the document number to verify its authenticity</p>
      </div>

      <form onSubmit={handleVerify} className="flex gap-4 justify-center">
        <div className="relative w-full max-w-md">
          <TextField
            name="docNumber"
            placeholder="Enter document number (e.g. ABC-12345)"
            value={docNumber}
            onChange={(e) => setDocNumber(e.target.value)}
            className="pl-12"
            control={null as any}
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        </div>
        <Button 
          type="submit" 
          disabled={isLoading} 
          className="bg-blue-600 hover:bg-blue-700 text-white px-8"
        >
          {isLoading ? <Loader2 className="animate-spin mr-2" size={18} /> : "Verify"}
        </Button>
      </form>

      <div className="mt-12">
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <Loader2 className="animate-spin text-blue-600" size={48} />
            <p className="text-slate-500 animate-pulse">Checking database...</p>
          </div>
        )}

        {!isLoading && searchQuery && data && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-center"
          >
            <Card className="w-full max-w-2xl border-t-4 border-t-green-500 shadow-lg">
              <CardContent className="p-8 space-y-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-full text-green-600">
                      <CheckCircle size={24} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">Document Verified</h3>
                      <p className="text-sm text-slate-500">Authenticity confirmed</p>
                    </div>
                  </div>
                  <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-green-200 px-3 py-1">
                    Verified
                  </Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-6 border-y border-slate-100">
                  <div className="space-y-1">
                    <span className="text-xs font-medium text-slate-400 uppercase">Document Type</span>
                    <p className="text-lg font-semibold text-slate-800">{data.documentType}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-medium text-slate-400 uppercase">Holder Name</span>
                    <p className="text-lg font-semibold text-slate-800">{data.holderName}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <span className="text-xs font-medium text-slate-400 uppercase">Additional Details</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {Object.entries(data.details).map(([key, value]) => (
                      <div key={key} className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 text-sm">
                        <span className="text-slate-500 font-medium capitalize">{key.replace(/([A-Z])/g, ' $1')}:</span>
                        <span className="text-slate-800">{value.toString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="flex justify-end">
                  <Button variant="outline" onClick={() => {
                    setSearchQuery("");
                    setDocNumber("");
                    toast.info("Ready for new verification");
                  }} className="text-slate-600">
                    Clear Result
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {!isLoading && searchQuery && (!data || !data.success) && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-center"
          >
            <Card className="w-full max-w-2xl border-t-4 border-t-red-500 shadow-lg">
              <CardContent className="p-8 text-center space-y-4">
                <div className="flex justify-center">
                  <div className="p-4 bg-red-100 rounded-full text-red-600">
                    <XCircle size={48} />
                  </div>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Document Not Found</h3>
                  <p className="text-slate-500">
                    The document number <span className="font-mono font-bold text-slate-800">{searchQuery}</span> was not found or is invalid.
                  </p>
                </div>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchQuery("");
                    setDocNumber("");
                  }}
                  className="text-red-600 border-red-200 hover:bg-red-50"
                >
                  Try Another Number
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default VerificationService;
