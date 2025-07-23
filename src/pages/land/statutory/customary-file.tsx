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

const CustomaryFile = ({ dataRes }: any) => {
  const navigate = useNavigate();
  const { control, handleSubmit, reset } = useForm<CustomaryFileInputs>({
    resolver: zodResolver(CustomaryFileSchema),
  });

  const { mutateAsync: mutateRegCustomaryFiles } = useMutateCustomaryFiles();

  const processForm: SubmitHandler<CustomaryFileInputs> = (data: any) => {
    const formData: any = new FormData();
    formData.append("formId", dataRes?.formId);
    formData.append("passportPhoto", data.passportPhoto);
    formData.append("taxClearance", data.taxClearance);
    formData.append("affidavit", data.affidavit);
    formData.append("communityConsentLetter", data.communityConsentLetter);
    formData.append("developmentSketch", data.developmentSketch);

    mutateRegCustomaryFiles(
      {
        requestMethod: RequestMethod.POST,
        formData: formData,
      },
      {
        onSuccess: (res) => {
          if (res) {
            console.log({ res });
            toast.success("Customary File", {
              description: res?.data,
            });
            reset();
            navigate("/apply-land");
          }
        },
        onError: (err: any) => {
          console.log({ err });
          const { message } = err.response.data;
          toast.error(message);
        },
      },
    );
  };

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
        <div className="flex justify-end space-x-4 pt-6">
          <Link to="/">
            <Button variant="outline" size="lg">
              Cancel
            </Button>
          </Link>
          <Button
            className="w-full text-white bg-green-600 hover:bg-green-700"
            type="button"
            label="Submit File"
            onClick={handleSubmit(processForm)}
            // isLoading={isPending}
          />
        </div>
      </form>
    </div>
  );
};

export default CustomaryFile;
