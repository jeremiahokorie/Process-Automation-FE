import { format } from "date-fns";
import { ArrowLeft, FileText } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import useGetMyAbiaIdApplications from "@/api/abia-id/use-get-my-abia-id-applications";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const maskNin = (nin?: string) => {
  if (!nin) return "-";
  const visible = nin.slice(-4);
  return `******${visible}`;
};

const MyAbiaIdApplicationsPage = () => {
  const navigate = useNavigate();
  const { data, isLoading, isError, error } = useGetMyAbiaIdApplications();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-6xl mx-auto text-sm text-gray-600">
          Loading applications...
        </div>
      </div>
    );
  }

  if (isError) {
    const status = (error as any)?.response?.status;
    if (status === 401 || status === 403) {
      toast.error("Unauthorized. Please login again.");
      navigate("/login", { replace: true });
    }

    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-6xl mx-auto text-sm text-red-600">
          Failed to load your applications.
        </div>
      </div>
    );
  }

  const applications = data || [];

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <Link
          to="/services/abia-id"
          className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Link>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-blue-700">
              <FileText className="h-5 w-5 mr-2" />
              My Abia ID Applications
            </CardTitle>
          </CardHeader>
          <CardContent>
            {applications.length === 0 ? (
              <div className="rounded-md border border-dashed p-6 text-center text-gray-600">
                No Abia ID applications found.
              </div>
            ) : (
              <>
                <div className="hidden md:block overflow-x-auto">
                  <table className="min-w-full border border-gray-200 rounded-md">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="text-left text-xs font-semibold text-gray-700 px-4 py-3">
                          Abia ID Number
                        </th>
                        <th className="text-left text-xs font-semibold text-gray-700 px-4 py-3">
                          Full Name
                        </th>
                        <th className="text-left text-xs font-semibold text-gray-700 px-4 py-3">
                          Email
                        </th>
                        <th className="text-left text-xs font-semibold text-gray-700 px-4 py-3">
                          Phone
                        </th>
                        <th className="text-left text-xs font-semibold text-gray-700 px-4 py-3">
                          Address
                        </th>
                        <th className="text-left text-xs font-semibold text-gray-700 px-4 py-3">
                          State
                        </th>
                        <th className="text-left text-xs font-semibold text-gray-700 px-4 py-3">
                          LGA
                        </th>
                        <th className="text-left text-xs font-semibold text-gray-700 px-4 py-3">
                          Ward
                        </th>
                        <th className="text-left text-xs font-semibold text-gray-700 px-4 py-3">
                          NIN
                        </th>
                        <th className="text-left text-xs font-semibold text-gray-700 px-4 py-3">
                          DOB
                        </th>
                        <th className="text-left text-xs font-semibold text-gray-700 px-4 py-3">
                          Status
                        </th>
                        <th className="text-left text-xs font-semibold text-gray-700 px-4 py-3">
                          Date Applied
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {applications.map((item, index) => (
                        <tr
                          key={`${item.abiaIdNumber}-${index}`}
                          className="border-t border-gray-100"
                        >
                          <td className="px-4 py-3 text-sm text-gray-800">
                            {item.abiaIdNumber || "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-800">{`${item.firstName || "-"} ${item.lastName || "-"}`}</td>
                          <td className="px-4 py-3 text-sm text-gray-800">
                            {item.email || "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-800">
                            {item.phone || "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-800">
                            {item.address || "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-800">
                            {item.stateOfOrigin || "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-800">
                            {item.lga || "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-800">
                            {item.ward || "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-800">
                            {maskNin(item.nin)}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-800">
                            {item.dateOfBirth
                              ? format(
                                  new Date(item.dateOfBirth),
                                  "dd MMM yyyy",
                                )
                              : "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-800">
                            {item.status || "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-800">
                            {item.dateApplied
                              ? format(
                                  new Date(item.dateApplied),
                                  "dd MMM yyyy",
                                )
                              : "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="md:hidden grid gap-3">
                  {applications.map((item, index) => (
                    <div
                      key={`${item.abiaIdNumber}-${index}`}
                      className="border rounded-md bg-white p-4"
                    >
                      <p className="text-xs text-gray-500">Abia ID Number</p>
                      <p className="text-sm font-medium text-gray-800 mb-2">
                        {item.abiaIdNumber || "-"}
                      </p>
                      <p className="text-sm text-gray-700">
                        <span className="font-medium">Name:</span>{" "}
                        {item.firstName || "-"} {item.lastName || "-"}
                      </p>
                      <p className="text-sm text-gray-700">
                        <span className="font-medium">Email:</span>{" "}
                        {item.email || "-"}
                      </p>
                      <p className="text-sm text-gray-700">
                        <span className="font-medium">Phone:</span>{" "}
                        {item.phone || "-"}
                      </p>
                      <p className="text-sm text-gray-700">
                        <span className="font-medium">Address:</span>{" "}
                        {item.address || "-"}
                      </p>
                      <p className="text-sm text-gray-700">
                        <span className="font-medium">State:</span>{" "}
                        {item.stateOfOrigin || "-"}
                      </p>
                      <p className="text-sm text-gray-700">
                        <span className="font-medium">LGA:</span>{" "}
                        {item.lga || "-"}
                      </p>
                      <p className="text-sm text-gray-700">
                        <span className="font-medium">Ward:</span>{" "}
                        {item.ward || "-"}
                      </p>

                      <p className="text-sm text-gray-700">
                        <span className="font-medium">NIN:</span>{" "}
                        {maskNin(item.nin)}
                      </p>
                      <p className="text-sm text-gray-700">
                        <span className="font-medium">DOB:</span>{" "}
                        {item.dateOfBirth
                          ? format(new Date(item.dateOfBirth), "dd MMM yyyy")
                          : "-"}
                      </p>
                      <p className="text-sm text-gray-700">
                        <span className="font-medium">Status:</span>{" "}
                        {item.status || "-"}
                      </p>
                      <p className="text-sm text-gray-700">
                        <span className="font-medium">Date Applied:</span>{" "}
                        {item.dateApplied
                          ? format(new Date(item.dateApplied), "dd MMM yyyy")
                          : "-"}
                      </p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MyAbiaIdApplicationsPage;
