import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useVerifyAbsin } from "@/api/verification/use-verify-absin";

const AbsinVerification = () => {
  const [abiaId, setAbiaId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const { data, isLoading, isError, refetch } = useVerifyAbsin(searchQuery);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!abiaId.trim()) {
      toast.warning("Please enter your Wap ID number");
      return;
    }
    setSearchQuery(abiaId.trim());
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <Card className="border-blue-100 bg-white shadow-sm">
        <CardContent className="p-6 space-y-6">
          <div className="text-center space-y-2">
            <h4 className="text-lg font-bold text-slate-900">
              Verify Your Wap ID
            </h4>
            <p className="text-sm text-slate-500">
              Check the status and authenticity of your Abia State
              Identification Number.
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <Input
                type="text"
                placeholder="Enter Wap ID Number..."
                className="pl-10 h-10"
                value={abiaId}
                onChange={(e) => setAbiaId(e.target.value)}
              />
            </div>
            <Button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="animate-spin mr-2" size={16} />
              ) : (
                "Verify"
              )}
            </Button>
          </form>

          <div className="relative min-h-[100px]">
            <AnimatePresence mode="wait">
              {searchQuery && !isLoading && data && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  {data.verified ? (
                    <div className="p-4 rounded-lg bg-green-50 border border-green-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-green-700 font-bold">
                          <CheckCircle2 size={18} />
                          <span>ID Verified</span>
                        </div>
                        <Badge variant="success">Authentic</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-slate-500">Holder:</span>{" "}
                          <span className="font-medium text-slate-900">
                            {data.holderName}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-500">Type:</span>{" "}
                          <span className="font-medium text-slate-900">
                            {data.documentType}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 rounded-lg bg-red-50 border border-red-200 flex items-start gap-3 text-red-700">
                      <XCircle size={18} className="mt-0.5" />
                      <div>
                        <p className="font-bold text-sm">Verification Failed</p>
                        <p className="text-xs">
                          The provided Wap ID is invalid or not found.
                        </p>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
              {searchQuery && !isLoading && isError && (
                <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm text-center">
                  An error occurred during verification.{" "}
                  <Button
                    variant="link"
                    className="p-0 h-auto text-red-700"
                    onClick={() => refetch()}
                  >
                    Retry
                  </Button>
                </div>
              )}
            </AnimatePresence>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AbsinVerification;
