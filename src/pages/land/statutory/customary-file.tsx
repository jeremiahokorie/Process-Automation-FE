import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "react-router-dom";
import { RequestMethod } from "@/types/enum";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import {
  CustomaryFileInputs,
  CustomaryFileSchema,
} from "@/validations/customary-file-schema";
import useMutateCustomaryFiles from "@/api/land/use-mutate-customary-file";

const CustomaryFile = ({ control }: any) => {
  return (
    <div>
      <form>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-blue-600">
              <Upload className="h-6 w-6 mr-2" />
              Required Documents
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                <div className="mt-1">
                  <Label htmlFor="passportPhoto">Passport Photograph</Label>
                  <Controller
                    name="passportPhoto"
                    control={control}
                    render={({ field: { onChange, name } }) => (
                      <Input
                        id={name}
                        type="file"
                        accept=".pdf,.jpg,.png,.jpeg"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          onChange(file || undefined);
                        }}
                      />
                    )}
                  />
                </div>
                <div className="mt-1">
                  <Label htmlFor="taxClearance">
                    Tax Clearance Certificate
                  </Label>
                  <Controller
                    name="taxClearance"
                    control={control}
                    render={({ field: { onChange, name } }) => (
                      <Input
                        id={name}
                        type="file"
                        accept=".pdf,.jpg,.png,.jpeg"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          onChange(file || undefined);
                        }}
                      />
                    )}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div>
                  <Label htmlFor="communityConsentLetter">
                    Community Consent Letter
                  </Label>
                  <Controller
                    name="communityConsentLetter"
                    control={control}
                    render={({ field: { onChange, name } }) => (
                      <Input
                        id={name}
                        type="file"
                        accept=".pdf,.jpg,.png,.jpeg"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          onChange(file || undefined);
                        }}
                      />
                    )}
                  />
                </div>
                <div>
                  <Label htmlFor="developmentSketch">Development Sketch</Label>
                  <Controller
                    name="developmentSketch"
                    control={control}
                    render={({ field: { onChange, name } }) => (
                      <Input
                        id={name}
                        type="file"
                        accept=".pdf,.jpg,.png,.jpeg"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          onChange(file || undefined);
                        }}
                      />
                    )}
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div>
                  <Label htmlFor="affidavit">Affidavit</Label>
                  <Controller
                    name="affidavit"
                    control={control}
                    render={({ field: { onChange, name } }) => (
                      <Input
                        id={name}
                        type="file"
                        accept=".pdf,.jpg,.png,.jpeg"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          onChange(file || undefined);
                        }}
                      />
                    )}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
};

export default CustomaryFile;
